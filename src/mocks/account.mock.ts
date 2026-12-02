import type { HoldingResponse, MyAssetResponse } from '@/apis/domains/asset/asset.types';
import type { AlertResponse } from '@/apis/domains/notification/notification.types';
import type {
  CancelOrderResponse,
  OrderCancellationResponse,
  OrderCancelReason,
  OrderDetailResponse,
  OrderId,
  OrderListItem,
  OrderListResponse,
  OrderSide,
  OrderType,
  PlaceOrderResponse,
} from '@/apis/domains/order/order.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import { marketMock } from './market.mock';
import { createMockApiError } from './mockError';

// 내 계좌 mock 서버 (msw/handlers가 서버 응답 모양으로 쓴다)
// 보유 주식·현금·주문 기록(체결·취소 내역 포함)을 메모리에 두고, 대기 주문이 체결되면 체결 알림(내 알림)을 보낸다
// 가격은 시장 mock(marketMock)의 현재가를 그대로 쓴다

const INITIAL_ASSET = 100_000_000;
const INITIAL_PRICE = 10_000;
const MIN_OWN_HOLDING = 1_000;
const PRICE_TICK = 100;
const MARKET_PROTECTION_RATE = 0.05;
const LIMIT_FILL_DELAY_MS = 8_000;
// 취소하려 하면 그 사이 체결된 것으로 응답하는 주문 (주문 취소 실패 토스트 확인용)
const FILLED_ON_CANCEL_ORDER_ID = 2;
const PLAYER_ID = 1;

interface MockHolding {
  stockId: StockId;
  quantity: number;
  /** 평균 매입 단가 */
  averagePrice: number;
}

interface MockFill {
  executedAt: string;
  price: number;
  quantity: number;
}

// 접수한 주문 하나. 대기 수량 = 주문 수량 - 체결 수량 - 취소 수량
interface MockOrder {
  orderId: OrderId;
  stockId: StockId;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  /** 지정가 주문 가격. 시장가는 null */
  price: number | null;
  orderedAt: string;
  fills: MockFill[];
  /** 사유 문구(reasonMessage)는 상세 응답을 만들 때 사유 코드로 붙인다 */
  cancellation: Omit<OrderCancellationResponse, 'reasonMessage'> | null;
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

// 초기 배분 (서비스 정책 4.2): 상장자 2,500주, 나머지 2,500주는 다른 참여자에게 균등 배분하고
// 나누고 남은 주식은 상장자에게. 남은 금액은 현금
const OWNER_SHARES = 2_500;
const SHARED_SHARES = 2_500;
const otherCount = marketMock.length - 1;
const holdings: MockHolding[] = marketMock.map(({ detail }) => ({
  stockId: detail.stockId,
  quantity: detail.isMine
    ? OWNER_SHARES + (SHARED_SHARES % otherCount)
    : Math.floor(SHARED_SHARES / otherCount),
  averagePrice: INITIAL_PRICE,
}));
let cash =
  INITIAL_ASSET - holdings.reduce((sum, holding) => sum + holding.quantity * INITIAL_PRICE, 0);

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const DAY_MINUTES = 24 * 60;
const nowIso = () => new Date().toISOString();
// 지난 주문 예시에 쓰는 종목 (내 종목이 아닌 것부터)
const otherStockIds = marketMock
  .filter(({ detail }) => !detail.isMine)
  .map(({ detail }) => detail.stockId);
const pickStock = (index: number) => otherStockIds[index % otherStockIds.length];

let nextOrderId = 3;
// 최신 주문이 뒤. 지난 주문은 주문 내역 화면 확인용 (현금·보유 주식에는 이미 반영된 것으로 친다)
const orders: MockOrder[] = [
  {
    // 시장가 일부 체결(평균 단가) 후 남은 수량 취소
    orderId: 101,
    stockId: pickStock(3),
    side: 'SELL',
    type: 'MARKET',
    quantity: 30,
    price: null,
    orderedAt: minutesAgo(2 * DAY_MINUTES + 30),
    fills: [
      { executedAt: minutesAgo(2 * DAY_MINUTES + 30), price: 10_800, quantity: 6 },
      { executedAt: minutesAgo(2 * DAY_MINUTES + 30), price: 10_500, quantity: 4 },
    ],
    cancellation: {
      quantity: 20,
      canceledAt: minutesAgo(2 * DAY_MINUTES + 30),
      reason: 'MARKET_PARTIALLY_FILLED',
    },
  },
  {
    // 지정가 전량 체결
    orderId: 102,
    stockId: pickStock(0),
    side: 'BUY',
    type: 'LIMIT',
    quantity: 20,
    price: 11_000,
    orderedAt: minutesAgo(DAY_MINUTES + 120),
    fills: [{ executedAt: minutesAgo(DAY_MINUTES + 100), price: 11_000, quantity: 20 }],
    cancellation: null,
  },
  {
    // 지정가 하나도 체결되지 않고 직접 취소 ('취소 포함'을 켜야 보인다)
    orderId: 103,
    stockId: pickStock(1),
    side: 'BUY',
    type: 'LIMIT',
    quantity: 40,
    price: 9_500,
    orderedAt: minutesAgo(DAY_MINUTES + 60),
    fills: [],
    cancellation: {
      quantity: 40,
      canceledAt: minutesAgo(DAY_MINUTES + 10),
      reason: 'USER_REQUESTED',
    },
  },
  {
    // 지정가 일부 체결 후 남은 수량 대기 (대기 중인 주문과 완료된 주문에 모두 나온다)
    orderId: 104,
    stockId: pickStock(2),
    side: 'SELL',
    type: 'LIMIT',
    quantity: 20,
    price: 10_300,
    orderedAt: minutesAgo(180),
    fills: [{ executedAt: minutesAgo(170), price: 10_300, quantity: 10 }],
    cancellation: null,
  },
  {
    orderId: 1,
    stockId: 2,
    side: 'BUY',
    type: 'LIMIT',
    quantity: 3,
    price: 9_900,
    orderedAt: minutesAgo(30),
    fills: [],
    cancellation: null,
  },
  {
    orderId: FILLED_ON_CANCEL_ORDER_ID,
    stockId: 3,
    side: 'SELL',
    type: 'LIMIT',
    quantity: 10,
    price: findStock(3).upperLimit,
    orderedAt: minutesAgo(90),
    fills: [],
    cancellation: null,
  },
];

// 내 알림 구독자. 실서버 알림처럼 확인하기 경로에 리그 ID가 들어가서 구독한 리그를 같이 기억한다
type AlertListener = (alert: AlertResponse) => void;
const listeners = new Map<AlertListener, number>();
const emit = (makeAlert: (roomId: number) => AlertResponse) =>
  listeners.forEach((roomId, listener) => listener(makeAlert(roomId)));

const sumQuantity = (items: { quantity: number }[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0);
const filledOf = (order: MockOrder) => sumQuantity(order.fills);
const pendingOf = (order: MockOrder) =>
  order.quantity - filledOf(order) - (order.cancellation?.quantity ?? 0);
const openOrders = () => orders.filter((order) => pendingOf(order) > 0);
const findOrder = (orderId: OrderId) => orders.find((order) => order.orderId === orderId);

const reservedCash = () =>
  openOrders()
    .filter((order) => order.side === 'BUY')
    .reduce((sum, order) => sum + (order.price ?? 0) * pendingOf(order), 0);
const sellingQuantity = (stockId: StockId) =>
  openOrders()
    .filter((order) => order.side === 'SELL' && order.stockId === stockId)
    .reduce((sum, order) => sum + pendingOf(order), 0);
const findHolding = (stockId: StockId) => {
  let holding = holdings.find((item) => item.stockId === stockId);
  if (!holding) {
    holding = { stockId, quantity: 0, averagePrice: 0 };
    holdings.push(holding);
  }
  return holding;
};
// 서버의 매도 가능 수량: 보유 - 매도 주문 중 - (자사주면 최소 유지분)
const getOrderableQuantity = (stockId: StockId) => {
  const minimum = findStock(stockId).isMine ? MIN_OWN_HOLDING : 0;
  return Math.max(0, findHolding(stockId).quantity - sellingQuantity(stockId) - minimum);
};
const roundRate = (value: number) => Math.round(value * 10) / 10;

/** 체결된 수량만큼 현금·보유 주식을 바꾼다 */
const settle = (stockId: StockId, side: OrderSide, quantity: number, price: number) => {
  const holding = findHolding(stockId);
  if (side === 'BUY') {
    const cost = holding.averagePrice * holding.quantity + price * quantity;
    holding.quantity += quantity;
    holding.averagePrice = Math.floor(cost / holding.quantity);
    cash -= price * quantity;
  } else {
    holding.quantity -= quantity;
    cash += price * quantity;
  }
};

/** 대기 중이던 내 지정가 주문의 남은 수량이 다른 사람 주문으로 체결된 것으로 친다. 체결 알림은 이때만 보낸다 */
const fill = (orderId: OrderId, price: number) => {
  const order = findOrder(orderId);
  if (!order) return;
  const quantity = pendingOf(order);
  if (quantity <= 0) return;
  order.fills.push({ executedAt: nowIso(), price, quantity });
  settle(order.stockId, order.side, quantity, price);
  // 서버 알림 토픽과 같은 모양 (docs/ws/alerts.md). 확인하기는 설계서대로 [종목 - 내 주식]
  const stockName = findStock(order.stockId).name;
  emit((roomId) => ({
    alertType: 'TRADE_EXECUTED',
    message: `${stockName} ${order.side === 'BUY' ? '매수' : '매도'} 주문이 체결됐어요.`,
    url: `/leagues/${roomId}/stocks/${order.stockId}/mine`,
    newsType: null,
    newsId: null,
  }));
};

/** 체결 단가: 한 가지면 그 단가, 여러 가지면 평균(원 미만 버림). 체결이 없으면 null */
const getExecutionPrice = (order: MockOrder) => {
  const filled = filledOf(order);
  if (filled === 0) return { executionPrice: null, averagedPrice: false };
  const prices = new Set(order.fills.map((item) => item.price));
  const amount = order.fills.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { executionPrice: Math.floor(amount / filled), averagedPrice: prices.size > 1 };
};

const toOrderListItem = (order: MockOrder): OrderListItem => {
  const filled = filledOf(order);
  const pending = pendingOf(order);
  const canceled = order.cancellation?.quantity ?? 0;
  return {
    orderId: order.orderId,
    stockId: order.stockId,
    stockName: findStock(order.stockId).name,
    stockColor: findStock(order.stockId).color,
    side: order.side,
    type: order.type,
    orderedAt: order.orderedAt,
    quantity: order.quantity,
    price: order.price,
    filledQuantity: filled || null,
    pendingQuantity: pending || null,
    canceledQuantity: canceled || null,
    ...getExecutionPrice(order),
  };
};

/** 새 주문을 기록한다 */
const recordOrder = (order: Omit<MockOrder, 'orderId' | 'orderedAt'>): MockOrder => {
  const record = { ...order, orderId: nextOrderId++, orderedAt: nowIso() };
  orders.push(record);
  return record;
};

// 서버 주문 상세의 취소 사유 문구 (Swagger reasonMessage). 회원 탈퇴는 본인이 조회할 수 없어 null
const REASON_MESSAGE: Record<OrderCancelReason, string | null> = {
  USER_REQUESTED: '직접 취소',
  MARKET_PARTIALLY_FILLED: '체결 가능 수량 부족',
  MARKET_NOT_FILLED: '체결 가능 수량 없음',
  SELF_TRADE_PREVENTED: '내 주문 간 체결 방지',
  TRADING_DAY_EXPIRED: '거래일 변경으로 만료',
  MEMBER_WITHDRAWN: null,
  LEAGUE_ENDED: '거래일 변경으로 만료',
};

const cancellation = (quantity: number, reason: OrderCancelReason) => ({
  quantity,
  canceledAt: nowIso(),
  reason,
});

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
          orderableQuantity: getOrderableQuantity(holding.stockId),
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
      orderableDeposit: cash - reservedCash(),
      stockValuation,
      totalAsset,
      totalProfit,
      totalReturnRate: roundRate((totalProfit / INITIAL_ASSET) * 100),
      holdings: rows,
    };
  },

  /**
   * GET /api/leagues/{leagueId}/orders?status=pending|completed (최신 먼저)
   * pending: 대기 수량이 있는 주문 / completed: 체결이나 취소가 있는 주문 (일부 체결 후 대기 중이면 둘 다)
   */
  getOrders: (status: string | null, stockId?: StockId): OrderListResponse => {
    if (status !== 'pending' && status !== 'completed') {
      return fail('001', '요청 값이 올바르지 않습니다.');
    }
    const matches = (order: MockOrder) =>
      status === 'pending'
        ? pendingOf(order) > 0
        : filledOf(order) > 0 || (order.cancellation?.quantity ?? 0) > 0;
    return {
      orders: orders
        .filter((order) => matches(order))
        .filter((order) => stockId === undefined || order.stockId === stockId)
        .sort((a, b) => Date.parse(b.orderedAt) - Date.parse(a.orderedAt))
        .map(toOrderListItem),
    };
  },

  /** GET /api/leagues/{leagueId}/orders/{orderId} (체결 일시와 단가가 같은 체결은 합친다) */
  getOrder: (orderId: OrderId): OrderDetailResponse => {
    const order = findOrder(orderId);
    if (!order) return fail('504', '주문을 찾을 수 없습니다.');
    const fills: OrderDetailResponse['fills'] = [];
    for (const item of order.fills) {
      const same = fills.find(
        (fillItem) => fillItem.executedAt === item.executedAt && fillItem.price === item.price,
      );
      if (same) {
        same.quantity += item.quantity;
        same.amount += item.price * item.quantity;
      } else {
        fills.push({ ...item, amount: item.price * item.quantity });
      }
    }
    return {
      orderId: order.orderId,
      stockId: order.stockId,
      stockName: findStock(order.stockId).name,
      side: order.side,
      type: order.type,
      orderedAt: order.orderedAt,
      quantity: order.quantity,
      price: order.price,
      fills,
      cancellation: order.cancellation && {
        ...order.cancellation,
        reasonMessage: REASON_MESSAGE[order.cancellation.reason],
      },
      pendingQuantity: pendingOf(order) || null,
    };
  },

  /** POST .../orders/limit, .../orders/market */
  placeOrder: (
    type: OrderType,
    {
      stockId,
      side,
      quantity,
      price,
    }: { stockId: StockId; side: OrderSide; quantity: number; price?: number },
  ): PlaceOrderResponse => {
    const stock = findStock(stockId);
    if (quantity < 1) fail('501', '주문 수량은 1주 이상이어야 합니다.');
    const isLimit = type === 'LIMIT';
    const base = { stockId, side, type, quantity, price: isLimit ? (price ?? null) : null };
    // 하나도 체결되지 않고 전량 취소 (취소 사유를 남긴다)
    const canceled = (reason: OrderCancelReason): PlaceOrderResponse => {
      const order = recordOrder({
        ...base,
        fills: [],
        cancellation: cancellation(quantity, reason),
      });
      return { orderId: order.orderId, status: 'CANCELED', quantity, remainingQuantity: quantity };
    };

    // 시장가인데 상대 호가가 없으면 예약 없이 바로 전량 취소 (서버 MarketOrderService)
    const opposite = side === 'BUY' ? stock.orderbook.asks : stock.orderbook.bids;
    if (!isLimit && opposite.length === 0) return canceled('MARKET_NOT_FILLED');
    if (isLimit) {
      if (price === undefined || price < PRICE_TICK || price % PRICE_TICK !== 0) {
        fail('500', '주문 가격은 100원 이상의 100원 단위여야 합니다.');
      }
      if ((price ?? 0) > stock.upperLimit || (price ?? 0) < stock.lowerLimit) {
        fail('503', '주문 가격이 당일 상·하한가 범위를 벗어났습니다.');
      }
    }

    // 시장가는 최우선 상대 호가에서 5% 보호 범위까지 (서비스 정책 5.2)
    const bestAsk = stock.orderbook.asks[0]?.price ?? stock.price;
    const bestBid = stock.orderbook.bids[0]?.price ?? stock.price;
    const marketPrice =
      side === 'BUY'
        ? Math.min(
            stock.upperLimit,
            Math.floor((bestAsk * (1 + MARKET_PROTECTION_RATE)) / PRICE_TICK) * PRICE_TICK,
          )
        : Math.max(
            stock.lowerLimit,
            Math.floor((bestBid * (1 - MARKET_PROTECTION_RATE)) / PRICE_TICK) * PRICE_TICK,
          );
    const orderPrice = isLimit ? (price ?? stock.price) : marketPrice;

    if (side === 'BUY' && orderPrice * quantity > cash - reservedCash()) {
      fail('401', '주문 가능한 현금이 부족합니다.');
    }
    if (side === 'SELL' && quantity > getOrderableQuantity(stockId)) {
      const unreserved = findHolding(stockId).quantity - sellingQuantity(stockId);
      if (stock.isMine && quantity <= unreserved)
        fail('403', '자사주는 1,000주 이상 남겨야 합니다.');
      fail('402', '매도 가능한 수량이 부족합니다.');
    }

    // 내 반대 주문과 체결될 가격이면 자전거래로 전량 취소 (서버 OrderMatcher, 먼저 체결되는 남의 주문은 mock에서 생략)
    const crossesMyOrder = openOrders().some(
      (order) =>
        order.stockId === stockId &&
        order.side !== side &&
        (side === 'BUY' ? (order.price ?? 0) <= orderPrice : (order.price ?? 0) >= orderPrice),
    );
    if (crossesMyOrder) return canceled('SELF_TRADE_PREVENTED');

    // 시장가: 보호 범위 안의 상대 호가를 최우선부터 바로 체결하고, 모자란 수량은 취소한다 (서비스 정책 5.2)
    // 응답이 최종 결과라 체결 알림은 보내지 않는다 (새 주문을 낸 사람은 응답으로 안내)
    if (!isLimit) {
      const fills: MockFill[] = [];
      let remaining = quantity;
      for (const level of opposite) {
        const inRange = side === 'BUY' ? level.price <= marketPrice : level.price >= marketPrice;
        if (remaining <= 0 || !inRange) break;
        const filled = Math.min(level.quantity, remaining);
        settle(stockId, side, filled, level.price);
        fills.push({ executedAt: nowIso(), price: level.price, quantity: filled });
        remaining -= filled;
      }
      if (remaining === quantity) return canceled('MARKET_NOT_FILLED');
      const order = recordOrder({
        ...base,
        fills,
        cancellation: remaining > 0 ? cancellation(remaining, 'MARKET_PARTIALLY_FILLED') : null,
      });
      return {
        orderId: order.orderId,
        status: remaining > 0 ? 'CANCELED' : 'FILLED',
        quantity,
        remainingQuantity: remaining,
      };
    }

    // 지정가: 대기 주문으로 두고, 잠시 뒤 다른 사람 주문으로 체결된 것으로 친다 (이때 체결 알림)
    const order = recordOrder({ ...base, price: orderPrice, fills: [], cancellation: null });
    setTimeout(() => fill(order.orderId, orderPrice), LIMIT_FILL_DELAY_MS);
    return { orderId: order.orderId, status: 'PENDING', quantity, remainingQuantity: quantity };
  },

  /** POST .../orders/{orderId}/cancel (미체결 잔여 수량만 취소) */
  cancelOrder: (orderId: OrderId): CancelOrderResponse => {
    const order = findOrder(orderId);
    if (!order) return fail('504', '주문을 찾을 수 없습니다.');
    if (orderId === FILLED_ON_CANCEL_ORDER_ID) fill(orderId, order.price ?? 0);
    const pending = pendingOf(order);
    if (pending <= 0) return fail('502', '처리할 수 없는 주문 상태입니다.');
    order.cancellation = cancellation(pending, 'USER_REQUESTED');
    return {
      orderId,
      quantity: order.quantity,
      filledQuantity: filledOf(order),
      canceledQuantity: pending,
    };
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
