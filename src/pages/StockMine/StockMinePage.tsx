import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { assetQueries } from '@/apis/domains/asset/asset.queries';
import type { Holding } from '@/apis/domains/asset/asset.types';
import { orderQueries } from '@/apis/domains/order/order.queries';
import type { CompletedOrder, OpenOrder, OrderDetail } from '@/apis/domains/order/order.types';
import { stockQueries } from '@/apis/domains/stock/stock.queries';
import CompletedOrderSection from '@/components/order/CompletedOrderSection';
import OpenOrderRow from '@/components/order/OpenOrderRow';
import OrderCancelModal from '@/components/order/OrderCancelModal';
import OrderDetailSheet from '@/components/order/OrderDetailSheet';
import LoadError from '@/components/status/LoadError';
import { getPriceColorClass } from '@/components/stock/priceColor';
import StockRowSkeleton from '@/components/stock/StockRowSkeleton';
import StockTradeBar from '@/components/stock/StockTradeBar';
import { SummaryRowSkeleton } from '@/components/stock/SummarySkeleton';
import Skeleton from '@/components/ui/Skeleton';
import { useRoomId } from '@/hooks/useRoomId';
import { useStockId } from '@/hooks/useStockId';
import { cn } from '@/utils/cn';
import { formatNumber, formatRate, formatSignedNumber } from '@/utils/format';

type CancelTarget = Pick<OpenOrder | OrderDetail, 'orderId' | 'stockId'>;

const BOX_CLASS = 'rounded-md border border-grey-2 bg-grey-0 px-2 py-3';

function HoldingSummary({ holding }: { holding: Holding }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-body3 text-grey-8">1주 평균</h2>
        <p className="text-heading2 text-grey-8">{formatNumber(holding.averagePrice)}원</p>
      </div>
      <dl className={cn(BOX_CLASS, 'flex flex-col gap-3')}>
        <div className="flex h-5.5 items-center justify-between gap-2">
          <dt className="text-title4-5 text-grey-6">보유 수량</dt>
          <dd className="text-heading4 text-grey-8">{formatNumber(holding.quantity)}주</dd>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <div className="flex h-5.5 w-full items-center justify-between gap-2">
            <dt className="text-title4-5 text-grey-6">총 금액</dt>
            <dd className="text-heading4 text-grey-8">
              {formatNumber(holding.evaluationAmount)}원
            </dd>
          </div>
          <dd className={cn('text-body3', getPriceColorClass(holding.profit))}>
            {formatSignedNumber(holding.profit)}원 ({formatRate(holding.profitRate)})
          </dd>
        </div>
      </dl>
    </section>
  );
}

function HoldingSummarySkeleton() {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <div className="flex h-4 items-center">
          <Skeleton className="h-3 w-12.75" />
        </div>
        <div className="flex h-6.5 items-center">
          <Skeleton className="h-5 w-35.5" />
        </div>
      </div>
      <div className={cn(BOX_CLASS, 'flex flex-col gap-3')}>
        <SummaryRowSkeleton />
        <div className="flex flex-col items-end gap-0.5">
          <SummaryRowSkeleton />
          <div className="flex h-4 items-center">
            <Skeleton className="h-3 w-23.5" />
          </div>
        </div>
      </div>
    </section>
  );
}

// 종목 - 내 주식: 보유 현황 + 이 종목의 대기 중인 주문 + 주문 내역(완료된 주문). 하단 팔기/사기
// 주문 접수·체결·취소 토스트의 '확인하기'가 이 탭으로 온다. 보유 현황은 내 자산 토픽으로 실시간 갱신된다
function StockMinePage() {
  const roomId = useRoomId();
  const stockId = useStockId();
  const stock = useQuery(stockQueries.detail(roomId, stockId));
  const assets = useQuery(assetQueries.mine(roomId));
  const openOrders = useQuery(orderQueries.open(roomId, stockId));
  const completedOrders = useQuery(orderQueries.completed(roomId, stockId));
  const [selectedOrder, setSelectedOrder] = useState<CompletedOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<CancelTarget | null>(null);

  const holding = assets.data?.holdings.find(
    (item) => item.stockId === stockId && item.quantity > 0,
  );
  const queries = [stock, assets, openOrders, completedOrders];
  const isPending = queries.some((query) => query.isPending);
  const isError = queries.some((query) => query.isError);

  const renderContent = () => {
    if (isPending) {
      return (
        <>
          <HoldingSummarySkeleton />
          <section className="flex flex-col gap-2">
            <h2 className="text-title3 text-grey-8">대기 중인 주문</h2>
            <StockRowSkeleton variant="stock" />
          </section>
          <CompletedOrderSection title="주문 내역" orders={undefined} onSelect={setSelectedOrder} />
        </>
      );
    }
    if (isError || !stock.data || !openOrders.data || !completedOrders.data) {
      return (
        <LoadError onRetry={() => queries.forEach((query) => query.isError && query.refetch())} />
      );
    }

    return (
      <>
        {/* 보유 0주면 주문 내역이 없어도 안내를 보인다 (FE_DECISIONS) */}
        {holding ? (
          <HoldingSummary holding={holding} />
        ) : (
          <p className={cn(BOX_CLASS, 'text-center text-title4-5 text-grey-8')}>
            지금은 {stock.data.name} 주식을 보유하고 있지 않아요.
          </p>
        )}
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
          title="주문 내역"
          orders={completedOrders.data}
          onSelect={setSelectedOrder}
        />
      </>
    );
  };

  return (
    <>
      {/* 스크롤은 StockLayout이 한다 */}
      <main className="flex flex-1 flex-col gap-8 px-6 pt-5 pb-4">{renderContent()}</main>
      {/* 불러오는 중에는 숨기고, 조회 실패 때는 보인다 (시안 조회 실패 화면) */}
      {!isPending && (
        <StockTradeBar roomId={roomId} stockId={stockId} canSell={holding !== undefined} />
      )}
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

export default StockMinePage;
