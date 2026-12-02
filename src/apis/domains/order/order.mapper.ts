import { withKstOffset } from '@/utils/date';
import type {
  CompletedOrder,
  OpenOrder,
  OrderDetail,
  OrderDetailResponse,
  OrderListItem,
} from './order.types';

// 서버(주문) → 화면 모양. 일시는 KST에 시간대를 붙여 둔다 (utils/date withKstOffset)

/** 대기 주문: 남은 수량은 대기 수량. 대기 주문은 지정가뿐이라 가격이 있다 */
export const toOpenOrder = (order: OrderListItem): OpenOrder => ({
  orderId: order.orderId,
  stockId: order.stockId,
  stockName: order.stockName,
  stockColor: order.stockColor,
  side: order.side,
  quantity: order.pendingQuantity ?? 0,
  price: order.price ?? 0,
  orderedAt: withKstOffset(order.orderedAt),
});

/** 완료된 주문: 0주라서 null로 오는 수량은 0으로 */
export const toCompletedOrder = (order: OrderListItem): CompletedOrder => ({
  orderId: order.orderId,
  stockId: order.stockId,
  stockName: order.stockName,
  stockColor: order.stockColor,
  side: order.side,
  type: order.type,
  orderedAt: withKstOffset(order.orderedAt),
  filledQuantity: order.filledQuantity ?? 0,
  pendingQuantity: order.pendingQuantity ?? 0,
  canceledQuantity: order.canceledQuantity ?? 0,
  executionPrice: order.executionPrice,
  isAveragePrice: order.averagedPrice,
});

export const toOrderDetail = (order: OrderDetailResponse): OrderDetail => ({
  orderId: order.orderId,
  stockId: order.stockId,
  stockName: order.stockName,
  side: order.side,
  type: order.type,
  orderedAt: withKstOffset(order.orderedAt),
  quantity: order.quantity,
  price: order.price,
  fills: order.fills.map((fill) => ({ ...fill, executedAt: withKstOffset(fill.executedAt) })),
  cancellation: order.cancellation && {
    quantity: order.cancellation.quantity,
    canceledAt: withKstOffset(order.cancellation.canceledAt),
    reasonMessage: order.cancellation.reasonMessage,
  },
  pendingQuantity: order.pendingQuantity ?? 0,
});
