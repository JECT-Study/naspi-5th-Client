import { withKstOffset } from '@/utils/date';
import type {
  DailyRanking,
  DailyRankingResponse,
  FinalPlayerResponse,
  LeagueResult,
  LeagueResultResponse,
  Ranking,
} from './league.types';

const toRanking = (player: FinalPlayerResponse): Ranking => ({
  playerId: player.playerId,
  rank: player.rank,
  name: player.name,
  stockName: player.stock.name,
  totalAsset: player.totalAsset,
  profit: player.profit,
  profitRate: player.returnRate,
  cash: player.cash,
  stockValue: player.totalAsset - player.cash,
  holdings: player.holdings.map((holding) => ({
    stockId: holding.stockId,
    stockName: holding.stockName,
    stockColor: holding.stockColor,
    isMine: holding.stockId === player.stock.stockId,
    quantity: holding.quantity,
    evaluationAmount: holding.valuation,
  })),
});

export const toLeagueResult = (result: LeagueResultResponse): LeagueResult => {
  // 조회한 회원은 목록에 정확히 1명 있다 (Swagger)
  const me = toRanking(result.players.find((player) => player.me) ?? result.players[0]);
  return {
    name: result.name,
    endedAt: withKstOffset(result.endsAt),
    me,
    myAssetHistory: result.myDailyAssets.map((day) => ({
      tradingDay: day.tradingDay,
      cash: day.cash,
      stockValue: day.stockValuation,
      totalAsset: day.totalAsset,
    })),
    rankings: result.players.map(toRanking),
  };
};

export const toDailyRanking = (ranking: DailyRankingResponse): DailyRanking | null =>
  ranking.published && ranking.tradingDate
    ? {
        date: withKstOffset(`${ranking.tradingDate}T00:00:00`),
        rankings: ranking.players.map((player) => ({
          playerId: player.playerId,
          rank: player.rank,
          name: player.name,
          stockName: player.stockName,
          totalAsset: player.totalAsset,
          profitRate: player.returnRate,
          isMe: player.me,
        })),
      }
    : null;
