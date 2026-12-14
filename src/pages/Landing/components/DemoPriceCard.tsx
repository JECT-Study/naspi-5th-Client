import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';
import DemoChangeRate from './DemoChangeRate';
import DemoNumber from './DemoNumber';
import {
  DEMO_BASE_PRICE,
  DEMO_CHART_HISTORY_POINTS,
  DEMO_CHART_TOTAL_POINTS,
  DEMO_RISE,
  getDemoChartPoints,
  getDemoPrice,
} from './demoPrice';

const CHART_WIDTH = 282;
const CHART_HEIGHT = 48;
const BASE_Y = CHART_HEIGHT / 2;

const toX = (index: number) => (index / (DEMO_CHART_TOTAL_POINTS - 1)) * CHART_WIDTH;
// 다 오른 가격이 그래프 위 끝 근처(가운데 기준선에서 21 위)에 오게
const toY = (price: number) => BASE_Y - ((price - DEMO_BASE_PRICE) / DEMO_RISE) * 21;

interface DemoPriceCardProps {
  /** 가격 움직임 진행도 0~1 */
  progress: number;
  /** 바뀔 때마다 가격이 한 번 튄다 */
  dingKey: number;
  className?: string;
}

function DemoPriceCard({ progress, dingKey, className }: DemoPriceCardProps) {
  const points = getDemoChartPoints(progress);
  const price = getDemoPrice(progress);
  const change = price - DEMO_BASE_PRICE;
  const line = points
    .map((value, index) => `${index ? 'L' : 'M'}${toX(index).toFixed(1)} ${toY(value).toFixed(1)}`)
    .join(' ');
  const area = `${line} L${toX(points.length - 1).toFixed(1)} ${CHART_HEIGHT} L0 ${CHART_HEIGHT} Z`;
  // 움직이기 시작하면 오르는 색, 그 전에는 보합 회색
  const isMoving = points.length > DEMO_CHART_HISTORY_POINTS;

  return (
    <div className={cn('w-80 rounded-lg bg-white p-[10.67px] shadow-landing', className)}>
      <div className="relative h-23">
        <div className="absolute top-0 left-[8.3px] w-70.5 pt-1.5">
          <svg
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            className={cn('h-12 w-full overflow-visible', isMoving ? 'text-ns-buy' : 'text-grey-5')}
          >
            <line
              x1="0"
              x2={CHART_WIDTH}
              y1={BASE_Y}
              y2={BASE_Y}
              className="stroke-grey-3"
              strokeWidth="0.91"
              strokeDasharray="2.74 2.74"
            />
            <path d={area} fill="currentColor" fillOpacity="0.12" />
            <path d={line} fill="none" stroke="currentColor" strokeWidth="1.64" />
          </svg>
          <p className="absolute top-[3.3px] left-[7.4px] h-9.5 w-15.25 rounded-md bg-white px-0.75 text-caption1 text-grey-6 shadow-modal">
            기준가
            <br />
            {formatNumber(DEMO_BASE_PRICE)}
          </p>
        </div>
        <div className="absolute inset-x-[8.3px] top-15.75 flex items-end justify-between">
          <span
            key={dingKey}
            className={cn(
              'origin-left text-heading3',
              change > 0 ? 'text-ns-buy' : 'text-grey-8',
              dingKey > 0 && 'animate-landing-ding motion-reduce:animate-none',
            )}
          >
            <DemoNumber value={price} suffix="원" />
          </span>
          <DemoChangeRate
            change={change}
            changeRate={(change / DEMO_BASE_PRICE) * 100}
            className={cn('text-body2', change === 0 && 'text-grey-8')}
          />
        </div>
      </div>
    </div>
  );
}

export default DemoPriceCard;
