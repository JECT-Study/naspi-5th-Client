// 랜딩 데모의 서연제약 시세: 10,000원에서 10,300원으로 오른다 (기획 데모 1번 예시)

export const DEMO_BASE_PRICE = 10_000;
export const DEMO_TARGET_PRICE = 10_300;

// 가격이 움직일 때 시작·끝은 느리고 가운데는 빠르게
const ease = (t: number) => t * t * (3 - 2 * t);

/** 가격 움직임 진행도(0~1)에서 보여줄 가격. 100원 단위로 끊어 숫자가 덜 요동치게 한다 */
export const getDemoPrice = (progress: number) =>
  Math.round((DEMO_BASE_PRICE + (DEMO_TARGET_PRICE - DEMO_BASE_PRICE) * ease(progress)) / 100) *
  100;

// 오르기 전 그래프: 기준가 근처에서 잔잔히 움직이다 기준가로 끝난다
const HISTORY = Array.from({ length: 16 }, (_, k) =>
  k === 15
    ? DEMO_BASE_PRICE
    : DEMO_BASE_PRICE + Math.round(Math.sin(k * 1.3 + 2) * 35 + Math.sin(k * 0.5 + 1) * 25),
);
const MOVE_COUNT = 8;
const TOTAL_POINTS = HISTORY.length + MOVE_COUNT;

/** 진행도까지의 그래프 점들. 오르는 중에는 살짝 흔들리며 목표가에 닿는다 */
export const getDemoChartPoints = (progress: number): number[] => {
  const moved = Math.round(progress * MOVE_COUNT);
  const points = [...HISTORY];
  for (let i = 1; i <= moved; i += 1) {
    const wiggle = i < MOVE_COUNT ? Math.sin(i * 2.3) * 50 : 0;
    points.push(
      Math.round(
        DEMO_BASE_PRICE + (DEMO_TARGET_PRICE - DEMO_BASE_PRICE) * ease(i / MOVE_COUNT) + wiggle,
      ),
    );
  }
  return points;
};

/** 오르기 전 점 개수 / 다 그려졌을 때의 점 개수 (가로 위치 계산용) */
export const DEMO_CHART_HISTORY_POINTS = HISTORY.length;
export const DEMO_CHART_TOTAL_POINTS = TOTAL_POINTS;
