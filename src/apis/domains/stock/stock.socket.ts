import type { RoomId } from '@/apis/domains/room/room.types';
import { subscribeTopic } from '@/apis/socket';
import { isMockServerEnabled } from '@/libs/mockServer';
import { subscribeMockOrderbook, subscribeMockStockQuotes } from '@/mocks/market.mock';
import type {
  OrderBookTopicPayload,
  StockId,
  StockQuoteResponse,
  StockTopicPayload,
} from './stock.types';

// 종목 웹소켓 구독. 구독 해제 함수를 반환한다
// 실제 서버는 STOMP 토픽(apis/socket), 가짜 서버(?msw)는 mock 스트림을 쓴다
// 시세·호가는 그 시점의 전체 상태라, asOf(계산 시각)가 이미 반영한 것보다 이른 메시지는 버린다

/**
 * 리그 전체 종목 시세 (docs/ws/stocks.md). 리그가 진행 중일 때만 구독한다
 * (종료 시각이 지난 리그로 구독하면 서버가 연결 전체를 끊는다)
 */
export const subscribeStockQuotes = (
  roomId: RoomId,
  onQuotes: (quotes: StockQuoteResponse[]) => void,
): (() => void) => {
  const handle = (payload: StockTopicPayload) => onQuotes(payload.stocks);
  if (isMockServerEnabled()) return subscribeMockStockQuotes(handle);
  return subscribeTopic<StockTopicPayload>(`/topic/leagues/${roomId}/stocks`, handle, {
    latestKey: (payload) => payload.asOf,
  });
};

/**
 * 종목 하나의 호가 (docs/ws/orderbook.md). 리그가 진행 중일 때만 구독한다
 * (시작 전·종료된 리그, 리그에 없는 종목으로 구독하면 서버가 연결 전체를 끊는다)
 */
export const subscribeOrderbook = (
  roomId: RoomId,
  stockId: StockId,
  onOrderbook: (orderbook: OrderBookTopicPayload) => void,
): (() => void) => {
  if (isMockServerEnabled()) return subscribeMockOrderbook(stockId, onOrderbook);
  return subscribeTopic<OrderBookTopicPayload>(
    `/topic/leagues/${roomId}/stocks/${stockId}/orderbook`,
    onOrderbook,
    { latestKey: (payload) => payload.asOf },
  );
};
