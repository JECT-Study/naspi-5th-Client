// TODO(UT 12/19~20): 실서버 사용성 테스트에서 보여줄 가짜 종료 리그. UT가 끝나면 이 파일과 쓰는 곳을 지운다
// 내 리그 목록·리그 상세·리그 결과 조회에 이 리그를 끼워 넣는다 (서버에는 없는 리그)

import type {
  DailyAssetResponse,
  FinalPlayerResponse,
  LeagueResultResponse,
} from '@/apis/domains/league/league.types';
import type { LeagueDetailResponse, MyLeagueResponse } from '@/apis/domains/room/room.types';

export const UT_DEMO_ENABLED = true;
export const UT_DEMO_ROOM_ID = 990001;

const NAME = '우리끼리 코스피';
const STARTED_AT = '2026-12-07T10:12:00';
const ENDS_AT = '2026-12-14T09:00:00';
const INITIAL_ASSET = 100_000_000;
const INITIAL_CASH = 52_500_000;
const BASE_PRICE = 10_000;
const DAYS = 7;

// 0번은 로그인한 나. 기획 배분: 자기 종목 2,500주, 다른 종목 250주씩
const PLAYERS = [
  { name: '', stockName: '', finalPrice: 28_700 },
  { name: '박보검', stockName: '보검전자', finalPrice: 15_800 },
  { name: '김태리', stockName: '태리제약', finalPrice: 13_900 },
  { name: '송강', stockName: '송강바이오', finalPrice: 1_200 },
  { name: '한소희', stockName: '소희식품', finalPrice: 11_200 },
  { name: '이도현', stockName: '도현건설', finalPrice: 2_100 },
  { name: '김고은', stockName: '고은엔터', finalPrice: 18_600 },
  { name: '정해인', stockName: '해인모터스', finalPrice: 1_600 },
  { name: '신민아', stockName: '민아화학', finalPrice: 3_800 },
  { name: '공유', stockName: '공유게임즈', finalPrice: 1_000 },
];

// 리그 동안 사고판 결과 (종목 번호 → 최종 수량), 최종 현금. 하위권은 오르는 종목을 일찍 팔고 폭락 종목을 샀다
const TRADES: { quantities: Record<number, number>; cash: number }[] = [
  { quantities: { 0: 2_400 }, cash: 54_710_000 },
  { quantities: {}, cash: 52_500_000 },
  { quantities: { 2: 2_000, 6: 600 }, cash: 54_200_000 },
  {
    quantities: { 0: 0, 1: 0, 2: 0, 4: 0, 5: 1_250, 6: 0, 7: 1_000, 8: 1_000, 9: 1_750 },
    cash: 38_800_000,
  },
  { quantities: {}, cash: 52_500_000 },
  { quantities: { 0: 0, 1: 0, 3: 1_250, 6: 0, 7: 2_000 }, cash: 44_575_000 },
  { quantities: { 0: 450, 6: 2_300 }, cash: 53_940_000 },
  {
    quantities: { 0: 0, 1: 0, 2: 0, 3: 2_000, 4: 0, 5: 1_000, 6: 0, 8: 1_250, 9: 1_250 },
    cash: 34_925_000,
  },
  { quantities: { 0: 0, 1: 0, 2: 0, 3: 1_250, 6: 0, 9: 2_250 }, cash: 48_700_000 },
  {
    quantities: { 0: 0, 1: 0, 2: 0, 3: 1_500, 4: 0, 5: 1_500, 6: 0, 7: 1_000, 8: 1_250 },
    cash: 38_800_000,
  },
];

// 내 종목: 1·2일차 -8%·-15%로 빠지고, 3일차부터 매일 상한가 (기준가 30%에서 100원 미만 절사)
const MY_DAILY_CLOSES = [9_200, 7_800, 10_100, 13_100, 17_000, 22_100, 28_700];
const MY_SOLD_DAY = 6;

const stockId = (index: number) => 9_900_100 + index;
const playerId = (index: number) => 9_900_200 + index;

const quantityOf = (player: number, stock: number) =>
  TRADES[player].quantities[stock] ?? (player === stock ? 2_500 : 250);

/** 거래일 종가: 내 종목은 정한 값, 나머지는 시초가에서 최종가까지 고르게 오르내린다 */
const closeOf = (stock: number, day: number) =>
  stock === 0
    ? MY_DAILY_CLOSES[day - 1]
    : Math.round((BASE_PRICE * (PLAYERS[stock].finalPrice / BASE_PRICE) ** (day / DAYS)) / 100) *
      100;

export const getUtDemoMyLeague = (): MyLeagueResponse => ({
  leagueId: UT_DEMO_ROOM_ID,
  name: NAME,
  status: 'ENDED',
  playerCount: PLAYERS.length,
  participantCount: PLAYERS.length,
  host: false,
  listed: true,
  joinedAt: '2026-12-06T20:31:00',
  createdAt: '2026-12-06T20:05:00',
  waitingRoomExpiresAt: null,
  startedAt: STARTED_AT,
  endsAt: ENDS_AT,
  tradingDay: null,
  rank: 1,
});

export const getUtDemoLeagueDetail = (): LeagueDetailResponse => ({
  leagueId: UT_DEMO_ROOM_ID,
  name: NAME,
  inviteCode: null,
  waitingRoomExpiresAt: null,
  startable: false,
  tradingDay: {
    dayNumber: DAYS,
    totalDays: DAYS,
    dayEndsAt: ENDS_AT,
    startedAt: STARTED_AT,
    endsAt: ENDS_AT,
  },
  players: [],
});

export const getUtDemoLeagueResult = (myName: string): LeagueResultResponse => {
  const names = PLAYERS.map((player, index) => (index === 0 ? myName : player.name));
  const stockNames = PLAYERS.map((player, index) =>
    index === 0 ? `${myName}테크` : player.stockName,
  );

  const players = PLAYERS.map((_, index): Omit<FinalPlayerResponse, 'rank'> => {
    const holdings = PLAYERS.map((stock, stockIndex) => ({
      stockId: stockId(stockIndex),
      stockName: stockNames[stockIndex],
      stockColor: stockIndex + 1,
      quantity: quantityOf(index, stockIndex),
      valuation: quantityOf(index, stockIndex) * stock.finalPrice,
    })).filter((holding) => holding.quantity > 0);
    const totalAsset =
      TRADES[index].cash + holdings.reduce((sum, holding) => sum + holding.valuation, 0);
    const profit = totalAsset - INITIAL_ASSET;
    return {
      playerId: playerId(index),
      name: names[index],
      me: index === 0,
      totalAsset,
      cash: TRADES[index].cash,
      profit,
      returnRate: Math.round((profit / INITIAL_ASSET) * 10_000) / 100,
      stock: { stockId: stockId(index), name: stockNames[index] },
      holdings,
    };
  }).sort((a, b) => b.totalAsset - a.totalAsset);

  // 내 자산 추이: 6일차에 내 종목 100주를 그날 종가에 팔았다
  const myDailyAssets = Array.from({ length: DAYS }, (_, i): DailyAssetResponse => {
    const day = i + 1;
    const hasSold = day >= MY_SOLD_DAY;
    const cash = hasSold ? TRADES[0].cash : INITIAL_CASH;
    const stockValuation = PLAYERS.reduce(
      (sum, _stock, stockIndex) =>
        sum +
        (stockIndex === 0 && !hasSold ? 2_500 : quantityOf(0, stockIndex)) *
          closeOf(stockIndex, day),
      0,
    );
    return { tradingDay: day, cash, stockValuation, totalAsset: cash + stockValuation };
  });

  return {
    leagueId: UT_DEMO_ROOM_ID,
    name: NAME,
    startedAt: STARTED_AT,
    endsAt: ENDS_AT,
    players: players.map((player, index) => ({ ...player, rank: index + 1 })),
    myDailyAssets,
  };
};
