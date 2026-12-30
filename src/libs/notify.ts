// 토스트 알림. 무엇을 띄울지는 이 파일이, 어떻게 그릴지는 layouts/App/components/Toaster가 정한다
// apis/client.ts·libs/queryClient처럼 React 밖에서도 부를 수 있도록 훅이 아닌 함수로 연다
// 띄운 토스트 목록을 여기서 들고 있고, Toaster가 구독해서 그린다 (useSyncExternalStore)

/** 종류마다 앞의 아이콘이 다르다 (시안: 성공 체크박스, 오류 느낌표, 알림 확성기) */
export type ToastType = 'success' | 'error' | 'announce';

export interface ToastLink {
  label: string;
  to: string;
}

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
  /** 토스트 안의 텍스트 링크. 누르면 이동하고 토스트를 바로 닫는다 */
  link?: ToastLink;
  /** 닫히는 중 (사라지는 애니메이션이 끝나면 목록에서 빠진다) */
  isLeaving: boolean;
  /** 닫히기 시작할 시각 (ms) */
  closeAt: number;
}

interface ToastOptions {
  link?: ToastLink;
}

/** 화면설계서 공통: 2초 표시 후 자동으로 닫힘 */
const TOAST_DURATION_MS = 2000;
/** 한꺼번에 떠도 맨 위부터 하나씩 닫히게, 바로 위 토스트보다 늦게 닫는 시간 */
const CLOSE_GAP_MS = 700;
/** 닫히는 애니메이션 시간. Toaster의 transition 시간과 같다 */
export const TOAST_EXIT_MS = 200;

/** 화면 아래에 붙은 버튼·입력창·시트에 붙이면 토스트가 그 위에 뜬다 (Toaster) */
export const TOAST_ANCHOR_PROPS = { 'data-toast-anchor': '' };
export const TOAST_ANCHOR_SELECTOR = '[data-toast-anchor]';

// 먼저 띄운 것이 앞. 새 토스트는 뒤에 붙어 화면에서 기존 토스트 아래에 놓인다 (설계서 토스트 공통 인터랙션)
let toasts: readonly ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const timers = new Map<number, ReturnType<typeof setTimeout>>();
/** 토스트를 누르고 있거나 마우스를 올려 둔 동안은 닫히지 않는다. 멈추기 시작한 시각 */
let pausedAt: number | null = null;
/** 멈춘 이유. 누르기와 올려 두기가 겹쳐도 둘 다 끝나야 다시 닫힌다 */
const holds = new Set<ToastHold>();

export type ToastHold = 'press' | 'hover';

const setToasts = (next: readonly ToastItem[]) => {
  toasts = next;
  listeners.forEach((listener) => listener());
};

/** Toaster가 구독하는 토스트 목록 */
export const toastStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => toasts,
  /** 닫기 시작한다. 사라지는 애니메이션이 끝나면 목록에서 뺀다 */
  dismiss: (id: number) => {
    if (!toasts.some((toast) => toast.id === id && !toast.isLeaving)) return;
    clearTimeout(timers.get(id));
    timers.delete(id);
    setToasts(toasts.map((toast) => (toast.id === id ? { ...toast, isLeaving: true } : toast)));
    setTimeout(() => setToasts(toasts.filter((toast) => toast.id !== id)), TOAST_EXIT_MS);
  },
  /** 모든 토스트의 닫힘을 멈춘다 */
  pause: (hold: ToastHold) => {
    holds.add(hold);
    if (pausedAt !== null) return;
    pausedAt = Date.now();
    timers.forEach((timer) => clearTimeout(timer));
    timers.clear();
  },
  /** 멈춘 시간만큼 닫는 시각을 미루고 다시 건다. 닫히는 순서와 간격은 그대로 */
  resume: (hold: ToastHold) => {
    holds.delete(hold);
    if (pausedAt === null || holds.size > 0) return;
    const pausedFor = Date.now() - pausedAt;
    pausedAt = null;
    setToasts(
      toasts.map((toast) =>
        toast.isLeaving ? toast : { ...toast, closeAt: toast.closeAt + pausedFor },
      ),
    );
    toasts.forEach((toast) => !toast.isLeaving && scheduleClose(toast));
  },
};

function scheduleClose({ id, closeAt }: ToastItem) {
  timers.set(
    id,
    setTimeout(() => toastStore.dismiss(id), Math.max(0, closeAt - Date.now())),
  );
}

const show = (type: ToastType, message: string, options: ToastOptions = {}) => {
  // 같은 문구가 이미 떠 있으면 다시 띄우지 않는다 (요청 여러 개가 한꺼번에 실패할 때 등)
  if (toasts.some((toast) => toast.message === message && !toast.isLeaving)) return;
  const id = nextId++;
  const now = Date.now();
  const above = toasts.findLast((toast) => !toast.isLeaving);
  const closeAt = Math.max(now + TOAST_DURATION_MS, above ? above.closeAt + CLOSE_GAP_MS : 0);
  const toast: ToastItem = { id, type, message, link: options.link, isLeaving: false, closeAt };
  setToasts([...toasts, toast]);
  if (pausedAt === null) scheduleClose(toast);
};

export const notify = {
  error: (message: string, options?: ToastOptions) => show('error', message, options),
  success: (message: string, options?: ToastOptions) => show('success', message, options),
  /** 성공·실패가 아닌 알림 (새 거래일 시작) */
  announce: (message: string, options?: ToastOptions) => show('announce', message, options),
  /** 요청 처리 실패 (화면설계서 공통 5-1). action은 '저장', '전송', '탈퇴' 등 */
  requestFailed: (action: string) =>
    show('error', `${action} 중 문제가 발생했어요.\n잠시 후 다시 시도해 주세요.`),
};
