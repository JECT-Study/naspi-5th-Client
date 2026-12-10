import { Fragment, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderQueries } from '@/apis/domains/order/order.queries';
import type { CompletedOrder, OpenOrder, OrderDetail } from '@/apis/domains/order/order.types';
import PageHeader from '@/components/header/PageHeader';
import OpenOrderRow from '@/components/order/OpenOrderRow';
import OrderCancelModal from '@/components/order/OrderCancelModal';
import LoadError from '@/components/status/LoadError';
import MascotIllustration from '@/components/ui/MascotIllustration';
import { CheckBoxIcon } from '@/components/ui/icons';
import { useRoomId } from '@/hooks/useRoomId';
import { useStoredState } from '@/hooks/useStoredState';
import { formatKstDate } from '@/utils/date';
import CompletedOrderRow from './components/CompletedOrderRow';
import OrderDetailSheet from './components/OrderDetailSheet';
import SideFilter, { type SideFilterValue } from './components/SideFilter';

type CancelTarget = Pick<OpenOrder | OrderDetail, 'orderId' | 'stockId'>;

/** 접수 일자(KST)별로 묶는다. 목록이 최신 먼저라 일자도 최신 먼저 */
const groupByDate = (orders: CompletedOrder[]) => {
  const groups: { date: string; orders: CompletedOrder[] }[] = [];
  for (const order of orders) {
    const date = formatKstDate(new Date(order.orderedAt));
    const last = groups.at(-1);
    if (last?.date === date) last.orders.push(order);
    else groups.push({ date, orders: [order] });
  }
  return groups;
};

const INCLUDE_CANCELED_STORAGE_KEY = 'naspi.orders.includeCanceled';

// 주문 내역 (Depth 3): [리그 - 내 자산] 맨 아래 '주문 내역'에서 들어온다
// 대기 중인 주문(취소) + 완료된 주문(매매 구분 필터, 취소 포함, 접수 일자별). 카드를 누르면 주문 상세 바텀시트
// 주문·취소·체결 알림이 오면 orderKeys.room 무효화로 목록과 상세가 다시 받아진다
function OrderHistoryPage() {
  const roomId = useRoomId();
  const openOrders = useQuery(orderQueries.open(roomId));
  const completedOrders = useQuery(orderQueries.completed(roomId));
  const [side, setSide] = useState<SideFilterValue>('ALL');
  // 설계서는 기본 미선택이지만 켠 채로 시작 (FE_DECISIONS 기획 15)
  const [includeCanceled, setIncludeCanceled] = useStoredState(INCLUDE_CANCELED_STORAGE_KEY, true);
  const [selectedOrder, setSelectedOrder] = useState<CompletedOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<CancelTarget | null>(null);

  const renderContent = () => {
    if (openOrders.isPending || completedOrders.isPending) {
      // 임시 자리 표시 (스켈레톤 시안 작업 중, 나오면 교체)
      return (
        <>
          <div className="h-20 animate-pulse rounded-md bg-grey-0" />
          <div className="h-80 animate-pulse rounded-md bg-grey-0" />
        </>
      );
    }
    // 주문 내역 조회 실패 (6): 화면 전체를 대신한다
    if (openOrders.isError || completedOrders.isError) {
      return (
        <LoadError
          onRetry={() => {
            if (openOrders.isError) openOrders.refetch();
            if (completedOrders.isError) completedOrders.refetch();
          }}
        />
      );
    }

    // 매매 구분 필터 + '취소 포함': 끄면 일부라도 체결된 주문만 (일부 취소는 보인다), 켜면 전량 취소된 주문도
    const visibleOrders = completedOrders.data.filter(
      (order) =>
        (side === 'ALL' || order.side === side) && (includeCanceled || order.filledQuantity > 0),
    );

    return (
      <>
        {/* 대기 중인 주문 (1): 없으면 영역을 숨긴다 */}
        {openOrders.data.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-title3 text-grey-8">대기 중인 주문</h2>
            <div className="flex flex-col gap-2">
              {openOrders.data.map((order) => (
                <OpenOrderRow key={order.orderId} order={order} onCancel={setCancelTarget} />
              ))}
            </div>
          </section>
        )}

        {/* 완료된 주문 (2~4) */}
        <section className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h2 className="text-title3 text-grey-8">완료된 주문</h2>
              <label className="flex items-center gap-1 text-body3 text-grey-6">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={includeCanceled}
                  onChange={(event) => setIncludeCanceled(event.target.checked)}
                />
                <CheckBoxIcon
                  checked={includeCanceled}
                  className="rounded-sm peer-focus-visible:outline-2 peer-focus-visible:outline-ns-blue"
                />
                취소 포함
              </label>
            </div>
            <SideFilter value={side} onChange={setSide} />
          </div>
          {visibleOrders.length > 0 ? (
            <div className="flex flex-col gap-2">
              {groupByDate(visibleOrders).map((group) => (
                <Fragment key={group.date}>
                  <p className="text-body1-5 text-grey-6">{group.date}</p>
                  {group.orders.map((order) => (
                    <CompletedOrderRow
                      key={order.orderId}
                      order={order}
                      onSelect={setSelectedOrder}
                    />
                  ))}
                </Fragment>
              ))}
            </div>
          ) : (
            // 주문 내역 없음 (5): 필터 결과가 없을 때
            <div className="flex flex-1 flex-col items-center justify-center gap-4.5 px-6 pt-7 pb-19">
              <MascotIllustration />
              <p className="text-body1 text-grey-7">아직 완료된 주문이 없어요.</p>
            </div>
          )}
        </section>
      </>
    );
  };

  return (
    <>
      <PageHeader title="주문 내역" fallbackTo={`/leagues/${roomId}/assets`} />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="flex flex-1 flex-col gap-8 px-6 pt-5 pb-4">{renderContent()}</div>
      </main>
      {selectedOrder && (
        <OrderDetailSheet
          roomId={roomId}
          order={selectedOrder}
          onCancelOrder={setCancelTarget}
          onClose={() => setSelectedOrder(null)}
        />
      )}
      {cancelTarget && (
        <OrderCancelModal
          roomId={roomId}
          order={cancelTarget}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </>
  );
}

export default OrderHistoryPage;
