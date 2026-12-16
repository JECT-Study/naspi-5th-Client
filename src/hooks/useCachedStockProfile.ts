import { useQuery } from '@tanstack/react-query';
import { roomQueries } from '@/apis/domains/room/room.queries';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { Stock, StockId } from '@/apis/domains/stock/stock.types';

export type StockProfile = Pick<Stock, 'stockId' | 'name' | 'description' | 'ownerName' | 'isMine'>;

/**
 * 리그 상세(참여자 목록)에 들어 있는 종목 정보. 종목 상세가 오기 전에 먼저 보여줄 때 쓴다
 * 리그 상세는 layouts/Room이 이미 받으므로 여기서 새로 부르지 않는다. 시세는 들어 있지 않다
 */
export const useCachedStockProfile = (
  roomId: RoomId,
  stockId: StockId,
): StockProfile | undefined => {
  const { data: league } = useQuery({ ...roomQueries.waiting(roomId), enabled: false });
  const member = league?.members.find((item) => item.stock?.stockId === stockId);
  if (!member?.stock) return undefined;
  const { name, description } = member.stock;
  return { stockId, name, description, ownerName: member.name, isMine: member.isMe };
};
