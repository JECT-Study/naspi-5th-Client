// 위: 서버 응답 그대로 (Swagger 종목·웹소켓 토픽). 아래: 화면이 쓰는 모양 (stock.mapper가 바꾼다)

export type StockId = number;

/**
 * 종목 프로필 색 번호 (1~10, 상장 때 서버가 배정. 번호별 색은 StockAvatar가 정한다)
 * 색 배정 전에 상장된 기존 종목은 null
 */
export type StockColor = number | null;

/** 화면에서 문구를 나눠 보여주는 서버 에러 코드 (백엔드 ErrorCode) */
export const STOCK_ERROR_CODE = {
  /** 같은 리그에 같은 이름의 종목이 있음 */
  NAME_DUPLICATED: '302',
} as const;

export type StockErrorCode = (typeof STOCK_ERROR_CODE)[keyof typeof STOCK_ERROR_CODE];

// 종목 상장·수정 (대기실). POST /api/leagues/{leagueId}/stocks, POST .../stocks/{stockId}/edit 요청
export interface ListStockRequest {
  name: string;
  description: string;
}

// ---- 서버 응답 (Swagger) ----

// POST /api/leagues/{leagueId}/stocks
export interface ListStockResponse {
  stockId: StockId;
}

// 종목 수정 응답, 리그 상세 참여자의 상장 종목
export interface StockResponse {
  stockId: StockId;
  name: string;
  description: string;
  stockColor: StockColor;
}

// GET /api/leagues/{leagueId}/stocks (상장 순), GET .../stocks/{stockId}
// 시세 필드는 리그 시작 전(대기실)에는 모두 null, 종료된 리그는 마지막 거래일 값
export interface MemberStockResponse {
  stockId: StockId;
  name: string;
  description: string;
  stockColor: StockColor;
  /** 상장자 이름. 시작된 리그에서 탈퇴한 상장자면 '탈퇴한 사용자' */
  listerName: string;
  /** 내가 상장한 종목인지 */
  mine: boolean;
  currentPrice: number | null;
  /** 직전 거래일 종가 (첫 거래일은 시초가) */
  basePrice: number | null;
  upperLimitPrice: number | null;
  lowerLimitPrice: number | null;
  /** 기준가 대비 등락액 */
  changeAmount: number | null;
  /** 등락률 (%, 소수점 첫째 자리) */
  changeRate: number | null;
  /** 현재 거래일 거래량 */
  volume: number | null;
}

// 웹소켓 시세 토픽 (/topic/leagues/{leagueId}/stocks, docs/ws/stocks.md)
// 리그 전체 종목을 통째로 보낸다. 항목은 REST 종목 목록 항목에서 mine(내 종목 여부)만 빠진다
export type StockQuoteResponse = Omit<MemberStockResponse, 'mine'>;

export interface StockTopicPayload {
  /** 리그 전체 종목 (종목 ID 오름차순) */
  stocks: StockQuoteResponse[];
  /** 값을 계산한 시각 (KST). 늦게 온 옛 메시지를 버리는 기준 */
  asOf: string;
}

// 종목 소개 수정 (리그 진행 중, 내 종목)
export interface UpdateStockDescriptionRequest {
  description: string;
}

// GET /api/leagues/{leagueId}/stocks/{stockId}/orderbook (진행 중인 리그에서만)
export interface OrderBookLevelResponse {
  orderPrice: number;
  /** 그 가격의 미체결 잔여 수량 합계 */
  remainingQuantity: number;
}

export interface OrderBookResponse {
  /** 현재가. 첫 체결 전에는 시초가 */
  currentPrice: number;
  /** 매도 호가: 낮은 가격부터 최대 5단계 */
  asks: OrderBookLevelResponse[];
  /** 매수 호가: 높은 가격부터 최대 5단계 */
  bids: OrderBookLevelResponse[];
}

// 웹소켓 호가 토픽 (/topic/leagues/{leagueId}/stocks/{stockId}/orderbook, docs/ws/orderbook.md)
// REST 호가와 같은 모양에 asOf가 붙는다
export interface OrderBookTopicPayload extends OrderBookResponse {
  /** 값을 계산한 시각 (KST). 늦게 온 옛 메시지를 버리는 기준 */
  asOf: string;
}

// 리그 종목 목록 조회 (시장 탭). 서버가 상장 순으로 준다
export interface Stock {
  stockId: StockId;
  name: string;
  description: string;
  /** 종목 프로필 색 번호 */
  color: StockColor;
  /** 상장한 사람 이름 */
  ownerName: string;
  /** 내가 상장한 종목인지 */
  isMine: boolean;
  /** 현재가 = 직전 체결가 */
  price: number;
  /** 기준가 대비 금액 */
  change: number;
  /** 기준가 대비 등락률 (%) */
  changeRate: number;
}

// 종목 상세 조회
export interface OrderbookLevel {
  price: number;
  /** 그 가격에 걸린 미체결 주문 잔량 합계 */
  quantity: number;
}

export interface Orderbook {
  /** 매도 잔량. 낮은 가격부터 */
  asks: OrderbookLevel[];
  /** 매수 잔량. 높은 가격부터 */
  bids: OrderbookLevel[];
}

export interface StockDetail extends Stock {
  basePrice: number;
  upperLimit: number;
  lowerLimit: number;
  orderbook: Orderbook;
}
