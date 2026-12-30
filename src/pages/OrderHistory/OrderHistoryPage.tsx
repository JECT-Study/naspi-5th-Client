import { useQuery } from '@tanstack/react-query';
import { orderQueries } from '@/apis/domains/order/order.queries';
import PageHeader from '@/components/header/PageHeader';
import CompletedOrderSection from '@/components/order/CompletedOrderSection';
import LoadError from '@/components/status/LoadError';
import { useRoomId } from '@/hooks/useRoomId';

// 주문 내역 (Depth 3): [리그 - 내 자산] 맨 아래 '주문 내역'에서 들어온다
// 완료된 주문(매매 구분 필터, 거래 일자별). 주문하면 orderKeys.room 무효화로 다시 받아진다
function OrderHistoryPage() {
  const roomId = useRoomId();
  const completedOrders = useQuery(orderQueries.completed(roomId));

  return (
    <>
      <PageHeader title="주문 내역" fallbackTo={`/leagues/${roomId}/assets`} />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="flex flex-1 flex-col gap-8 px-6 pt-5 pb-4">
          {/* 주문 내역 조회 실패 (5): 화면 전체를 대신한다 */}
          {completedOrders.isError ? (
            <LoadError onRetry={() => completedOrders.refetch()} />
          ) : (
            <CompletedOrderSection title="완료된 주문" orders={completedOrders.data} />
          )}
        </div>
      </main>
    </>
  );
}

export default OrderHistoryPage;
