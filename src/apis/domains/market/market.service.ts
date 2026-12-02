import { apiClient, unwrap } from '@/apis/client';
import type { ApiResponse } from '@/apis/types';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import { toBar, toCandleInterval } from './market.mapper';
import type { Bar, BarInterval, CandleResponse } from './market.types';

// 차트 API. 개발 중 화면 확인은 ?msw=logged-in (msw/handlers)

/**
 * 과거 봉 목록 (리그 시작부터 지금까지, 오래된 순, 마지막 원소가 진행 중인 봉). 대기실이면 빈 배열
 * 실패 코드: 004 리그에 입장하지 않은 회원, 204 없는 리그, 212 이미 종료된 리그, 304 리그에 없는 종목
 */
export const getBars = (roomId: RoomId, stockId: StockId, interval: BarInterval): Promise<Bar[]> =>
  apiClient
    .get<ApiResponse<CandleResponse[]>>(`/api/leagues/${roomId}/stocks/${stockId}/candles`, {
      params: { interval: toCandleInterval(interval) },
    })
    .then(unwrap)
    .then((candles) => candles.map(toBar));
