import { queryOptions } from '@tanstack/react-query';
import type { RoomId } from '@/apis/domains/room/room.types';
import { getDailyRanking, getLeagueResult } from './league.service';

const CALCULATING_REFETCH_MS = 3_000;

export const leagueKeys = {
  room: (roomId: RoomId) => ['rooms', roomId, 'result'] as const,
  result: (roomId: RoomId) => [...leagueKeys.room(roomId), 'summary'] as const,
  dailyRanking: (roomId: RoomId) => ['rooms', roomId, 'daily-ranking'] as const,
};

export const leagueQueries = {
  // 확정된 결과는 바뀌지 않으므로 다시 받지 않고, 집계 중(null)일 때만 끝날 때까지 다시 받는다
  result: (roomId: RoomId) =>
    queryOptions({
      queryKey: leagueKeys.result(roomId),
      queryFn: () => getLeagueResult(roomId),
      staleTime: ({ state }) => (state.data === null ? 0 : Infinity),
      refetchInterval: ({ state }) =>
        state.status === 'success' && state.data === null ? CALCULATING_REFETCH_MS : false,
    }),
  dailyRanking: (roomId: RoomId) =>
    queryOptions({
      queryKey: leagueKeys.dailyRanking(roomId),
      queryFn: () => getDailyRanking(roomId),
    }),
};
