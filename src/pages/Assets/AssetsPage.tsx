import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { assetQueries } from '@/apis/domains/asset/asset.queries';
import { orderQueries } from '@/apis/domains/order/order.queries';
import type { OpenOrder } from '@/apis/domains/order/order.types';
import { splitMyStock } from '@/apis/domains/stock/stock.utils';
import { userQueries } from '@/apis/domains/user/user.queries';
import HoldingRow from '@/components/stock/HoldingRow';
import { CaretDownIcon, CaretUpIcon, ChevronRightIcon } from '@/components/ui/icons';
import LoadError from '@/components/status/LoadError';
import { useRoomId } from '@/hooks/useRoomId';
import { cn } from '@/utils/cn';
import AssetSummary from '@/components/stock/AssetSummary';
import StockRowSkeleton from '@/components/stock/StockRowSkeleton';
import { PriceSummarySkeleton, SummaryRowSkeleton } from '@/components/stock/SummarySkeleton';
import OpenOrderRow from '@/components/order/OpenOrderRow';
import OrderCancelModal from '@/components/order/OrderCancelModal';

// 내 자산: 총자산·손익, 대기 중인 주문(취소), 보유 주식(내 종목 먼저, 나머지는 상장 순), 주문 내역 링크
// 체결 알림·내 자산 토픽은 RoomLayout(useMyAccountStream)이 받아 이 화면 값을 고친다
function AssetsPage() {
  const roomId = useRoomId();
  const assets = useQuery(assetQueries.mine(roomId));
  const openOrders = useQuery(orderQueries.open(roomId));
  // 자산 응답에 이름이 없어 내 이름(로그인 확인 때 받아 둔 값)을 쓴다
  const { data: me } = useQuery(userQueries.me());
  const [cancelTarget, setCancelTarget] = useState<OpenOrder | null>(null);
  const [isOpenOrdersExpanded, setIsOpenOrdersExpanded] = useState(false);

  const orderHistoryLink = (
    <Link
      to={`/leagues/${roomId}/orders`}
      className="flex items-center justify-between text-title3 text-grey-8"
    >
      주문 내역
      <ChevronRightIcon />
    </Link>
  );

  // 대기 주문을 불러오는 동안에는 접힌 모양의 제목만 둔다
  const openOrdersPlaceholder = (
    <h2 className="flex items-center justify-between text-title3 text-grey-8">
      대기 중인 주문
      <span className="px-1">
        <CaretDownIcon />
      </span>
    </h2>
  );

  const renderContent = () => {
    if (assets.isPending) {
      return (
        <>
          <section className="flex flex-col gap-2">
            <PriceSummarySkeleton />
            <div className="flex flex-col gap-3 rounded-md border border-grey-2 bg-grey-0 px-2 py-3">
              <SummaryRowSkeleton />
              <SummaryRowSkeleton />
            </div>
          </section>
          {openOrdersPlaceholder}
          <section className="flex flex-col gap-4">
            <h2 className="text-title3 text-grey-8">보유 주식</h2>
            <div className="flex flex-col gap-2">
              <StockRowSkeleton variant="holding" count={4} />
            </div>
          </section>
          {orderHistoryLink}
        </>
      );
    }
    // 조회 실패 (내 자산 4): 시안 '내 자산(조회실패)'대로 남은 영역 가운데에 마스코트·문구·다시 시도만
    // (설계서 문구에는 "{이름}님의 자산"이 있으나 시안을 따르기로 함)
    if (assets.isError) return <LoadError onRetry={() => assets.refetch()} />;

    const { myStock, otherStocks } = splitMyStock(assets.data.holdings);
    const holdings = myStock ? [myStock, ...otherStocks] : otherStocks;

    return (
      <>
        <AssetSummary
          name={me?.name ?? ''}
          totalAsset={assets.data.totalAsset}
          profit={assets.data.profit}
          profitRate={assets.data.profitRate}
          cash={assets.data.cash}
          stockValue={assets.data.stockValue}
        />

        {/* 대기 주문이 없으면 영역을 숨긴다 (내 자산 1). 조회에 실패하면 그 자리에서 다시 시도 */}
        {openOrders.isPending && openOrdersPlaceholder}
        {openOrders.isError && (
          <section className="flex flex-col gap-4">
            <h2 className="text-title3 text-grey-8">대기 중인 주문</h2>
            <LoadError size="inline" className="py-6" onRetry={() => openOrders.refetch()} />
          </section>
        )}
        {/* 대기 중인 주문만 접고 펼친다 (디자이너 코멘트). 처음에는 접힌 상태 (시안 기본 화면) */}
        {openOrders.data && openOrders.data.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2>
              <button
                type="button"
                aria-expanded={isOpenOrdersExpanded}
                className="flex w-full items-center justify-between text-title3 text-grey-8"
                onClick={() => setIsOpenOrdersExpanded((prev) => !prev)}
              >
                대기 중인 주문
                <span className="px-1">
                  {isOpenOrdersExpanded ? <CaretUpIcon /> : <CaretDownIcon />}
                </span>
              </button>
            </h2>
            {isOpenOrdersExpanded && (
              <div className="flex flex-col gap-2">
                {openOrders.data.map((order) => (
                  <OpenOrderRow key={order.orderId} order={order} onCancel={setCancelTarget} />
                ))}
              </div>
            )}
          </section>
        )}

        <section className="flex flex-col gap-4">
          <h2 className="text-title3 text-grey-8">보유 주식</h2>
          <div className="flex flex-col gap-2">
            {holdings.map((holding) => (
              <HoldingRow
                key={holding.stockId}
                holding={holding}
                to={`/leagues/${roomId}/stocks/${holding.stockId}`}
              />
            ))}
          </div>
        </section>

        {orderHistoryLink}
      </>
    );
  };

  return (
    <>
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2">
        {/* flex-1: 조회 실패 안내가 남은 영역 가운데에 오도록. 실패일 때는 섹션 여백을 빼서 다른 탭과 같은 자리 */}
        <div className={cn('flex flex-1 flex-col gap-8', !assets.isError && 'px-6 pt-5 pb-4')}>
          {renderContent()}
        </div>
      </main>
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

export default AssetsPage;
