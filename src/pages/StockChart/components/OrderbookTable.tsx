import { useState } from 'react';
import type { Orderbook, OrderbookLevel } from '@/apis/domains/stock/stock.types';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';
import Skeleton from '@/components/ui/Skeleton';
import ToggleSwitch from './ToggleSwitch';

interface OrderbookTableProps {
  /** undefined면 불러오는 중 */
  orderbook: Orderbook | undefined;
}

// 기본은 최우선 호가 1줄씩, '자세히 보기' 스위치를 켜면 5단계까지
const COLLAPSED_LEVELS = 1;
const EXPANDED_LEVELS = 5;

// 시안 호가 줄의 칸 폭 비율 (매도 잔량 112 · 가격 96 · 매수 잔량 112)
const LEVEL_GRID = 'grid h-6 grid-cols-[112fr_96fr_112fr]';

interface LevelRowProps {
  level: OrderbookLevel;
  side: 'ask' | 'bid';
  /** 보이는 호가 중 가장 큰 잔량. 잔량 막대 길이의 기준 */
  maxQuantity: number;
}

// 잔량 막대는 가격 쪽에서 바깥으로 자란다
function LevelRow({ level, side, maxQuantity }: LevelRowProps) {
  const isAsk = side === 'ask';
  const ratio = maxQuantity > 0 ? level.quantity / maxQuantity : 0;
  const quantityCell = (
    <div
      className={cn(
        'relative flex items-center px-1',
        isAsk ? 'justify-start bg-sub-sell-2' : 'justify-end bg-sub-buy-2',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-0',
          isAsk ? 'right-0 rounded-l-md bg-ns-sell/15' : 'left-0 rounded-r-md bg-ns-buy/15',
        )}
        style={{ width: `${ratio * 100}%` }}
      />
      <span className="relative text-body2-5 text-grey-6">{formatNumber(level.quantity)}</span>
    </div>
  );

  return (
    <div className={LEVEL_GRID}>
      {isAsk ? quantityCell : <span />}
      <span
        className={cn(
          'flex items-center justify-center text-body2',
          isAsk ? 'text-ns-sell' : 'text-ns-buy',
        )}
      >
        {formatNumber(level.price)}
      </span>
      {isAsk ? <span /> : quantityCell}
    </div>
  );
}

function LevelRowSkeleton({ side }: { side: 'ask' | 'bid' }) {
  const quantityBar = <Skeleton className="h-3 w-26" />;
  return (
    <div className={cn(LEVEL_GRID, 'items-center justify-items-center')}>
      {side === 'ask' ? quantityBar : <span />}
      <Skeleton className="h-5 w-15" />
      {side === 'bid' && quantityBar}
    </div>
  );
}

function EmptyRow({ children }: { children: string }) {
  return <p className="flex h-6 items-center justify-center text-body2 text-grey-6">{children}</p>;
}

// 호가: 위쪽 매도, 아래쪽 매수 (둘 다 높은 가격이 위). 양쪽 다 비었으면 열 제목 없이 안내 두 줄 (시안 '주문 없음')
function OrderbookTable({ orderbook }: OrderbookTableProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const levels = isExpanded ? EXPANDED_LEVELS : COLLAPSED_LEVELS;
  const asks = orderbook?.asks.slice(0, levels).reverse() ?? [];
  const bids = orderbook?.bids.slice(0, levels) ?? [];
  // 잔량 막대 길이: 지금 보이는 호가(기본 1줄씩, 자세히 보기 5줄씩) 중 잔량이 가장 많은 줄을 꽉 찬 막대로,
  // 나머지 줄은 그 대비 길이. 매도·매수를 한 기준으로 비교한다
  // (설계서·시안 모두 기준이 없어 이렇게 정함. 기획 공유 없이 이대로 가기로 함)
  const maxQuantity = Math.max(0, ...asks.map((l) => l.quantity), ...bids.map((l) => l.quantity));
  const isEmpty = orderbook !== undefined && asks.length === 0 && bids.length === 0;

  return (
    <section className="flex flex-col gap-2 bg-white px-5 py-4">
      <div className="flex h-6.25 items-center justify-between gap-0.5">
        <h2 className="text-title1 text-grey-8">호가</h2>
        <ToggleSwitch label="자세히 보기" checked={isExpanded} onChange={setIsExpanded} />
      </div>
      {isEmpty ? (
        <>
          <EmptyRow>매도 대기 주문이 없어요.</EmptyRow>
          <EmptyRow>매수 대기 주문이 없어요.</EmptyRow>
        </>
      ) : (
        <>
          <div className="grid h-6 grid-cols-3 items-end text-center text-body2">
            <span className="text-ns-sell">매도 수량(주)</span>
            <span className="text-grey-6">가격(원)</span>
            <span className="text-ns-buy">매수 수량(주)</span>
          </div>
          <div className="flex flex-col gap-px">
            {!orderbook &&
              (['ask', 'bid'] as const).map((side) =>
                Array.from({ length: levels }, (_, index) => (
                  <LevelRowSkeleton key={`${side}-${index}`} side={side} />
                )),
              )}
            {orderbook && (
              <>
                {asks.length > 0 ? (
                  asks.map((level) => (
                    <LevelRow
                      key={level.price}
                      level={level}
                      side="ask"
                      maxQuantity={maxQuantity}
                    />
                  ))
                ) : (
                  <EmptyRow>매도 대기 주문이 없어요.</EmptyRow>
                )}
                {bids.length > 0 ? (
                  bids.map((level) => (
                    <LevelRow
                      key={level.price}
                      level={level}
                      side="bid"
                      maxQuantity={maxQuantity}
                    />
                  ))
                ) : (
                  <EmptyRow>매수 대기 주문이 없어요.</EmptyRow>
                )}
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default OrderbookTable;
