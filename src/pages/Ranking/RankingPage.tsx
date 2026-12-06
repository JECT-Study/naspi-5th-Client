import { useQuery } from '@tanstack/react-query';
import { leagueQueries } from '@/apis/domains/league/league.queries';
import rankingMascot from '@/assets/images/ranking-mascot.png';
import RankingRow from '@/components/league/RankingRow';
import LoadError from '@/components/status/LoadError';
import ChangeRate from '@/components/stock/ChangeRate';
import ListBox from '@/components/ui/ListBox';
import { useRoomId } from '@/hooks/useRoomId';
import { formatKstDate } from '@/utils/date';

function RankingPage() {
  const roomId = useRoomId();
  const ranking = useQuery(leagueQueries.dailyRanking(roomId));

  if (ranking.isError) {
    return (
      <main className="flex min-h-0 flex-1 flex-col">
        <LoadError onRetry={() => ranking.refetch()} />
      </main>
    );
  }

  if (ranking.isPending) {
    return (
      <main className="flex flex-col gap-4 px-6 pt-11">
        <div className="mx-auto h-20 w-48 animate-pulse rounded-md bg-grey-0" />
        <div className="h-80 animate-pulse rounded-md bg-grey-0" />
      </main>
    );
  }

  if (ranking.data === null) {
    return (
      <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4.5 overflow-y-auto pt-2 pb-8 text-center text-grey-7">
        <img src={rankingMascot} alt="" className="h-40.25 w-37.5 shrink-0 object-contain" />
        <div className="flex flex-col gap-2">
          <p className="text-heading3">지금 나는 리그 몇 위일까요?</p>
          <p className="text-body1-5">
            매일의 자산 순위로 승부의 흐름을 살펴보세요.
            <br />첫 순위는 다음 거래일 오전 9시에 공개돼요.
          </p>
        </div>
      </main>
    );
  }

  const { date, rankings } = ranking.data;
  const me = rankings.find((rank) => rank.isMe);

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-6">
      <section className="flex flex-col items-center gap-1 px-6 pt-5 pb-3 text-center">
        <p className="text-body1-5 text-grey-6">{formatKstDate(new Date(date))} 기준</p>
        {me && (
          <div className="flex items-center justify-center gap-2.5">
            <img src={rankingMascot} alt="" className="size-12.5 shrink-0 object-contain" />
            <div className="flex items-end gap-2.5">
              <span className="text-heading1 text-grey-8">{me.rank}위</span>
              <ChangeRate
                change={me.profitRate}
                changeRate={me.profitRate}
                className="gap-1 py-1 text-body2-5"
              />
            </div>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4 px-6 pt-5 pb-4">
        <h2 className="text-title3 text-grey-8">전일 순위</h2>
        <ListBox>
          {rankings.map((rank) => (
            <RankingRow
              key={rank.playerId}
              rank={rank.rank}
              name={rank.name}
              stockName={rank.stockName}
              totalAsset={rank.totalAsset}
              change={rank.profitRate}
              changeRate={rank.profitRate}
            />
          ))}
        </ListBox>
      </section>
    </main>
  );
}

export default RankingPage;
