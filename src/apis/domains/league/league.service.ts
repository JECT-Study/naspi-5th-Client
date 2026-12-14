import { apiClient, unwrap } from '@/apis/client';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { MyName } from '@/apis/domains/user/user.types';
import type { ApiResponse } from '@/apis/types';
import { getApiErrorCode } from '@/libs/apiError';
import { toDailyRanking, toLeagueResult } from './league.mapper';
import {
  RESULT_CALCULATING_CODE,
  type DailyRanking,
  type DailyRankingResponse,
  type LeagueResult,
  type LeagueResultResponse,
} from './league.types';
import { UT_DEMO_ENABLED, UT_DEMO_ROOM_ID, getUtDemoLeagueResult } from '@/mocks/utDemoLeague.mock';

/**
 * 리그 결과. 아직 집계 중이면 null
 * 실패 코드: 004 리그에 입장하지 않은 회원, 204 만료·삭제된 대기실, 214 아직 종료 전
 */
export const getLeagueResult = async (roomId: RoomId): Promise<LeagueResult | null> => {
  if (UT_DEMO_ENABLED && roomId === UT_DEMO_ROOM_ID) {
    const myName = await apiClient
      .get<ApiResponse<MyName>>('/api/members/me/name')
      .then(unwrap)
      .then((me) => me.name)
      .catch(() => '나');
    return toLeagueResult(getUtDemoLeagueResult(myName));
  }
  try {
    const response = await apiClient.get<ApiResponse<LeagueResultResponse>>(
      `/api/leagues/${roomId}/result`,
    );
    return toLeagueResult(unwrap(response));
  } catch (error) {
    if (getApiErrorCode(error) === RESULT_CALCULATING_CODE) return null;
    throw error;
  }
};

/** 일일 랭킹 (직전 거래일 기준). 첫 순위 공개 전이면 null. 실패 코드: 004, 204, 212 종료된 리그 */
export const getDailyRanking = (roomId: RoomId): Promise<DailyRanking | null> =>
  apiClient
    .get<ApiResponse<DailyRankingResponse>>(`/api/leagues/${roomId}/daily-ranking`)
    .then(unwrap)
    .then(toDailyRanking);
