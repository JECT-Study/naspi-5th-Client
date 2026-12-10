import { queryOptions } from '@tanstack/react-query';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import { getCompletedOrders, getOpenOrders, getOrderDetail } from './order.service';
import type { OrderId } from './order.types';

// 주문·취소·체결 알림 때 orderKeys.room을 무효화하면 아래 조회가 모두 다시 받는다
// stockId가 없으면 리그 전체 주문 (주문 내역·내 자산), 있으면 그 종목만 (종목 내 주식)
export const orderKeys = {
  room: (roomId: RoomId) => ['rooms', roomId, 'orders'] as const,
  open: (roomId: RoomId, stockId?: StockId) =>
    [...orderKeys.room(roomId), 'open', stockId ?? 'all'] as const,
  completed: (roomId: RoomId, stockId?: StockId) =>
    [...orderKeys.room(roomId), 'completed', stockId ?? 'all'] as const,
  detail: (roomId: RoomId, orderId: OrderId) =>
    [...orderKeys.room(roomId), 'detail', orderId] as const,
};

export const orderQueries = {
  open: (roomId: RoomId, stockId?: StockId) =>
    queryOptions({
      queryKey: orderKeys.open(roomId, stockId),
      queryFn: () => getOpenOrders(roomId, stockId),
    }),
  completed: (roomId: RoomId, stockId?: StockId) =>
    queryOptions({
      queryKey: orderKeys.completed(roomId, stockId),
      queryFn: () => getCompletedOrders(roomId, stockId),
    }),
  detail: (roomId: RoomId, orderId: OrderId) =>
    queryOptions({
      queryKey: orderKeys.detail(roomId, orderId),
      queryFn: () => getOrderDetail(roomId, orderId),
    }),
};
