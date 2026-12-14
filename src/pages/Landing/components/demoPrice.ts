// 랜딩 데모의 서연제약 시세: 10,000원에서 13,000원으로 30% 오른다 (디자이너 요청 12/14)

export const DEMO_BASE_PRICE = 10_000;
export const DEMO_TARGET_PRICE = 13_000;
/** 오르는 폭. 그래프 높이와 흔들림 크기의 기준 */
export const DEMO_RISE = DEMO_TARGET_PRICE - DEMO_BASE_PRICE;

// 시세판의 다른 종목 가격 (움직이지 않음). 민준전자는 기준가 그대로
export const DEMO_MINJUN_PRICE = 10_000;
export const DEMO_JIHOON_PRICE = 9_800;

// 김서연의 보유 주식 (기획 4.2 초기 자산 배분, 3명 리그 + 유동성 봇)
// 자기 종목 2,500주 + 나머지 2,500주를 친구 둘과 봇에 833주씩 나누고 남은 1주
const MY_STOCK_SHARES = 2_501;
const FRIEND_STOCK_SHARES = 833;
const INITIAL_ASSET = 100_000_000;

/** 서연제약 가격에 따른 김서연의 총자산 */
export const getDemoTotalAsset = (price: number) =>
  INITIAL_ASSET +
  MY_STOCK_SHARES * (price - DEMO_BASE_PRICE) +
  FRIEND_STOCK_SHARES * (DEMO_MINJUN_PRICE - DEMO_BASE_PRICE) +
  FRIEND_STOCK_SHARES * (DEMO_JIHOON_PRICE - DEMO_BASE_PRICE);
export const getDemoProfit = (price: number) => getDemoTotalAsset(price) - INITIAL_ASSET;
export const getDemoProfitRate = (price: number) => (getDemoProfit(price) / INITIAL_ASSET) * 100;

// 가격이 움직일 때 시작·끝은 느리고 가운데는 빠르게
const ease = (t: number) => t * t * (3 - 2 * t);

/** 그래프가 그려지는 시간. 숫자도 이 시간 동안 굴러간다 */
export const DEMO_PRICE_DURATION = 1500;

/** 보여줄 가격. 움직이기 시작하면 바로 목표가로 바꾸고, 숫자가 굴러가며 따라간다 */
export const getDemoPrice = (progress: number) =>
  progress > 0 ? DEMO_TARGET_PRICE : DEMO_BASE_PRICE;

// 오르기 전 그래프: 기준가 근처에서 잔잔히 움직이다 기준가로 끝난다
const HISTORY = Array.from({ length: 16 }, (_, k) =>
  k === 15
    ? DEMO_BASE_PRICE
    : DEMO_BASE_PRICE +
      Math.round((Math.sin(k * 1.3 + 2) * 0.06 + Math.sin(k * 0.5 + 1) * 0.04) * DEMO_RISE),
);
const MOVE_COUNT = 8;
const TOTAL_POINTS = HISTORY.length + MOVE_COUNT;

/** 진행도까지의 그래프 점들. 오르는 중에는 살짝 흔들리며 목표가에 닿는다 */
export const getDemoChartPoints = (progress: number): number[] => {
  const moved = Math.round(progress * MOVE_COUNT);
  const points = [...HISTORY];
  for (let i = 1; i <= moved; i += 1) {
    const wiggle = i < MOVE_COUNT ? Math.sin(i * 2.3) * 0.08 * DEMO_RISE : 0;
    points.push(Math.round(DEMO_BASE_PRICE + DEMO_RISE * ease(i / MOVE_COUNT) + wiggle));
  }
  return points;
};

/** 오르기 전 점 개수 / 다 그려졌을 때의 점 개수 (가로 위치 계산용) */
export const DEMO_CHART_HISTORY_POINTS = HISTORY.length;
export const DEMO_CHART_TOTAL_POINTS = TOTAL_POINTS;
