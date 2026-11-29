import type { Bar, BarInterval } from './market.types';

export const BAR_INTERVALS: BarInterval[] = ['10m', '1h', '1d'];

/**
 * 실시간으로 받은 [직전 봉, 현재 봉]을 봉 목록에 반영한다.
 * 같은 시각의 봉은 바꾸고, 마지막 봉보다 뒤면 붙인다. 바뀌지 않은 봉은 그대로 둔다
 *
 * TODO(과거 봉 API·봉 토픽 연동 때): 백엔드는 체결이 없는 구간을 직전 종가 봉으로 채워 준다고 했다 (WS-05).
 * 실데이터에 빈 구간이 남으면, 그대로 그릴 때 시간이 건너뛰므로 "직전 종가·거래량 0" 봉으로 채운다
 * - fillBarGaps(bars, interval, now): 처음 받은 봉 목록, 이 함수의 결과, 구간이 바뀌는 타이머 세 곳에서 거친다
 * - 1일봉은 리그 일차 단위(1일차 = 리그 시작 시각, 2일차부터 09:00 KST)라 경계를 따로 계산한다
 */
export const applyBarPair = (bars: Bar[], pair: Bar[]): Bar[] =>
  pair.reduce((result, bar) => {
    const last = result[result.length - 1];
    if (!last || bar.time > last.time) return [...result, bar];
    const index = result.findIndex((item) => item.time === bar.time);
    if (index < 0) return result;
    return result.map((item, i) => (i === index ? bar : item));
  }, bars);
