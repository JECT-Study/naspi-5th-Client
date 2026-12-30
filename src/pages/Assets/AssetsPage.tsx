import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { assetQueries } from '@/apis/domains/asset/asset.queries';
import { splitMyStock } from '@/apis/domains/stock/stock.utils';
import { userQueries } from '@/apis/domains/user/user.queries';
import HoldingRow from '@/components/stock/HoldingRow';
import { ChevronRightIcon } from '@/components/ui/icons';
import LoadError from '@/components/status/LoadError';
import { useRoomId } from '@/hooks/useRoomId';
import { cn } from '@/utils/cn';
import AssetSummary from '@/components/stock/AssetSummary';
import StockRowSkeleton from '@/components/stock/StockRowSkeleton';
import { PriceSummarySkeleton, SummaryRowSkeleton } from '@/components/stock/SummarySkeleton';
import NoHoldingNotice from '@/components/stock/NoHoldingNotice';

// 내 자산: 총자산·손익, 보유 주식(내 종목 먼저, 나머지는 상장 순), 주문 내역 링크
// 내 자산 토픽은 RoomLayout(useMyAccountStream)이 받아 이 화면 값을 고친다
function AssetsPage() {
  const roomId = useRoomId();
  const assets = useQuery(assetQueries.mine(roomId));
  // 자산 응답에 이름이 없어 내 이름(로그인 확인 때 받아 둔 값)을 쓴다
  const { data: me } = useQuery(userQueries.me());

  const orderHistoryLink = (
    <Link
      to={`/leagues/${roomId}/orders`}
      className="flex items-center justify-between text-title3 text-grey-8"
    >
      주문 내역
      <ChevronRightIcon />
    </Link>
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

        <section className="flex flex-col gap-4">
          <h2 className="text-title3 text-grey-8">보유 주식</h2>
          {holdings.length > 0 ? (
            <div className="flex flex-col gap-2">
              {holdings.map((holding) => (
                <HoldingRow
                  key={holding.stockId}
                  holding={holding}
                  to={`/leagues/${roomId}/stocks/${holding.stockId}`}
                />
              ))}
            </div>
          ) : (
            // 시안 없음: 종목 - 내 주식의 보유 없음 상자를 쓴다 (FE_DECISIONS)
            <NoHoldingNotice>지금은 보유하고 있는 주식이 없어요.</NoHoldingNotice>
          )}
        </section>

        {orderHistoryLink}
      </>
    );
  };

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2">
      {/* flex-1: 조회 실패 안내가 남은 영역 가운데에 오도록. 실패일 때는 섹션 여백을 빼서 다른 탭과 같은 자리 */}
      <div className={cn('flex flex-1 flex-col gap-8', !assets.isError && 'px-6 pt-5 pb-4')}>
        {renderContent()}
      </div>
    </main>
  );
}

export default AssetsPage;
