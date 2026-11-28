import { queryOptions } from '@tanstack/react-query';
import type { RoomId } from '@/apis/domains/room/room.types';
import { getCompletedOrders, getOpenOrders, getOrderDetail } from './order.service';
import type { OrderId } from './order.types';

// 주문·취소·체결 알림 때 orderKeys.room을 무효화하면 아래 조회가 모두 다시 받는다
export const orderKeys = {
  room: (roomId: RoomId) => ['rooms', roomId, 'orders'] as const,
  open: (roomId: RoomId) => [...orderKeys.room(roomId), 'open'] as const,
  completed: (roomId: RoomId) => [...orderKeys.room(roomId), 'completed'] as const,
  detail: (roomId: RoomId, orderId: OrderId) =>
    [...orderKeys.room(roomId), 'detail', orderId] as const,
};

export const orderQueries = {
  open: (roomId: RoomId) =>
    queryOptions({
      queryKey: orderKeys.open(roomId),
      queryFn: () => getOpenOrders(roomId),
    }),
  completed: (roomId: RoomId) =>
    queryOptions({
      queryKey: orderKeys.completed(roomId),
      queryFn: () => getCompletedOrders(roomId),
    }),
  detail: (roomId: RoomId, orderId: OrderId) =>
    queryOptions({
      queryKey: orderKeys.detail(roomId, orderId),
      queryFn: () => getOrderDetail(roomId, orderId),
    }),
};
