import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useStore } from 'zustand';
import { roomKeys, roomQueries } from '@/apis/domains/room/room.queries';
import { onSocketReconnect } from '@/apis/socket';
import ErrorPage from '@/components/status/ErrorPage';
import { useIsLeagueOngoing } from '@/hooks/useIsLeagueOngoing';
import { useMyAccountStream } from '@/hooks/useMyAccountStream';
import { forcedNavigationState } from '@/hooks/useOverlay';
import { useRoomId } from '@/hooks/useRoomId';
import { useTickerStream } from '@/hooks/useTickerStream';
import { isLeagueAccessDeniedError } from '@/libs/apiError';
import { clearLeagueEnded, leagueEndedStore } from '@/libs/leagueEnded';

// 리그 안의 모든 화면이 공유하는 틀 (UI 없음)
// 리그가 진행 중인 동안 웹소켓으로 리그 시세·내 자산·내 알림을 구독한다 (docs/REALTIME_FLOW.md)
// 대기실(시작 전)·결과(종료 후)에서는 구독하지 않는다 (서버가 구독을 거절하면 연결 전체가 끊긴다)
// 웹소켓이 끊겼다 다시 연결되면, 끊긴 동안의 변화를 놓쳤으니 이 리그의 조회를 전부 다시 받는다
// 이미 종료된 리그 응답(212)을 받으면 이 리그의 결과 화면으로 보낸다 (작성 중이어도, 열린 오버레이는 닫힌다)
// 들어갈 수 없는 리그는 공통 오류 페이지(공통 7): 리그 id가 숫자가 아님, 참여자가 아님(004), 없는 리그·만료·삭제된 대기실(204),
// 시작 전 리그를 대기실 밖 주소로 열었음 (로그인 후 돌아가기나 공유받은 링크로 들어올 수 있다)
function RoomLayout() {
  const roomId = useRoomId();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isEnded = useStore(leagueEndedStore, (state) => state.isEnded);
  const { data: room, error: roomError } = useQuery(roomQueries.detail(roomId));
  const isOngoing = useIsLeagueOngoing(roomId);
  useTickerStream(roomId, isOngoing);
  useMyAccountStream(roomId, isOngoing);

  useEffect(
    () =>
      onSocketReconnect(() => {
        queryClient.invalidateQueries({ queryKey: roomKeys.room(roomId) });
      }),
    [queryClient, roomId],
  );

  useEffect(() => {
    if (!isEnded) return;
    clearLeagueEnded();
    const resultPath = `/leagues/${roomId}/result`;
    // 종료된 리그는 상세 조회도 212라, 결과 화면에서 다시 받으면 요청이 끝없이 반복된다
    if (pathname === resultPath) return;
    // 리그 목록·상세를 다시 받아 메인의 진행 중/종료 구분도 맞춘다
    queryClient.invalidateQueries({ queryKey: roomKeys.room(roomId) });
    queryClient.invalidateQueries({ queryKey: roomKeys.mine() });
    navigate(resultPath, { replace: true, state: forcedNavigationState });
  }, [isEnded, roomId, pathname, navigate, queryClient]);

  const isInvalidRoomId = !Number.isSafeInteger(roomId) || roomId <= 0;
  const isWaitingOutsideWaitingRoom =
    room?.status === 'WAITING' && pathname !== `/leagues/${roomId}/waiting`;
  if (isInvalidRoomId || isLeagueAccessDeniedError(roomError) || isWaitingOutsideWaitingRoom) {
    return <ErrorPage />;
  }

  return <Outlet />;
}

export default RoomLayout;
