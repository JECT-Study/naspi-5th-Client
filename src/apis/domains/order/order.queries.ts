import { queryOptions } from '@tanstack/react-query';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import { getCompletedOrders } from './order.service';

// 주문하면 orderKeys.room을 무효화해 아래 조회를 모두 다시 받는다
// stockId가 없으면 리그 전체 주문 (주문 내역), 있으면 그 종목만 (종목 내 주식)
export const orderKeys = {
  room: (roomId: RoomId) => ['rooms', roomId, 'orders'] as const,
  completed: (roomId: RoomId, stockId?: StockId) =>
    [...orderKeys.room(roomId), 'completed', stockId ?? 'all'] as const,
};

export const orderQueries = {
  completed: (roomId: RoomId, stockId?: StockId) =>
    queryOptions({
      queryKey: orderKeys.completed(roomId, stockId),
      queryFn: () => getCompletedOrders(roomId, stockId),
    }),
};
