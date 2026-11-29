// API layer type
// 봉. 과거 봉 REST와 봉 토픽이 아직 없어 화면 모양으로 정의해 두었다 (나오면 서버 모양을 맞춘다)

// 봉 조회
export type BarInterval = '10m' | '1h' | '1d';

export interface Bar {
  /** 구간 시작 시각 (Unix 초, UTC) */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
