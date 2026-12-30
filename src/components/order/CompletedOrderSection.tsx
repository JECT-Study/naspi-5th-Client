import { Fragment, useState } from 'react';
import type { CompletedOrder } from '@/apis/domains/order/order.types';
import MascotIllustration from '@/components/ui/MascotIllustration';
import StockRowSkeleton from '@/components/stock/StockRowSkeleton';
import Skeleton from '@/components/ui/Skeleton';
import { formatKstDate } from '@/utils/date';
import CompletedOrderRow from './CompletedOrderRow';
import SideFilter, { type SideFilterValue } from './SideFilter';

/** 거래 일자(KST)별로 묶는다. 목록이 최신 먼저라 일자도 최신 먼저 */
const groupByDate = (orders: CompletedOrder[]) => {
  const groups: { date: string; orders: CompletedOrder[] }[] = [];
  for (const order of orders) {
    const date = formatKstDate(new Date(order.executedAt));
    const last = groups.at(-1);
    if (last?.date === date) last.orders.push(order);
    else groups.push({ date, orders: [order] });
  }
  return groups;
};

interface CompletedOrderSectionProps {
  title: string;
  /** undefined면 불러오는 중 (목록 자리만 스켈레톤, 필터는 미리 고를 수 있다) */
  orders: CompletedOrder[] | undefined;
}

function DateSkeleton() {
  return (
    <div className="flex h-5 items-center">
      <Skeleton className="h-4 w-17" />
    </div>
  );
}

// 완료된 주문: 매매 구분 필터 + 거래 일자별 카드. 맞는 주문이 없으면 마스코트 안내
// (주문 내역의 '완료된 주문', 종목 내 주식의 '주문 내역')
function CompletedOrderSection({ title, orders }: CompletedOrderSectionProps) {
  const [side, setSide] = useState<SideFilterValue>('ALL');
  const visibleOrders = orders?.filter((order) => side === 'ALL' || order.side === side);

  return (
    <section className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-title3 text-grey-8">{title}</h2>
        <SideFilter value={side} onChange={setSide} />
      </div>
      {!visibleOrders ? (
        <div className="flex flex-col gap-2">
          <DateSkeleton />
          <StockRowSkeleton variant="completedOrder" count={3} />
          <DateSkeleton />
          <StockRowSkeleton variant="completedOrder" count={4} />
        </div>
      ) : visibleOrders.length > 0 ? (
        <div className="flex flex-col gap-2">
          {groupByDate(visibleOrders).map((group) => (
            <Fragment key={group.date}>
              <p className="text-body1-5 text-grey-6">{group.date}</p>
              {group.orders.map((order) => (
                <CompletedOrderRow key={order.tradeId} order={order} />
              ))}
            </Fragment>
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4.5 px-6 pt-7 pb-19">
          <MascotIllustration />
          <p className="text-body1 text-grey-7">아직 완료된 주문이 없어요.</p>
        </div>
      )}
    </section>
  );
}

export default CompletedOrderSection;
