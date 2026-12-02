import { withKstOffset } from '@/utils/date';
import type {
  Bar,
  BarInterval,
  CandleInterval,
  CandleResponse,
  CandleTopicPayload,
} from './market.types';

// 서버(캔들) → 화면 모양. 시각은 KST에 시간대를 붙여 Unix 초로 바꾼다 (utils/date withKstOffset)

const CANDLE_INTERVAL: Record<BarInterval, CandleInterval> = {
  '10m': 'MINUTE_10',
  '1h': 'HOUR_1',
  '1d': 'DAY_1',
};

const BAR_INTERVAL: Record<CandleInterval, BarInterval> = {
  MINUTE_10: '10m',
  HOUR_1: '1h',
  DAY_1: '1d',
};

export const toCandleInterval = (interval: BarInterval): CandleInterval =>
  CANDLE_INTERVAL[interval];

export const toBar = (candle: CandleResponse): Bar => ({
  time: Math.floor(Date.parse(withKstOffset(candle.startedAt)) / 1000),
  open: candle.openPrice,
  high: candle.highPrice,
  low: candle.lowPrice,
  close: candle.closePrice,
  volume: candle.volume,
});

/** 봉 토픽 → 간격별 [직전 봉, 현재 봉]. 모르는 봉 단위는 건너뛴다 */
export const toBarSeries = (payload: CandleTopicPayload): Partial<Record<BarInterval, Bar[]>> =>
  Object.fromEntries(
    payload.series
      .filter(({ interval }) => interval in BAR_INTERVAL)
      .map(({ interval, candles }) => [BAR_INTERVAL[interval], candles.map(toBar)]),
  );
