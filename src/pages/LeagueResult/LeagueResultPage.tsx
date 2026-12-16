import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router';
import { leagueQueries } from '@/apis/domains/league/league.queries';
import { RESULT_NOT_ENDED_CODE, type Ranking } from '@/apis/domains/league/league.types';
import Button from '@/components/ui/Button';
import ChangeRate from '@/components/stock/ChangeRate';
import LeagueHeader from '@/components/header/LeagueHeader';
import LoadError from '@/components/status/LoadError';
import { SpinnerIcon } from '@/components/ui/icons';
import RankingRow from '@/components/league/RankingRow';
import { MyRankSkeleton, RankingRowsSkeleton } from '@/components/league/RankingSkeleton';
import Skeleton from '@/components/ui/Skeleton';
import { useCachedLeagueName } from '@/hooks/useCachedLeagueName';
import { useOpenLeagueEntry } from '@/hooks/useOpenLeagueEntry';
import { useRoomId } from '@/hooks/useRoomId';
import { getApiErrorCode } from '@/libs/apiError';
import { formatKstDate } from '@/utils/date';
import MascotIllustration from '@/components/ui/MascotIllustration';
import AssetHistoryChart from './components/AssetHistoryChart';
import ParticipantAssetsSheet from './components/ParticipantAssetsSheet';

// 리그 결과 (Depth 2 상단바): 내 순위·수익률, 내 자산 추이, 최종 순위
// 참여자를 누르면 그 사람의 최종 자산을 바텀시트로 보여준다 (서비스 정책 2.5: 참여자별 자산 공개)
function LeagueResultPage() {
  const roomId = useRoomId();
  const result = useQuery(leagueQueries.result(roomId));
  const cachedName = useCachedLeagueName(roomId);
  const [selected, setSelected] = useState<Ranking | null>(null);
  const openLeagueEntry = useOpenLeagueEntry();

  if (getApiErrorCode(result.error) === RESULT_NOT_ENDED_CODE) {
    return <Navigate to={`/leagues/${roomId}`} replace />;
  }

  // 설계서·디자이너 확정: 플로팅이 아닌 스크롤 영역 버튼, 그림자 없음
  // 조회에 실패하면 보이지 않는다 (설계서·시안 조회 실패 화면)
  const createLeagueButton = (
    <Button
      variant="secondary"
      className="w-full border-grey-3 shadow-none"
      onClick={() => openLeagueEntry('leagueCreate')}
    >
      새 리그 만들기
    </Button>
  );

  const renderContent = () => {
    if (result.isError) return <LoadError onRetry={() => result.refetch()} />;
    if (result.data === null) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 pb-8 text-center">
          <SpinnerIcon className="size-12 text-grey-4" />
          <p className="text-title2 text-grey-8">
            리그가 종료되어,
            <br />
            최종 순위를 계산하고 있어요...
          </p>
        </div>
      );
    }
    if (!result.data) {
      return (
        <>
          <MyRankSkeleton />
          <section>
            <h2 className="px-6 pt-5 pb-4 text-title3 text-grey-8">내 자산 추이</h2>
            <Skeleton className="h-60 rounded-none" />
          </section>
          <section className="flex flex-col gap-4 px-6 pt-5 pb-4">
            <h2 className="text-title3 text-grey-8">최종 순위</h2>
            <RankingRowsSkeleton />
            {createLeagueButton}
          </section>
        </>
      );
    }
    const { data } = result;
    return (
      <>
        <section className="flex flex-col items-center gap-1 px-6 pt-5 pb-3 text-center">
          <p className="text-body1-5 text-grey-6">{formatKstDate(new Date(data.endedAt))} 종료</p>
          <div className="flex items-center justify-center gap-2.5">
            <MascotIllustration className="size-12" />
            <div className="flex items-end gap-2.5">
              <span className="text-heading1 text-grey-8">{data.me.rank}위</span>
              <ChangeRate
                change={data.me.profit}
                changeRate={data.me.profitRate}
                className="gap-1 py-1 text-body2-5"
              />
            </div>
          </div>
        </section>

        <section>
          <h2 className="px-6 pt-5 pb-4 text-title3 text-grey-8">내 자산 추이</h2>
          <AssetHistoryChart history={data.myAssetHistory} />
        </section>

        <section className="flex flex-col gap-4 px-6 pt-5 pb-4">
          <h2 className="text-title3 text-grey-8">최종 순위</h2>
          <div className="flex flex-col gap-2">
            {data.rankings.map((ranking) => (
              <RankingRow
                key={ranking.playerId}
                rank={ranking.rank}
                name={ranking.name}
                stockName={ranking.stockName}
                totalAsset={ranking.totalAsset}
                change={ranking.profit}
                changeRate={ranking.profitRate}
                onClick={() => setSelected(ranking)}
              />
            ))}
          </div>
          {createLeagueButton}
        </section>
      </>
    );
  };

  return (
    <>
      <LeagueHeader
        leagueName={result.data?.name ?? cachedName ?? (result.isPending ? undefined : '')}
      />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2">{renderContent()}</main>
      {selected && (
        <ParticipantAssetsSheet participant={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}

export default LeagueResultPage;
