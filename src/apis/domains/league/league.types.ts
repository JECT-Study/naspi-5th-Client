// 위: 서버 응답 그대로 (Swagger 리그 결과). 아래: 화면이 쓰는 모양 (league.mapper가 바꾼다)

import type { Holding } from '@/apis/domains/asset/asset.types';
import type { PlayerId, RoomId } from '@/apis/domains/room/room.types';
import type { StockColor, StockId } from '@/apis/domains/stock/stock.types';

/** 종료 시각은 지났지만 결과 집계 중 */
export const RESULT_CALCULATING_CODE = '215';
/** 아직 종료 시각 전 */
export const RESULT_NOT_ENDED_CODE = '214';

// ── 서버 응답 (GET /api/leagues/{leagueId}/result) ──

export interface FinalHoldingResponse {
  stockId: StockId;
  stockName: string;
  stockColor: StockColor;
  quantity: number;
  /** 수량 × 종료 평가 가격 */
  valuation: number;
}

export interface FinalPlayerResponse {
  playerId: PlayerId;
  /** 총자산이 같으면 공동 순위 */
  rank: number;
  /** 종료 후 탈퇴했으면 "탈퇴한 사용자" */
  name: string;
  me: boolean;
  totalAsset: number;
  cash: number;
  /** 최종 총자산 - 1억 원 */
  profit: number;
  /** 수익률 (%) */
  returnRate: number;
  /** 이 참여자가 상장한 종목 */
  stock: { stockId: StockId; name: string };
  /** 보유 수량이 있는 종목 (종목 ID 순 = 상장 순) */
  holdings: FinalHoldingResponse[];
}

export interface DailyAssetResponse {
  /** 거래일 (1~7) */
  tradingDay: number;
  cash: number;
  stockValuation: number;
  totalAsset: number;
}

export interface LeagueResultResponse {
  leagueId: RoomId;
  name: string;
  startedAt: string;
  endsAt: string;
  /** 순위 순. 공동 순위는 상장이 이른 참여자 먼저 */
  players: FinalPlayerResponse[];
  /** 내 거래일별 자산 (거래일 순) */
  myDailyAssets: DailyAssetResponse[];
}

/** GET /api/leagues/{leagueId}/daily-ranking 의 참여자 */
export interface DailyRankingPlayerResponse {
  rank: number;
  playerId: PlayerId;
  name: string;
  stockName: string;
  totalAsset: number;
  /** 수익률 (%) */
  returnRate: number;
  me: boolean;
}

export interface DailyRankingResponse {
  leagueId: RoomId;
  /** 첫 순위 공개 전이면 false (tradingDay·tradingDate null, players 빈 목록) */
  published: boolean;
  /** 기준 거래일 (직전 거래일) */
  tradingDay: number | null;
  /** 기준 거래일자 (yyyy-MM-dd, KST) */
  tradingDate: string | null;
  /** 순위 순 */
  players: DailyRankingPlayerResponse[];
}

// ── 화면 모양 ──

/** isMine은 로그인한 내가 아니라 바텀시트 주인(그 참여자)이 상장한 종목인지 */
export type FinalHolding = Pick<
  Holding,
  'stockId' | 'stockName' | 'stockColor' | 'isMine' | 'quantity' | 'evaluationAmount'
>;

export interface Ranking {
  playerId: PlayerId;
  rank: number;
  name: string;
  /** 상장했던 종목 이름 */
  stockName: string;
  totalAsset: number;
  profit: number;
  profitRate: number;
  cash: number;
  stockValue: number;
  holdings: FinalHolding[];
}

export interface AssetHistoryPoint {
  tradingDay: number;
  cash: number;
  stockValue: number;
  totalAsset: number;
}

export interface LeagueResult {
  name: string;
  endedAt: string;
  me: Pick<Ranking, 'rank' | 'profit' | 'profitRate'>;
  myAssetHistory: AssetHistoryPoint[];
  rankings: Ranking[];
}

export interface DailyRank {
  playerId: PlayerId;
  rank: number;
  name: string;
  stockName: string;
  totalAsset: number;
  profitRate: number;
  isMe: boolean;
}

/** 첫 순위 공개 전이면 null */
export interface DailyRanking {
  /** 기준 거래일자 (KST 자정) */
  date: string;
  rankings: DailyRank[];
}
