import { apiClient, unwrap } from '@/apis/client';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { ApiResponse } from '@/apis/types';
import { getApiErrorCode } from '@/libs/apiError';
import { toLeagueResult } from './league.mapper';
import {
  RESULT_CALCULATING_CODE,
  type LeagueResult,
  type LeagueResultResponse,
} from './league.types';

/**
 * 리그 결과. 아직 집계 중이면 null
 * 실패 코드: 004 리그에 입장하지 않은 회원, 204 만료·삭제된 대기실, 214 아직 종료 전
 */
export const getLeagueResult = async (roomId: RoomId): Promise<LeagueResult | null> => {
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
