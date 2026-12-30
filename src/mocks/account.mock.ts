import type { HoldingResponse, MyAssetResponse } from '@/apis/domains/asset/asset.types';
import type { AlertResponse } from '@/apis/domains/notification/notification.types';
import type {
  OrderSide,
  TradeHistoryResponse,
  TradeId,
  TradeRequest,
  TradeResponse,
} from '@/apis/domains/order/order.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import { marketMock } from './market.mock';
import { createMockApiError } from './mockError';

// 내 계좌 mock 서버 (msw/handlers가 서버 응답 모양으로 쓴다)
// 보유 주식·현금·체결 기록을 메모리에 둔다. 주문은 시장 mock(marketMock)의 현재가로 전량 즉시 체결된다

const INITIAL_ASSET = 100_000_000;
const INITIAL_PRICE = 10_000;
// 초기 배분: 모든 종목을 950 ÷ 참여자 수 주씩 (내림), 나머지는 현금
const INITIAL_SHARES_TOTAL = 950;
const PLAYER_ID = 1;

interface MockHolding {
  stockId: StockId;
  quantity: number;
  /** 평균 매입 단가 */
  averagePrice: number;
}

interface MockTrade {
  tradeId: TradeId;
  stockId: StockId;
  side: OrderSide;
  price: number;
  quantity: number;
  executedAt: string;
}

// 서버처럼 비즈니스 실패도 HTTP 200 + code
const fail = (code: string, message: string): never => {
  throw createMockApiError(code, message, 200);
};

const findStock = (stockId: StockId) => {
  const stock = marketMock.find(({ detail }) => detail.stockId === stockId)?.detail;
  if (!stock) return fail('304', '리그에 없는 종목입니다.');
  return stock;
};

const initialShares = Math.floor(INITIAL_SHARES_TOTAL / marketMock.length);
const holdings: MockHolding[] = marketMock.map(({ detail }) => ({
  stockId: detail.stockId,
  quantity: initialShares,
  averagePrice: INITIAL_PRICE,
}));
let cash =
  INITIAL_ASSET - holdings.reduce((sum, holding) => sum + holding.quantity * INITIAL_PRICE, 0);

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const DAY_MINUTES = 24 * 60;
// 지난 체결 예시에 쓰는 종목 (내 종목이 아닌 것부터)
const otherStockIds = marketMock
  .filter(({ detail }) => !detail.isMine)
  .map(({ detail }) => detail.stockId);
const pickStock = (index: number) => otherStockIds[index % otherStockIds.length];

let nextTradeId = 1;
// 지난 체결은 주문 내역 화면 확인용 (현금·보유 주식에는 이미 반영된 것으로 친다)
const trades: MockTrade[] = (
  [
    { stockId: pickStock(3), side: 'SELL', price: 10_800, quantity: 10, minutes: 2 * DAY_MINUTES },
    { stockId: pickStock(0), side: 'BUY', price: 11_000, quantity: 20, minutes: DAY_MINUTES + 100 },
    { stockId: pickStock(1), side: 'BUY', price: 9_500, quantity: 40, minutes: DAY_MINUTES + 10 },
    { stockId: pickStock(2), side: 'SELL', price: 10_300, quantity: 10, minutes: 170 },
  ] satisfies (Omit<MockTrade, 'tradeId' | 'executedAt'> & { minutes: number })[]
).map(({ minutes, ...trade }) => ({
  ...trade,
  tradeId: nextTradeId++,
  executedAt: minutesAgo(minutes),
}));
// 같은 requestId로 다시 오면 처음 결과를 준다 (서버 중복 요청 방지)
const resultsByRequestId = new Map<string, TradeResponse>();

// 내 알림 구독자. 실서버 알림처럼 확인하기 경로에 리그 ID가 들어가서 구독한 리그를 같이 기억한다
type AlertListener = (alert: AlertResponse) => void;
const listeners = new Map<AlertListener, number>();
const emit = (makeAlert: (roomId: number) => AlertResponse) =>
  listeners.forEach((roomId, listener) => listener(makeAlert(roomId)));

const findHolding = (stockId: StockId) => {
  let holding = holdings.find((item) => item.stockId === stockId);
  if (!holding) {
    holding = { stockId, quantity: 0, averagePrice: 0 };
    holdings.push(holding);
  }
  return holding;
};
const roundRate = (value: number) => Math.round(value * 10) / 10;

export const mockAccountServer = {
  /** GET /api/leagues/{leagueId}/assets/me (보유 종목은 종목 ID 순) */
  getMyAssets: (): MyAssetResponse => {
    const rows: HoldingResponse[] = holdings
      .filter((holding) => holding.quantity > 0)
      .sort((a, b) => a.stockId - b.stockId)
      .map((holding) => {
        const stock = findStock(holding.stockId);
        const valuation = stock.price * holding.quantity;
        const cost = holding.averagePrice * holding.quantity;
        const profit = valuation - cost;
        return {
          stockId: holding.stockId,
          stockName: stock.name,
          stockColor: stock.color,
          treasuryStock: stock.isMine,
          quantity: holding.quantity,
          currentPrice: stock.price,
          averagePrice: holding.averagePrice,
          valuation,
          profit,
          returnRate: cost > 0 ? roundRate((profit / cost) * 100) : 0,
        };
      });
    const stockValuation = rows.reduce((sum, row) => sum + row.valuation, 0);
    const totalAsset = cash + stockValuation;
    const totalProfit = totalAsset - INITIAL_ASSET;
    return {
      playerId: PLAYER_ID,
      deposit: cash,
      stockValuation,
      totalAsset,
      totalProfit,
      totalReturnRate: roundRate((totalProfit / INITIAL_ASSET) * 100),
      holdings: rows,
    };
  },

  /** GET /api/leagues/{leagueId}/trades?stockId= (최신 먼저) */
  getTrades: (stockId?: StockId): TradeHistoryResponse => ({
    trades: trades
      .filter((trade) => stockId === undefined || trade.stockId === stockId)
      .sort((a, b) => Date.parse(b.executedAt) - Date.parse(a.executedAt))
      .map((trade) => ({
        ...trade,
        stockName: findStock(trade.stockId).name,
        stockColor: findStock(trade.stockId).color,
      })),
  }),

  /** POST /api/leagues/{leagueId}/trades (현재가로 전량 즉시 체결) */
  trade: ({ stockId, side, quantity, requestId }: TradeRequest): TradeResponse => {
    const previous = resultsByRequestId.get(requestId);
    if (previous) return previous;
    const stock = findStock(stockId);
    if (quantity < 1) fail('501', '주문 수량은 1주 이상이어야 합니다.');
    const { price } = stock;
    const amount = price * quantity;
    const holding = findHolding(stockId);
    if (side === 'BUY') {
      if (amount > cash) fail('401', '현금이 부족합니다.');
      holding.averagePrice = Math.floor(
        (holding.averagePrice * holding.quantity + amount) / (holding.quantity + quantity),
      );
      holding.quantity += quantity;
      cash -= amount;
    } else {
      if (quantity > holding.quantity) fail('402', '보유 수량이 부족합니다.');
      holding.quantity -= quantity;
      cash += amount;
    }
    const trade: MockTrade = {
      tradeId: nextTradeId++,
      stockId,
      side,
      price,
      quantity,
      executedAt: new Date().toISOString(),
    };
    trades.push(trade);
    const result = { ...trade, amount };
    resultsByRequestId.set(requestId, result);
    return result;
  },

  /**
   * 내 알림을 직접 보낸다 (거래일 전환 등 화면 확인용). 브라우저 콘솔에서:
   *   (await import('/src/mocks/account.mock.ts')).mockAccountServer.emitNotification({ alertType: 'TRADING_DAY_CHANGED', message: '새 거래일이 시작됐어요.', url: null, newsType: null, newsId: null })
   */
  emitNotification: (alert: AlertResponse) => emit(() => alert),

  subscribeNotifications: (roomId: number, listener: AlertListener) => {
    listeners.set(listener, roomId);
    return () => {
      listeners.delete(listener);
    };
  },
};
