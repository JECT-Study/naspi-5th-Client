import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';

// 웹소켓(STOMP) 연결 하나를 앱 전체가 나눠 쓴다 (백엔드 docs/ws, FE 정리 docs/ws/*.md)
// - 주소: REST API 서버의 /ws. 로그인 쿠키(SESSION)가 API 서버 주소에 붙어 있어서 같은 서버여야 한다
// - 첫 구독 때 연결하고, 구독이 모두 없어지면 끊는다
// - 끊겼다가 다시 연결되면 모든 구독을 다시 하고, 재연결 알림(onSocketReconnect)을 보낸다
//   끊긴 동안의 메시지는 다시 오지 않으므로 화면은 이때 REST로 현재 상태를 다시 받는다
// - 서버가 ERROR 프레임을 보내면(구독 권한 없음 등) 연결 전체가 끊긴다. 그래서 구독할 수 있는 때만 구독해야 한다

/** 모든 토픽 메시지의 공통 모양 */
export interface TopicEnvelope<T> {
  type: string;
  payload: T;
  /** 발행 시각 (KST, 오프셋 없음) */
  publishedAt: string;
}

interface SubscribeOptions<T> {
  /**
   * 늦게 도착한 옛 메시지를 버릴 때 쓰는 값 (자산·호가·시세는 asOf: 값을 계산한 시각, 봉은 asOf가 없어 publishedAt)
   * 마지막으로 반영한 값보다 이르면 버린다. 알림처럼 버리면 안 되는 토픽은 주지 않는다
   * KST 일시 문자열(오프셋 없음, 같은 자릿수 형식)이라 글자 순서로 비교한다
   */
  latestKey?: (payload: T, envelope: TopicEnvelope<T>) => string;
}

interface Entry {
  destination: string;
  onFrame: (frame: IMessage) => void;
  subscription?: StompSubscription;
}

const HEARTBEAT_MS = 10_000; // 서버 heartbeat와 같게
const RECONNECT_DELAY_MS = 3_000;

/** REST API 주소(https://dev.api.naspi.my)로 웹소켓 주소(wss://dev.api.naspi.my/ws)를 만든다 */
const toSocketUrl = (apiBaseUrl: string | undefined) => {
  const url = new URL('/ws', apiBaseUrl || window.location.origin);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.toString();
};

const entries = new Map<number, Entry>();
const reconnectListeners = new Set<() => void>();
let nextEntryId = 1;
let client: Client | null = null;
/** 이번 활성화에서 한 번이라도 연결됐는지 (다시 연결된 것인지 가리는 데 쓴다) */
let hasConnected = false;

const subscribeEntry = (stomp: Client, entry: Entry) => {
  entry.subscription = stomp.subscribe(entry.destination, entry.onFrame);
};

const getClient = () => {
  if (client) return client;
  const stomp = new Client({
    brokerURL: toSocketUrl(import.meta.env.VITE_API_BASE_URL),
    heartbeatIncoming: HEARTBEAT_MS,
    heartbeatOutgoing: HEARTBEAT_MS,
    reconnectDelay: RECONNECT_DELAY_MS,
  });
  stomp.onConnect = () => {
    entries.forEach((entry) => subscribeEntry(stomp, entry));
    if (hasConnected) reconnectListeners.forEach((listener) => listener());
    hasConnected = true;
  };
  // 연결이 끊기면 지난 연결의 구독은 쓸 수 없다. 다시 연결되면 onConnect에서 새로 구독한다
  stomp.onWebSocketClose = () => {
    entries.forEach((entry) => {
      entry.subscription = undefined;
    });
  };
  // 구독 권한 없음 등. 서버가 곧 연결을 끊고, 잠시 뒤 다시 연결한다. 문구는 확인용으로만 남긴다
  stomp.onStompError = (frame) => {
    console.warn('[socket] STOMP ERROR', frame.headers.message);
  };
  client = stomp;
  return stomp;
};

/**
 * 토픽을 구독한다. 반환된 함수를 부르면 구독을 해지한다
 * 연결 전이면 연결된 뒤 구독되고, 다시 연결되면 자동으로 다시 구독된다
 */
export const subscribeTopic = <T>(
  destination: string,
  onMessage: (payload: T, envelope: TopicEnvelope<T>) => void,
  { latestKey }: SubscribeOptions<T> = {},
): (() => void) => {
  let latest: string | null = null;
  const entry: Entry = {
    destination,
    onFrame: (frame) => {
      const envelope = JSON.parse(frame.body) as TopicEnvelope<T>;
      if (latestKey) {
        const key = latestKey(envelope.payload, envelope);
        if (latest !== null && key < latest) return;
        latest = key;
      }
      onMessage(envelope.payload, envelope);
    },
  };
  const id = nextEntryId++;
  entries.set(id, entry);

  const stomp = getClient();
  if (stomp.connected) subscribeEntry(stomp, entry);
  if (!stomp.active) stomp.activate();

  return () => {
    if (!entries.delete(id)) return;
    if (stomp.connected) entry.subscription?.unsubscribe();
    if (entries.size === 0) {
      hasConnected = false;
      void stomp.deactivate();
    }
  };
};

/** 끊겼다가 다시 연결될 때마다 불린다 (처음 연결은 제외). 해지 함수를 반환한다 */
export const onSocketReconnect = (listener: () => void): (() => void) => {
  reconnectListeners.add(listener);
  return () => {
    reconnectListeners.delete(listener);
  };
};
