import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderQueries } from '@/apis/domains/order/order.queries';
import type { CompletedOrder, OrderDetail } from '@/apis/domains/order/order.types';
import {
  CANCEL_REASON_LABEL,
  ORDER_TYPE_LABEL,
  SIDE_LABEL,
} from '@/apis/domains/order/order.utils';
import type { RoomId } from '@/apis/domains/room/room.types';
import BottomSheet from '@/components/overlay/BottomSheet';
import LoadError from '@/components/status/LoadError';
import ListBox from '@/components/ui/ListBox';
import { cn } from '@/utils/cn';
import { formatKstDateTime } from '@/utils/date';
import { formatNumber } from '@/utils/format';

interface OrderDetailSheetProps {
  roomId: RoomId;
  /** 누른 카드. 상세를 받기 전에도 제목(종목 이름·매매 구분)을 보여 준다 */
  order: CompletedOrder;
  onCancelOrder: (order: Pick<OrderDetail, 'orderId' | 'stockId'>) => void;
  onClose: () => void;
}

const formatTime = (value: string) => formatKstDateTime(new Date(value));

// 시안 '접수 내역' 한 줄: 이름 Title4.5 Grey/6 (왼쪽) / 값 Heading4 Grey/8 (오른쪽)
function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-title4-5 text-grey-6">{label}</span>
      <span className="text-heading4 text-grey-8">{value}</span>
    </div>
  );
}

// 시안 '체결 카드': 좌우 4, 사이 8, 모서리 4. 체결·취소는 높이 54, 대기 중은 높이 32
// 왼쪽: "{수량}주 체결/취소/대기 중" Title2 Grey/8, 3 띄우고 일시 Body3 Grey/6 (대기 중은 일시 없음)
function HistoryRow({ title, time, right }: { title: string; time?: string; right: ReactNode }) {
  return (
    <div className={cn('flex items-center gap-2 rounded px-1', time ? 'h-13.5' : 'h-8')}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.75">
        <p className="text-title2 text-grey-8">{title}</p>
        {time && <p className="text-body3 text-grey-6">{time}</p>}
      </div>
      {right}
    </div>
  );
}

function OrderDetailContent({
  detail,
  onCancelOrder,
}: {
  detail: OrderDetail;
  onCancelOrder: OrderDetailSheetProps['onCancelOrder'];
}) {
  const { fills, cancellation, pendingQuantity } = detail;
  return (
    <>
      {/* 접수 내역: 제목 Title3 Grey/8 + 오른쪽 접수 일시 Body1.5 Grey/6, 8 띄우고
          Grey/0 바탕 + Grey/2 테두리 상자(모서리 6, 여백 12·8, 줄 사이 12). 시장가는 주문 가격 줄이 없다 */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-title3 text-grey-8">접수 내역</h3>
          <span className="text-body1-5 text-grey-6">{formatTime(detail.orderedAt)}</span>
        </div>
        <div className="flex flex-col gap-3 rounded-md border border-grey-2 bg-grey-0 px-2 py-3">
          <ReceiptRow label="주문 유형" value={ORDER_TYPE_LABEL[detail.type]} />
          {detail.price !== null && (
            <ReceiptRow label="주문 가격" value={`${formatNumber(detail.price)}원`} />
          )}
          <ReceiptRow label="주문 수량" value={`${formatNumber(detail.quantity)}주`} />
        </div>
      </section>

      {/* 체결 내역: 제목 Title3 Grey/8, 8 띄우고 테두리 상자. 체결 → 취소 → 대기 순서
          체결 일시와 단가가 같은 체결은 서버가 한 건으로 합쳐 준다 */}
      <section className="flex flex-col gap-2">
        <h3 className="text-title3 text-grey-8">체결 내역</h3>
        <ListBox>
          {fills.map((fill) => (
            <HistoryRow
              key={`${fill.executedAt}-${fill.price}`}
              title={`${formatNumber(fill.quantity)}주 체결`}
              time={formatTime(fill.executedAt)}
              right={
                // 오른쪽 정렬, 사이 4: "주당 {단가}원" Title2.5 Grey/8 / "총 {금액}원" Body2.5 Grey/6
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-title2-5 text-grey-8">
                    주당 {formatNumber(fill.price)}원
                  </span>
                  <span className="text-body2-5 text-grey-6">총 {formatNumber(fill.amount)}원</span>
                </div>
              }
            />
          ))}
          {cancellation && (
            <HistoryRow
              title={`${formatNumber(cancellation.quantity)}주 취소`}
              time={formatTime(cancellation.canceledAt)}
              right={
                <span className="shrink-0 text-body3 text-grey-6">
                  {CANCEL_REASON_LABEL[cancellation.reason]}
                </span>
              }
            />
          )}
          {pendingQuantity > 0 && (
            <HistoryRow
              title={`${formatNumber(pendingQuantity)}주 대기 중`}
              right={
                // 대기 주문 카드의 취소 버튼과 같은 모양 (47×22, 흰색 + Grey/5 테두리, 모서리 6, Body2 Grey/5)
                <button
                  type="button"
                  className="shrink-0 rounded-md border border-grey-5 bg-white px-2.75 text-body2 text-grey-5"
                  onClick={() => onCancelOrder(detail)}
                >
                  취소
                </button>
              }
            />
          )}
        </ListBox>
      </section>
    </>
  );
}

// 주문 상세 바텀시트 (주문 내역 4-1): 제목 "{종목 이름} {매수/매도}" Heading1 Grey/8, 18 띄우고 접수 내역 → 18 → 체결 내역
// 남은 수량의 '취소'를 누르면 주문 취소 확인 모달 (1-1). 취소되면 주문 조회를 다시 받아 이 시트도 바뀐다
function OrderDetailSheet({ roomId, order, onCancelOrder, onClose }: OrderDetailSheetProps) {
  const detail = useQuery(orderQueries.detail(roomId, order.orderId));

  const renderBody = () => {
    // 임시 자리 표시 (스켈레톤 시안 작업 중, 나오면 교체)
    if (detail.isPending) return <div className="h-80 animate-pulse rounded-md bg-grey-0" />;
    if (detail.isError) {
      return <LoadError size="inline" className="py-6" onRetry={() => detail.refetch()} />;
    }
    return <OrderDetailContent detail={detail.data} onCancelOrder={onCancelOrder} />;
  };

  return (
    <BottomSheet
      title={`${order.stockName} ${SIDE_LABEL[order.side]}`}
      titleClassName="text-heading1"
      onClose={onClose}
    >
      <div className="mt-4.5 flex flex-col gap-4.5">{renderBody()}</div>
    </BottomSheet>
  );
}

export default OrderDetailSheet;
