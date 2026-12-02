import type {
  MemberStockResponse,
  OrderBookLevelResponse,
  OrderBookResponse,
  Orderbook,
  OrderbookLevel,
  Stock,
  StockDetail,
  StockQuoteResponse,
} from './stock.types';

// 서버 종목 → 화면 종목. 시세는 리그 시작 전(대기실)에만 null이라, 그때는 0으로 둔다 (시장 탭은 시작된 리그에서만 보인다)
export const toStock = (stock: MemberStockResponse): Stock => ({
  stockId: stock.stockId,
  name: stock.name,
  description: stock.description,
  color: stock.stockColor,
  ownerName: stock.listerName,
  isMine: stock.mine,
  price: stock.currentPrice ?? 0,
  change: stock.changeAmount ?? 0,
  changeRate: stock.changeRate ?? 0,
});

const toOrderbookLevel = (level: OrderBookLevelResponse): OrderbookLevel => ({
  price: level.orderPrice,
  quantity: level.remainingQuantity,
});

export const toOrderbook = (orderbook: OrderBookResponse): Orderbook => ({
  asks: orderbook.asks.map(toOrderbookLevel),
  bids: orderbook.bids.map(toOrderbookLevel),
});

/** 종목 화면: 종목 개별 조회(시세) + 호가 조회를 합친다 */
export const toStockDetail = (
  stock: MemberStockResponse,
  orderbook: OrderBookResponse,
): StockDetail => ({
  ...toStock(stock),
  basePrice: stock.basePrice ?? 0,
  upperLimit: stock.upperLimitPrice ?? 0,
  lowerLimit: stock.lowerLimitPrice ?? 0,
  orderbook: toOrderbook(orderbook),
});

// ── 웹소켓 (docs/ws/stocks.md, orderbook.md) ──

/** 시세 토픽의 종목 한 개를 목록 항목에 덮어쓴다. 시세 토픽에 없는 내 종목 여부(isMine)는 그대로 둔다 */
export const applyStockQuote = <T extends Stock>(stock: T, quote: StockQuoteResponse): T => ({
  ...stock,
  ...toStock({ ...quote, mine: stock.isMine }),
});

/** 시세 토픽의 종목 한 개를 종목 상세에 덮어쓴다 (기준가·상하한가 포함, 호가는 호가 토픽이 맡는다) */
export const applyStockQuoteToDetail = (
  detail: StockDetail,
  quote: StockQuoteResponse,
): StockDetail => ({
  ...applyStockQuote(detail, quote),
  basePrice: quote.basePrice ?? 0,
  upperLimit: quote.upperLimitPrice ?? 0,
  lowerLimit: quote.lowerLimitPrice ?? 0,
});

/**
 * 시세 토픽(리그 전체 종목)으로 종목 목록을 바꾼다
 * 목록을 통째로 바꾸되, 내 종목 여부는 REST로 받은 값을 종목 ID로 맞춰 남긴다 (새로 생긴 종목은 내 종목이 아니다)
 */
export const applyStockQuotes = (stocks: Stock[], quotes: StockQuoteResponse[]): Stock[] => {
  const isMineById = new Map(stocks.map((stock) => [stock.stockId, stock.isMine]));
  return quotes.map((quote) => toStock({ ...quote, mine: isMineById.get(quote.stockId) ?? false }));
};
