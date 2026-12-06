import { useState, type PointerEvent } from 'react';
import type { AssetHistoryPoint } from '@/apis/domains/league/league.types';
import { getPriceColorClass } from '@/components/stock/priceColor';
import { cn } from '@/utils/cn';
import { formatNumber, formatRate, formatSignedNumber } from '@/utils/format';

const INITIAL_ASSET = 100_000_000;
const MIN_RANGE = 2_000_000;
const PLOT_PADDING = 12;

const PARTS = [
  { key: 'cash', label: '현금', color: 'bg-ns-blue' },
  { key: 'stockValue', label: '보유 주식 평가금액', color: 'bg-stock-8' },
] as const;

const SIDES = [
  { clipId: 'asset-history-profit', className: 'text-ns-buy' },
  { clipId: 'asset-history-loss', className: 'text-ns-sell' },
] as const;

const LINE_PROPS = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
} as const;

interface AssetHistoryChartProps {
  history: AssetHistoryPoint[];
}

function AssetHistoryChart({ history }: AssetHistoryChartProps) {
  const [selectedIndex, setSelectedIndex] = useState(history.length - 1);
  const selected = history[selectedIndex];
  if (!selected) return null;

  const hasStart = history[0].tradingDay === 1;
  const startCount = hasStart ? 1 : 0;
  const dailyTotals = history.map((point) => point.totalAsset);
  const totals = hasStart ? [INITIAL_ASSET, ...dailyTotals] : dailyTotals;
  const min = Math.min(INITIAL_ASSET, ...totals);
  const max = Math.max(INITIAL_ASSET, ...totals);
  const center = (min + max) / 2;
  const range = Math.max(max - min, MIN_RANGE);
  const toX = (index: number) => ((index + 0.5) / totals.length) * 100;
  const toY = (value: number) => 50 - ((value - center) / range) * (100 - PLOT_PADDING * 2);

  const baseY = toY(INITIAL_ASSET);
  const line = totals.map((total, index) => `${toX(index)},${toY(total)}`).join(' ');
  const area = `${toX(0)},${baseY} ${line} ${toX(totals.length - 1)},${baseY}`;
  const selectedX = `${toX(selectedIndex + startCount)}%`;
  const profit = selected.totalAsset - INITIAL_ASSET;
  const comparisons = [
    { label: '시작보다', base: INITIAL_ASSET },
    { label: '전날보다', base: history[selectedIndex - 1]?.totalAsset },
  ];

  const selectAt = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) / width) * totals.length) - startCount;
    setSelectedIndex(Math.min(Math.max(index, 0), history.length - 1));
  };

  return (
    <div className="flex flex-col gap-4 px-6 pb-5">
      <div className="flex flex-col gap-1">
        <p className="text-body1-5 text-grey-6">{selected.tradingDay}일차 총자산</p>
        <p className="text-heading1 text-grey-8">{formatNumber(selected.totalAsset)}원</p>
        {comparisons.map(({ label, base }) => {
          if (base === undefined) return <div key={label} className="h-5" />;
          const change = selected.totalAsset - base;
          return (
            <p key={label} className="text-body1-5 text-grey-6">
              {label}{' '}
              <span className={getPriceColorClass(change)}>
                {formatSignedNumber(change)}원 ({formatRate((change / base) * 100)})
              </span>
            </p>
          );
        })}
      </div>

      <div className="touch-pan-y select-none" onPointerDown={selectAt} onPointerMove={selectAt}>
        <div className="relative h-40">
          <div
            className="absolute inset-x-0 border-t border-dashed border-grey-3"
            style={{ top: `${baseY}%` }}
          >
            <span className="absolute bottom-0.5 left-0 text-caption1 text-grey-5">1억</span>
          </div>
          <div className="absolute inset-y-0 border-l border-grey-3" style={{ left: selectedX }} />
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            <clipPath id="asset-history-profit">
              <rect width="100" height={baseY} />
            </clipPath>
            <clipPath id="asset-history-loss">
              <rect y={baseY} width="100" height={100 - baseY} />
            </clipPath>
            {SIDES.map(({ clipId, className }) => (
              <g key={clipId} clipPath={`url(#${clipId})`} className={className}>
                <polygon points={area} fill="currentColor" fillOpacity="0.12" />
                <polyline {...LINE_PROPS} points={line} />
              </g>
            ))}
            {totals
              .slice(1)
              .map(
                (total, index) =>
                  total === INITIAL_ASSET &&
                  totals[index] === INITIAL_ASSET && (
                    <polyline
                      key={index}
                      {...LINE_PROPS}
                      points={`${toX(index)},${baseY} ${toX(index + 1)},${baseY}`}
                      className="text-grey-6"
                    />
                  ),
              )}
          </svg>
          <span
            className={cn(
              'absolute size-3 -translate-1/2 rounded-full bg-current ring-3 ring-white',
              getPriceColorClass(profit),
            )}
            style={{ left: selectedX, top: `${toY(selected.totalAsset)}%` }}
          />
        </div>
        <div className="flex pt-2">
          {hasStart && (
            <span className="flex-1 py-0.5 text-center text-caption1 text-grey-5">시작</span>
          )}
          {history.map((point, index) => (
            <button
              key={point.tradingDay}
              type="button"
              aria-pressed={index === selectedIndex}
              className={cn(
                'flex-1 py-0.5 text-center text-caption1',
                index === selectedIndex ? 'text-grey-8' : 'text-grey-5',
              )}
              onClick={() => setSelectedIndex(index)}
            >
              {point.tradingDay}일차
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <p className="text-body1-5 text-grey-6">{selected.tradingDay}일차 자산 구성</p>
        <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-full">
          {PARTS.map(({ key, color }) => (
            <span
              key={key}
              className={cn('basis-0 transition-[flex-grow]', color)}
              style={{ flexGrow: selected[key] }}
            />
          ))}
        </div>
        <dl className="grid grid-cols-2">
          {PARTS.map(({ key, label, color }) => (
            <div key={key} className="flex flex-col gap-1 last:items-end">
              <dt className="flex items-center gap-1.5 text-body2 text-grey-6">
                <span className={cn('size-2 rounded-full', color)} />
                {label}
              </dt>
              <dd className="text-heading4 text-grey-8">{formatNumber(selected[key])}원</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export default AssetHistoryChart;
