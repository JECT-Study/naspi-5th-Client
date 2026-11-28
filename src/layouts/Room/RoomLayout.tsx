import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useStore } from 'zustand';
import { roomKeys } from '@/apis/domains/room/room.queries';
import { useMyNotificationStream } from '@/hooks/useMyNotificationStream';
import { forcedNavigationState } from '@/hooks/useOverlay';
import { useRoomId } from '@/hooks/useRoomId';
import { useTickerStream } from '@/hooks/useTickerStream';
import { clearLeagueEnded, leagueEndedStore } from '@/libs/leagueEnded';

// 리그 안의 모든 화면이 공유하는 틀 (UI 없음)
// 리그에 있는 동안 리그 시세와 내 알림을 구독한다 (실시간 문서 v2: 리그 입장 → 1번 + 3번 구독)
// 이미 종료된 리그 응답(212)을 받으면 이 리그의 결과 화면으로 보낸다 (작성 중이어도, 열린 오버레이는 닫힌다)
// TODO: leagueId가 바뀌면 리그 단위 스토어 초기화
// TODO: 리그 API 연동 때 참여자 가드: 참여자가 아니거나(004) 없는 리그(204)면 공통 오류 페이지(공통 7)
//       로그인 후 돌아가기(libs/loginReturnPath)나 공유받은 링크로 남의 리그 주소에 들어올 수 있다
function RoomLayout() {
  const roomId = useRoomId();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isEnded = useStore(leagueEndedStore, (state) => state.isEnded);
  useTickerStream(roomId);
  useMyNotificationStream(roomId);

  useEffect(() => {
    if (!isEnded) return;
    clearLeagueEnded();
    // 리그 목록·상세를 다시 받아 메인의 진행 중/종료 구분도 맞춘다
    queryClient.invalidateQueries({ queryKey: roomKeys.room(roomId) });
    queryClient.invalidateQueries({ queryKey: roomKeys.mine() });
    const resultPath = `/leagues/${roomId}/result`;
    if (pathname !== resultPath) {
      navigate(resultPath, { replace: true, state: forcedNavigationState });
    }
  }, [isEnded, roomId, pathname, navigate, queryClient]);

  return <Outlet />;
}

export default RoomLayout;
