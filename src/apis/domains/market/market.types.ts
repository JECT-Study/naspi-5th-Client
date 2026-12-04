// 위: 서버 응답 그대로 (Swagger 과거 캔들 조회, docs/ws/candles.md). 아래: 화면이 쓰는 모양 (market.mapper가 바꾼다)

// ── 서버 응답 (GET /api/leagues/{leagueId}/stocks/{stockId}/candles?interval=) ──

/** 봉 단위: 10분봉, 1시간봉, 1일봉(거래일 1일) */
export type CandleInterval = 'MINUTE_10' | 'HOUR_1' | 'DAY_1';

/** 봉 하나. 체결이 없는 봉은 서버가 직전 봉 종가(거래량 0)로 채워 준다 */
export interface CandleResponse {
  /** 봉 시작 시각 (KST, 오프셋 없음). 1일봉 1일차는 리그 시작 일시, 그 뒤는 09:00 */
  startedAt: string;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volume: number;
}

// ── 웹소켓 봉 토픽 (/topic/leagues/{leagueId}/stocks/{stockId}/candles) ──

/** 봉 단위별 [직전 봉, 현재 봉] (봉이 1개뿐이면 [현재 봉]). 캔들 항목은 과거 캔들 REST와 같은 모양 */
export interface CandleTopicPayload {
  stockName: string;
  series: { interval: CandleInterval; candles: CandleResponse[] }[];
  /** 계산 시각 (KST). 늦게 온 옛 메시지를 버리는 기준 */
  asOf: string;
}

// ── 화면 모양 ──

export type BarInterval = '10m' | '1h' | '1d';

export interface Bar {
  /** 구간 시작 시각 (Unix 초). 차트 라이브러리가 이 값으로 그린다 */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
