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
import ListBox from '@/components/ui/ListBox';
import { useOpenLeagueEntry } from '@/hooks/useOpenLeagueEntry';
import { useRoomId } from '@/hooks/useRoomId';
import { getApiErrorCode } from '@/libs/apiError';
import { formatKstDate } from '@/utils/date';
import { formatNumber } from '@/utils/format';
import MascotIllustration from '@/components/ui/MascotIllustration';
import AssetHistoryChart from './components/AssetHistoryChart';
import ParticipantAssetsSheet from './components/ParticipantAssetsSheet';

// 리그 결과 (Depth 2 상단바): 내 순위·수익률, 내 자산 추이, 최종 순위
// 참여자를 누르면 그 사람의 최종 자산을 바텀시트로 보여준다 (서비스 정책 2.5: 참여자별 자산 공개)
function LeagueResultPage() {
  const roomId = useRoomId();
  const result = useQuery(leagueQueries.result(roomId));
  const [selected, setSelected] = useState<Ranking | null>(null);
  const openLeagueEntry = useOpenLeagueEntry();

  if (getApiErrorCode(result.error) === RESULT_NOT_ENDED_CODE) {
    return <Navigate to={`/leagues/${roomId}`} replace />;
  }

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
      // 임시 자리 표시 (스켈레톤 시안 작업 중, 나오면 교체): 결과 요약·차트·최종 순위 자리
      return (
        <div className="flex flex-col gap-4 px-6 pt-5">
          <div className="mx-auto h-20 w-48 animate-pulse rounded-md bg-grey-0" />
          <div className="h-60 animate-pulse rounded-md bg-grey-0" />
          <div className="h-60 animate-pulse rounded-md bg-grey-0" />
        </div>
      );
    }
    const { data } = result;
    return (
      <>
        <section className="flex flex-col items-center gap-1 px-6 pt-5 pb-3 text-center">
          <p className="text-body1-5 text-grey-6">{formatKstDate(new Date(data.endedAt))} 종료</p>
          <div className="flex items-center justify-center gap-2.5">
            <MascotIllustration className="h-13.25 w-12.5" />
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
          <ListBox>
            {data.rankings.map((ranking) => (
              <button
                key={ranking.playerId}
                type="button"
                className="flex h-13.5 w-full items-center gap-6 rounded pr-1 pl-2 text-left"
                onClick={() => setSelected(ranking)}
              >
                <span className="min-w-5.75 shrink-0 text-right text-title2-5 text-grey-8">
                  {ranking.rank}위
                </span>
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.75">
                    <p className="truncate text-title4 text-grey-8">{ranking.name}</p>
                    <p className="truncate text-body3 text-grey-6">{ranking.stockName}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-title2-5 text-grey-8">
                      {formatNumber(ranking.totalAsset)}원
                    </span>
                    <ChangeRate
                      change={ranking.profit}
                      changeRate={ranking.profitRate}
                      className="gap-1 text-body2-5"
                    />
                  </div>
                </div>
              </button>
            ))}
          </ListBox>
          {/* 설계서·디자이너 확정: 플로팅이 아닌 스크롤 영역 버튼, 그림자 없음
              조회에 실패하면 보이지 않는다 (설계서·시안 조회 실패 화면) */}
          <Button
            variant="secondary"
            className="w-full border-grey-3 shadow-none"
            onClick={() => openLeagueEntry('leagueCreate')}
          >
            새 리그 만들기
          </Button>
        </section>
      </>
    );
  };

  return (
    <>
      <LeagueHeader leagueName={result.data?.name ?? ''} />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2">{renderContent()}</main>
      {selected && (
        <ParticipantAssetsSheet participant={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}

export default LeagueResultPage;
