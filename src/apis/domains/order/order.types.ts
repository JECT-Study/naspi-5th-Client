// 위: 서버 응답 그대로 (Swagger 매매). 아래: 화면이 쓰는 모양 (order.mapper가 바꾼다)
// 주문은 서버 처리 시점의 현재가로 전량 즉시 체결된다. 주문 1건이 체결 1건이라 서버는 tradeId만 쓴다

import type { StockColor, StockId } from '@/apis/domains/stock/stock.types';

export type TradeId = number;
/** 매수 BUY(구매) / 매도 SELL(판매) */
export type OrderSide = 'BUY' | 'SELL';

/** 매수·매도 실패 코드 (Swagger 매매) */
export const ORDER_ERROR_CODE = {
  /** 09:00 거래일 전환 처리에 실패함 */
  TRADING_DAY_CHANGING: '213',
  /** 현금 부족 (매수) */
  INSUFFICIENT_CASH: '401',
  /** 보유 수량 부족 (매도) */
  INSUFFICIENT_SHARES: '402',
  /** 수량이 1주 미만 */
  INVALID_QUANTITY: '501',
} as const;

// ── 서버 응답 ──

// POST /api/leagues/{leagueId}/trades
export interface TradeRequest {
  stockId: StockId;
  side: OrderSide;
  quantity: number;
  /** 중복 요청 방지 ID (1~64자). 같은 값이 다시 오면 서버는 새로 체결하지 않고 처음 결과를 준다 */
  requestId: string;
}

export interface TradeResponse {
  tradeId: TradeId;
  stockId: StockId;
  side: OrderSide;
  /** 체결가 (1주당 원) */
  price: number;
  /** 요청 수량과 늘 같다 */
  quantity: number;
  /** 체결가 × 체결 수량 */
  amount: number;
  executedAt: string;
}

// GET /api/leagues/{leagueId}/trades?stockId= (최신순, 페이지 나눔 없음)
export interface TradeHistoryItem {
  tradeId: TradeId;
  stockId: StockId;
  stockName: string;
  stockColor: StockColor;
  side: OrderSide;
  price: number;
  quantity: number;
  executedAt: string;
}

export interface TradeHistoryResponse {
  trades: TradeHistoryItem[];
}

// ── 화면 모양 ──

// 완료된 주문 (체결 1건)
export interface CompletedOrder {
  tradeId: TradeId;
  stockId: StockId;
  stockName: string;
  /** 종목 프로필 색 번호 */
  stockColor: StockColor;
  side: OrderSide;
  /** 체결가 (1주당 원) */
  price: number;
  quantity: number;
  executedAt: string;
}

export type CreateOrderRequest = TradeRequest;
export type CreateOrderResponse = TradeResponse;
