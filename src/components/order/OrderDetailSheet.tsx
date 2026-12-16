import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderQueries } from '@/apis/domains/order/order.queries';
import type { CompletedOrder, OrderDetail, OrderType } from '@/apis/domains/order/order.types';
import { ORDER_TYPE_LABEL, SIDE_LABEL } from '@/apis/domains/order/order.utils';
import type { RoomId } from '@/apis/domains/room/room.types';
import BottomSheet from '@/components/overlay/BottomSheet';
import LoadError from '@/components/status/LoadError';
import Skeleton from '@/components/ui/Skeleton';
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

const RECEIPT_BOX_CLASS = 'flex flex-col gap-3 rounded-md border border-grey-2 bg-grey-0 px-2 py-3';

const formatTime = (value: string) => formatKstDateTime(new Date(value));

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-title4-5 text-grey-6">{label}</span>
      <span className="text-heading4 text-grey-8">{value}</span>
    </div>
  );
}

// 체결 카드: "{수량}주 체결/취소/대기 중"과 일시 (대기 중은 일시 없음)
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
      {/* 접수 내역: 시장가는 주문 가격 줄이 없다 */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-title3 text-grey-8">접수 내역</h3>
          <span className="text-body1-5 text-grey-6">{formatTime(detail.orderedAt)}</span>
        </div>
        <div className={RECEIPT_BOX_CLASS}>
          <ReceiptRow label="주문 유형" value={ORDER_TYPE_LABEL[detail.type]} />
          {detail.price !== null && (
            <ReceiptRow label="주문 가격" value={`${formatNumber(detail.price)}원`} />
          )}
          <ReceiptRow label="주문 수량" value={`${formatNumber(detail.quantity)}주`} />
        </div>
      </section>

      {/* 체결 내역: 체결 → 취소 → 대기 순서. 체결 일시와 단가가 같은 체결은 서버가 한 건으로 합쳐 준다 */}
      <section className="flex flex-col gap-4">
        <h3 className="text-title3 text-grey-8">체결 내역</h3>
        <div className="flex flex-col gap-2">
          {fills.map((fill) => (
            <HistoryRow
              key={`${fill.executedAt}-${fill.price}`}
              title={`${formatNumber(fill.quantity)}주 체결`}
              time={formatTime(fill.executedAt)}
              right={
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
              // 취소 사유 문구는 서버가 준 그대로 (주문 내역 6). 없으면 비운다
              right={
                cancellation.reasonMessage && (
                  <span className="shrink-0 text-body3 text-grey-6">
                    {cancellation.reasonMessage}
                  </span>
                )
              }
            />
          )}
          {pendingQuantity > 0 && (
            <HistoryRow
              title={`${formatNumber(pendingQuantity)}주 대기 중`}
              right={
                // 대기 주문 카드의 취소 버튼과 같은 모양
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
        </div>
      </section>
    </>
  );
}

// 접수 내역이 시장가는 2줄, 지정가는 3줄이라 누른 카드의 주문 유형으로 고른다
function OrderDetailSkeleton({ type }: { type: OrderType }) {
  const receiptWidths = type === 'LIMIT' ? ['w-10', 'w-22', 'w-16'] : ['w-10', 'w-16'];
  return (
    <>
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-title3 text-grey-8">접수 내역</h3>
          <Skeleton className="h-3 w-22" />
        </div>
        <div className={RECEIPT_BOX_CLASS}>
          {receiptWidths.map((width) => (
            <div key={width} className="flex h-5.5 items-center justify-between gap-2">
              <Skeleton className="h-4 w-14" />
              <Skeleton className={cn('h-4', width)} />
            </div>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-4">
        <h3 className="text-title3 text-grey-8">체결 내역</h3>
        <div className="flex h-13.5 items-center justify-between gap-2 px-1">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-30" />
            <Skeleton className="h-3 w-12" />
          </div>
          <div className="flex flex-col items-end gap-1">
            <Skeleton className="h-4 w-22" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      </section>
    </>
  );
}

// 주문 상세 바텀시트 (주문 내역 4-1): 제목 "{종목 이름} {매수/매도}", 접수 내역 → 체결 내역
// 남은 수량의 '취소'를 누르면 주문 취소 확인 모달 (1-1). 취소되면 주문 조회를 다시 받아 이 시트도 바뀐다
function OrderDetailSheet({ roomId, order, onCancelOrder, onClose }: OrderDetailSheetProps) {
  const detail = useQuery(orderQueries.detail(roomId, order.orderId));

  const renderBody = () => {
    if (detail.isPending) return <OrderDetailSkeleton type={order.type} />;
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
