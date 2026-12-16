import { useQuery } from '@tanstack/react-query';
import { roomQueries } from '@/apis/domains/room/room.queries';
import type { RoomId } from '@/apis/domains/room/room.types';

/** 메인에서 받아 둔 내 리그 목록의 리그 이름. 상세가 오기 전에 먼저 보여줄 때 쓴다 (목록을 새로 부르지는 않는다) */
export const useCachedLeagueName = (roomId: RoomId): string | undefined => {
  const { data: rooms } = useQuery({ ...roomQueries.mine(), enabled: false });
  if (!rooms) return undefined;
  return [...rooms.ongoing, ...rooms.waiting, ...rooms.ended].find((room) => room.roomId === roomId)
    ?.name;
};
