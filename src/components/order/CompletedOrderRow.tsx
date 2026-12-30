import type { CompletedOrder } from '@/apis/domains/order/order.types';
import { getOrderSummary } from '@/apis/domains/order/order.utils';
import StockAvatar from '@/components/stock/StockAvatar';
import { formatNumber } from '@/utils/format';

// 완료된 주문 카드 (주문 내역 3). 눌러도 아무 일도 일어나지 않는다
function CompletedOrderRow({ order }: { order: CompletedOrder }) {
  return (
    <div className="flex min-h-13.5 items-center gap-2 px-1">
      <StockAvatar name={order.stockName} color={order.stockColor} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.75">
        <p className="truncate text-title4 text-grey-8">{order.stockName}</p>
        <p className="text-body3 text-grey-6">{getOrderSummary(order)}</p>
      </div>
      <span className="shrink-0 text-title2-5 text-grey-8">주당 {formatNumber(order.price)}원</span>
    </div>
  );
}

export default CompletedOrderRow;
