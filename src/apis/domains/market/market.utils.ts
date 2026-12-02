import type { Bar, BarInterval } from './market.types';

export const BAR_INTERVALS: BarInterval[] = ['10m', '1h', '1d'];

/**
 * 실시간으로 받은 [직전 봉, 현재 봉]을 봉 목록에 반영한다.
 * 같은 시각의 봉은 바꾸고, 마지막 봉보다 뒤면 붙인다. 바뀌지 않은 봉은 그대로 둔다
 *
 * 체결이 없는 구간은 서버가 채운다: 과거 봉 REST는 직전 종가 봉으로 채워 주고, 봉 토픽은 1분마다 와서
 * 구간이 넘어가면 직전 종가로 열린 새 봉을 보낸다. 끊긴 동안 놓친 봉은 다시 연결될 때 REST로 다시 받는다
 */
export const applyBarPair = (bars: Bar[], pair: Bar[]): Bar[] =>
  pair.reduce((result, bar) => {
    const last = result[result.length - 1];
    if (!last || bar.time > last.time) return [...result, bar];
    const index = result.findIndex((item) => item.time === bar.time);
    if (index < 0) return result;
    return result.map((item, i) => (i === index ? bar : item));
  }, bars);
