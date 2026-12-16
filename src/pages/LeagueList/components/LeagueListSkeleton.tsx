import Skeleton from '@/components/ui/Skeleton';
import type { LeagueTab } from './LeagueTabs';
import { LeagueBoard } from './OngoingLeagueList';

function LeagueCardSkeleton({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className="flex flex-col gap-1 rounded-md bg-white px-4.5 pt-4 pb-3 shadow-[inset_0_0_0_1px_var(--color-grey-1)]"
    >
      <div className="flex h-6.5 items-center justify-between gap-1.5">
        <Skeleton className="h-4 w-30" />
        <Skeleton className="h-4 w-14.5" />
      </div>
      <div className="flex h-7.5 items-center justify-between gap-2.5">
        <div className="flex gap-0.5">
          <Skeleton className="h-3 w-7.5" />
          <Skeleton className="h-3 w-7.5" />
        </div>
        <div className="flex gap-0.5">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-3 w-11" />
        </div>
      </div>
    </div>
  ));
}

// 메인의 탭별 스켈레톤. 자리는 OngoingLeagueList·EndedLeagueList와 같다
function LeagueListSkeleton({ tab }: { tab: LeagueTab }) {
  if (tab === 'ended') {
    return (
      <div className="flex flex-col gap-2 px-3 py-4">
        <LeagueCardSkeleton count={3} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-7">
      <LeagueBoard title="나의 리그">
        <LeagueCardSkeleton count={2} />
      </LeagueBoard>
      <LeagueBoard title="나의 대기실">
        <LeagueCardSkeleton count={2} />
      </LeagueBoard>
    </div>
  );
}

export default LeagueListSkeleton;
