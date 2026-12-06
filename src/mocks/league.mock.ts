import type {
  DailyRankingResponse,
  FinalHoldingResponse,
  FinalPlayerResponse,
  LeagueResultResponse,
} from '@/apis/domains/league/league.types';
import type { RoomId } from '@/apis/domains/room/room.types';
import { leagueMembersMock, stockColorMockOf } from './members.mock';
import { mockRoomServer } from './room.mock';
import { meMock } from './user.mock';

// 리그 결과 mock: 종료된 리그의 참여자 수·내 순위(room mock)에 맞춰 순위표와 자산을 만든다

const INITIAL_ASSET = 100_000_000;
const LEAGUE_DAYS = 7;
// 리그 참여자 mock(members.mock)의 친구들. 참여자가 더 많은 리그는 뒤의 이름으로 채운다
const FRIENDS = [
  ...leagueMembersMock
    .filter((member) => member.userId !== meMock.userId)
    .map((member) => [member.name, member.stockName]),
  ['오세훈', '세훈모터스'],
  ['윤서아', '서아뷰티'],
  ['탈퇴한 사용자', '지우엔터'],
];
const MY_STOCK_NAME =
  leagueMembersMock.find((member) => member.userId === meMock.userId)?.stockName ?? '내 종목';

// 자기 종목 1,000주 + 친구 종목 두 개 (자기 종목과 겹치면 뺀다)
const buildHoldings = (ownStockId: number, ownStockName: string): FinalHoldingResponse[] =>
  [
    { stockId: ownStockId, stockName: ownStockName, quantity: 1_000, price: 10_000 },
    { stockId: 201, stockName: '예림제약', quantity: 200, price: 5_551 },
    { stockId: 202, stockName: '세영바이오', quantity: 170, price: 1_116 },
  ]
    .filter((holding, index) => index === 0 || holding.stockName !== ownStockName)
    .map(({ price, ...holding }) => ({
      ...holding,
      stockColor: stockColorMockOf(holding.stockName),
      valuation: price * holding.quantity,
    }));

const buildPlayers = (count: number, myRank: number): FinalPlayerResponse[] => {
  // 위에서부터 500만 원씩 차이. 마지막 두 명은 같은 금액이라 공동 순위
  const assets = Array.from({ length: count }, (_, i) => 120_000_000 - i * 5_000_000);
  assets[count - 1] = assets[count - 2];

  const friends = [...FRIENDS];
  return assets.map((totalAsset, index) => {
    const isMe = index === myRank - 1;
    const [name, stockName] = isMe
      ? [meMock.name, MY_STOCK_NAME]
      : (friends.shift() ?? ['참여자', '종목']);
    const stockId = 100 + index;
    const holdings = buildHoldings(stockId, stockName);
    const profit = totalAsset - INITIAL_ASSET;
    return {
      playerId: index + 1,
      rank: 1 + assets.filter((asset) => asset > totalAsset).length,
      name,
      me: isMe,
      totalAsset,
      cash: totalAsset - holdings.reduce((sum, holding) => sum + holding.valuation, 0),
      profit,
      returnRate: Math.round((profit / INITIAL_ASSET) * 1000) / 10,
      stock: { stockId, name: stockName },
      holdings,
    };
  });
};

export const mockLeagueServer = {
  // GET /api/leagues/{leagueId}/result
  getResult: (roomId: RoomId): LeagueResultResponse => {
    const { name, startedAt, endsAt, participantCount, myRank } =
      mockRoomServer.getEndedLeague(roomId);
    const players = buildPlayers(participantCount, myRank);
    const myProfit = players[myRank - 1].profit;
    return {
      leagueId: roomId,
      name,
      startedAt,
      endsAt,
      players,
      myDailyAssets: Array.from({ length: LEAGUE_DAYS }, (_, index) => {
        const tradingDay = index + 1;
        const totalAsset =
          INITIAL_ASSET + Math.round(myProfit * [0.4, -0.5, -0.8, 0.3, 0.9, -0.2, 1][index]);
        const stockValuation = Math.round(totalAsset * (0.25 + tradingDay * 0.04));
        return { tradingDay, cash: totalAsset - stockValuation, stockValuation, totalAsset };
      }),
    };
  },
};

const kstYesterday = () =>
  new Date(Date.now() + 9 * 60 * 60 * 1000 - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// GET /api/leagues/{leagueId}/daily-ranking: 2일차부터 공개, 참여자 순서대로 300만 원씩 차이 (마지막 두 명 공동 순위)
export const getMockDailyRanking = (roomId: RoomId): DailyRankingResponse => {
  const { tradingDay, players } = mockRoomServer.getLeagueDetail(roomId);
  if (!tradingDay || tradingDay.dayNumber < 2) {
    return { leagueId: roomId, published: false, tradingDay: null, tradingDate: null, players: [] };
  }
  const assets = players.map((_, index) => 112_000_000 - index * 3_000_000);
  if (assets.length >= 3) assets[assets.length - 1] = assets[assets.length - 2];
  return {
    leagueId: roomId,
    published: true,
    tradingDay: tradingDay.dayNumber - 1,
    tradingDate: kstYesterday(),
    players: players.map((player, index) => ({
      rank: 1 + assets.filter((asset) => asset > assets[index]).length,
      playerId: player.playerId,
      name: player.name ?? '탈퇴한 사용자',
      stockName:
        player.stock?.name ??
        leagueMembersMock.find((member) => member.name === player.name)?.stockName ??
        '종목',
      totalAsset: assets[index],
      returnRate: Math.round((assets[index] - INITIAL_ASSET) / 100_000) / 10,
      me: player.me,
    })),
  };
};
