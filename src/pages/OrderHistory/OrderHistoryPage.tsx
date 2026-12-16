import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderQueries } from '@/apis/domains/order/order.queries';
import type { CompletedOrder, OpenOrder, OrderDetail } from '@/apis/domains/order/order.types';
import PageHeader from '@/components/header/PageHeader';
import CompletedOrderSection from '@/components/order/CompletedOrderSection';
import OpenOrderRow from '@/components/order/OpenOrderRow';
import OrderCancelModal from '@/components/order/OrderCancelModal';
import OrderDetailSheet from '@/components/order/OrderDetailSheet';
import LoadError from '@/components/status/LoadError';
import StockRowSkeleton from '@/components/stock/StockRowSkeleton';
import { useRoomId } from '@/hooks/useRoomId';

type CancelTarget = Pick<OpenOrder | OrderDetail, 'orderId' | 'stockId'>;

// 주문 내역 (Depth 3): [리그 - 내 자산] 맨 아래 '주문 내역'에서 들어온다
// 대기 중인 주문(취소) + 완료된 주문(매매 구분 필터, 취소 포함, 접수 일자별). 카드를 누르면 주문 상세 바텀시트
// 주문·취소·체결 알림이 오면 orderKeys.room 무효화로 목록과 상세가 다시 받아진다
function OrderHistoryPage() {
  const roomId = useRoomId();
  const openOrders = useQuery(orderQueries.open(roomId));
  const completedOrders = useQuery(orderQueries.completed(roomId));
  const [selectedOrder, setSelectedOrder] = useState<CompletedOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<CancelTarget | null>(null);

  const renderContent = () => {
    if (openOrders.isPending || completedOrders.isPending) {
      return (
        <>
          <section className="flex flex-col gap-2">
            <h2 className="text-title3 text-grey-8">대기 중인 주문</h2>
            <StockRowSkeleton variant="stock" />
          </section>
          <CompletedOrderSection
            title="완료된 주문"
            orders={undefined}
            onSelect={setSelectedOrder}
          />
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
        <CompletedOrderSection
          title="완료된 주문"
          orders={completedOrders.data}
          onSelect={setSelectedOrder}
        />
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
