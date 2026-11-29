import type { RoomId } from '@/apis/domains/room/room.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import { isMockServerEnabled } from '@/libs/mockServer';
import { subscribeMockBars } from '@/mocks/market.mock';
import type { Bar, BarInterval } from './market.types';

const noop = () => {};

/**
 * 간격별 [직전 봉, 현재 봉]. 구독 해제 함수를 반환한다
 * 실서버 봉 토픽(/topic/leagues/{leagueId}/stocks/{stockId}/candles)은 아직 랜덤 더미라 붙이지 않았다
 * 지금은 가짜 서버(?msw)에서만 mock 봉을 보낸다
 * TODO: 봉 토픽이 실데이터가 되면 apis/socket의 subscribeTopic으로 바꾼다 (과거 봉 REST와 같이)
 */
export const subscribeBars = (
  _roomId: RoomId,
  stockId: StockId,
  onBars: (bars: Record<BarInterval, Bar[]>) => void,
): (() => void) => (isMockServerEnabled() ? subscribeMockBars(stockId, onBars) : noop);
