import { Fragment } from 'react';
import type { CompletedOrder } from '@/apis/domains/order/order.types';
import { getOrderStatusSummary } from '@/apis/domains/order/order.utils';
import StockAvatar from '@/components/stock/StockAvatar';
import { formatNumber } from '@/utils/format';

interface CompletedOrderRowProps {
  order: CompletedOrder;
  onSelect: (order: CompletedOrder) => void;
}

// 완료된 주문 카드 (주문 내역 4). 누르면 주문 상세 바텀시트
// 시안 '주문 카드': 높이 54, 좌우 4, 사이 8, 모서리 4
// - 종목 프로필 36 / 종목 이름 Title4 Grey/8, 3 띄우고 처리 상태 Body3 Grey/6 ("10주 매도 완료 · 10주 매도 대기")
// - 오른쪽: "주당 (평균) {체결 단가}원" Title2.5 Grey/8. "평균"은 체결 단가가 여러 가지일 때만, 체결이 없으면 숨김
function CompletedOrderRow({ order, onSelect }: CompletedOrderRowProps) {
  return (
    <button
      type="button"
      className="flex min-h-13.5 items-center gap-2 rounded px-1 text-left"
      onClick={() => onSelect(order)}
    >
      <StockAvatar name={order.stockName} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.75">
        <p className="truncate text-title4 text-grey-8">{order.stockName}</p>
        {/* 상태가 여러 개면 한 줄에 다 안 들어가서(시안도 칸이 좁음) 두 줄까지 보여 준다. 그만큼 카드가 높아진다 */}
        {/* 상태 하나("10주 매도 대기")는 끊지 않고 " · " 자리에서만 줄을 바꾼다 */}
        <p className="line-clamp-2 text-body3 text-grey-6">
          {getOrderStatusSummary(order)
            .split(' · ')
            .map((status, index) => (
              <Fragment key={status}>
                {index > 0 && ' · '}
                <span className="whitespace-nowrap">{status}</span>
              </Fragment>
            ))}
        </p>
      </div>
      {order.executionPrice !== null && (
        <span className="shrink-0 text-title2-5 text-grey-8">
          주당 {order.isAveragePrice && '평균 '}
          {formatNumber(order.executionPrice)}원
        </span>
      )}
    </button>
  );
}

export default CompletedOrderRow;
