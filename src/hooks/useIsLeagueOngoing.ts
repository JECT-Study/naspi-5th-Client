import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { roomQueries } from '@/apis/domains/room/room.queries';
import type { RoomId } from '@/apis/domains/room/room.types';

// setTimeout은 약 24.8일보다 긴 시간을 받지 못한다 (리그는 7일이라 넘지 않지만 막아 둔다)
const MAX_TIMEOUT_MS = 2_147_483_647;

/**
 * 리그가 지금 진행 중인지 (시작했고 종료 시각 전). 웹소켓 구독 여부를 정한다
 * 진행 중이 아닐 때 시세·호가를 구독하면 서버가 연결 전체를 끊으므로, 종료 시각이 되는 순간 false로 바꾼다
 */
export const useIsLeagueOngoing = (roomId: RoomId): boolean => {
  const { data: room } = useQuery(roomQueries.detail(roomId));
  const endAt = room?.endAt ?? null;
  // 종료 시각이 된 리그의 종료 시각. 조회 때 이미 지났으면 상태가 ENDED로 오고, 보는 중에 지나면 타이머가 채운다
  const [endedAt, setEndedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!endAt) return;
    const remaining = Math.max(0, Date.parse(endAt) - Date.now());
    const timer = setTimeout(() => setEndedAt(endAt), Math.min(remaining, MAX_TIMEOUT_MS));
    return () => clearTimeout(timer);
  }, [endAt]);

  return room?.status === 'ONGOING' && endAt !== null && endedAt !== endAt;
};
