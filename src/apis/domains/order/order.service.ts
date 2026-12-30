import { apiClient, unwrap } from '@/apis/client';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import type { ApiResponse } from '@/apis/types';
import { toCompletedOrder } from './order.mapper';
import type {
  CompletedOrder,
  CreateOrderRequest,
  CreateOrderResponse,
  TradeHistoryResponse,
} from './order.types';

// 매매 API. 진행 중인 리그에서만 쓸 수 있다
// 공통 실패 코드: 004 리그에 입장하지 않은 회원, 204 없는 리그, 211 시작 전, 212 종료됨, 304 리그에 없는 종목
const tradesPath = (roomId: RoomId) => `/api/leagues/${roomId}/trades`;

/** 완료된 주문 (내 체결 내역, 최신 먼저). stockId를 주면 그 종목만 */
export const getCompletedOrders = (roomId: RoomId, stockId?: StockId): Promise<CompletedOrder[]> =>
  apiClient
    .get<ApiResponse<TradeHistoryResponse>>(tradesPath(roomId), { params: { stockId } })
    .then(unwrap)
    .then(({ trades }) => trades.map(toCompletedOrder));

/**
 * 현재가 매수·매도. 서버가 처리하는 시점의 현재가로 전량 체결되고, 성공 응답이 곧 체결 결과다
 * 실패: 213 거래일 전환 실패, 401 현금 부족, 402 보유 수량 부족, 404 탈퇴한 참여자, 501 수량 1주 미만
 */
export const createOrder = (
  roomId: RoomId,
  request: CreateOrderRequest,
): Promise<CreateOrderResponse> =>
  apiClient.post<ApiResponse<CreateOrderResponse>>(tradesPath(roomId), request).then(unwrap);
