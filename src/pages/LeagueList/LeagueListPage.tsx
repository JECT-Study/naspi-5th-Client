import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import LoadError from '@/components/status/LoadError';
import { useMyRooms } from '@/hooks/useMyRooms';
import { JOIN_ON_ARRIVAL_PARAM, useOpenLeagueEntry } from '@/hooks/useOpenLeagueEntry';
import EndedLeagueList from './components/EndedLeagueList';
import LeagueTabs, { type LeagueTab } from './components/LeagueTabs';
import MainHeader, { type LeagueEntryAction } from './components/MainHeader';
import OngoingLeagueList from './components/OngoingLeagueList';

// 메인: 진행 중인 리그(+대기실) / 종료된 리그
// 탭은 URL(?tab=ended)에 둬서 리그 결과에서 뒤로 가기 하면 종료된 리그 탭으로 돌아온다
function LeagueListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: LeagueTab = searchParams.get('tab') === 'ended' ? 'ended' : 'ongoing';
  const { data: rooms, isPending, isError, refetch } = useMyRooms();

  const handleTabChange = (next: LeagueTab) => {
    setSearchParams(next === 'ended' ? { tab: 'ended' } : {}, { replace: true });
  };

  // 새 리그 만들기, 코드로 참여 모두 동시 진행 리그 수 제한을 받는다
  const openLeagueEntry = useOpenLeagueEntry();
  const handleEntrySelect = (action: LeagueEntryAction) =>
    openLeagueEntry(action === 'create' ? 'leagueCreate' : 'leagueJoin');

  // 랜딩의 '초대 코드가 있어요'로 로그인하고 오면 코드로 참여를 바로 연다
  // 표시(?join)를 먼저 지운 다음 연다. 표시가 남은 주소 위에 오버레이 기록이 쌓이면 뒤로 가기 때 다시 열리기 때문
  // 여는 건 한 박자 늦춘다. 주소가 바뀐 그 순간에 열면, 뒤이어 도는 AppLayout의 기록 맞추기가
  // '오버레이 기록이 아닌 주소인데 오버레이가 열려 있다'고 보고 바로 닫아 버린다
  const wantsJoin = searchParams.has(JOIN_ON_ARRIVAL_PARAM);
  const isJoinPendingRef = useRef(false);
  useEffect(() => {
    if (wantsJoin) {
      isJoinPendingRef.current = true;
      setSearchParams(
        (prev) => {
          prev.delete(JOIN_ON_ARRIVAL_PARAM);
          return prev;
        },
        { replace: true },
      );
      return;
    }
    if (!isJoinPendingRef.current) return;
    const id = window.setTimeout(() => {
      isJoinPendingRef.current = false;
      openLeagueEntry('leagueJoin');
    });
    return () => window.clearTimeout(id);
  }, [wantsJoin, setSearchParams, openLeagueEntry]);

  const renderContent = () => {
    if (isPending) {
      // 카드 자리만 흐리게 (시안 없음, 카드 크기·여백만 맞춤)
      return (
        <div className="flex flex-col gap-2 px-3 pt-4">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-22 animate-pulse rounded-md bg-grey-0" />
          ))}
        </div>
      );
    }
    if (isError) return <LoadError onRetry={() => refetch()} />;
    if (tab === 'ended') return <EndedLeagueList ended={rooms.ended} />;
    return <OngoingLeagueList ongoing={rooms.ongoing} waiting={rooms.waiting} />;
  };

  return (
    <>
      <MainHeader onEntrySelect={handleEntrySelect} />
      <LeagueTabs tab={tab} onChange={handleTabChange} />
      {/* 좌우 여백은 묶음마다 다르게 안쪽에서 준다 */}
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-2">{renderContent()}</main>
    </>
  );
}

export default LeagueListPage;
