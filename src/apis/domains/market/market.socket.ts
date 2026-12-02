import type { RoomId } from '@/apis/domains/room/room.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import { subscribeTopic } from '@/apis/socket';
import { isMockServerEnabled } from '@/libs/mockServer';
import { subscribeMockBars } from '@/mocks/market.mock';
import { toBarSeries } from './market.mapper';
import type { Bar, BarInterval, CandleTopicPayload } from './market.types';

/**
 * 종목 하나의 봉 (docs/ws/candles.md). 간격별 [직전 봉, 현재 봉]을 넘긴다. 구독 해제 함수를 반환한다
 * 체결 때와 1분마다 온다. 체결 없이 구간이 넘어가면 서버가 직전 종가로 열린 새 봉을 보낸다
 * 리그가 진행 중일 때만 구독한다 (종료된 리그, 리그에 없는 종목으로 구독하면 서버가 연결 전체를 끊는다)
 * asOf가 없어 발행 시각(publishedAt)이 이미 반영한 것보다 이른 메시지는 버린다
 * 실제 서버는 STOMP 토픽(apis/socket), 가짜 서버(?msw)는 mock 스트림을 쓴다
 */
export const subscribeBars = (
  roomId: RoomId,
  stockId: StockId,
  onBars: (bars: Partial<Record<BarInterval, Bar[]>>) => void,
): (() => void) => {
  const handle = (payload: CandleTopicPayload) => onBars(toBarSeries(payload));
  if (isMockServerEnabled()) return subscribeMockBars(stockId, handle);
  return subscribeTopic<CandleTopicPayload>(
    `/topic/leagues/${roomId}/stocks/${stockId}/candles`,
    handle,
    { latestKey: (_payload, envelope) => envelope.publishedAt },
  );
};
