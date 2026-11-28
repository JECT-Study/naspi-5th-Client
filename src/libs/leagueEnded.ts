import { createStore } from 'zustand/vanilla';
import { getApiErrorCode } from './apiError';

// 이미 종료된 리그에 요청했는지 (서버 212: 종료 시각 이후 포함, Swagger 프론트 처리 "안내 후 리그 결과로")
// 서비스 정책 2.3: 종료 시각부터는 리그 결과 페이지만 볼 수 있다
// queryClient가 알려 주고, layouts/Room이 그 리그의 결과 화면으로 보낸다

const LEAGUE_ENDED_CODE = '212';

export const leagueEndedStore = createStore<{ isEnded: boolean }>(() => ({ isEnded: false }));

export const isLeagueEndedError = (error: unknown): boolean =>
  getApiErrorCode(error) === LEAGUE_ENDED_CODE;

export const reportLeagueEnded = () => leagueEndedStore.setState({ isEnded: true });

export const clearLeagueEnded = () => leagueEndedStore.setState({ isEnded: false });
