import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { assetQueries } from '@/apis/domains/asset/asset.queries';
import { marketQueries } from '@/apis/domains/market/market.queries';
import type { BarInterval } from '@/apis/domains/market/market.types';
import { BAR_INTERVALS } from '@/apis/domains/market/market.utils';
import { stockQueries } from '@/apis/domains/stock/stock.queries';
import LoadError from '@/components/status/LoadError';
import StockTradeBar from '@/components/stock/StockTradeBar';
import Skeleton from '@/components/ui/Skeleton';
import { useIsLeagueOngoing } from '@/hooks/useIsLeagueOngoing';
import { useRoomId } from '@/hooks/useRoomId';
import { useStockId } from '@/hooks/useStockId';
import { useStockStream } from '@/hooks/useStockStream';
import { cn } from '@/utils/cn';
import CandleChart from './components/CandleChart';
import OrderbookTable from './components/OrderbookTable';

const INTERVAL_LABELS: Record<BarInterval, string> = { '10m': '10분', '1h': '1시간', '1d': '1일' };

// 차트: 간격별 캔들 + 호가 + 하단 팔기/사기
// 이 화면에 있는 동안만 호가·봉을 구독한다 (리그 진행 중일 때만). 현재가는 StockLayout과 같은 캐시를 본다
function StockChartPage() {
  const roomId = useRoomId();
  const stockId = useStockId();
  const [barInterval, setBarInterval] = useState<BarInterval>('10m');
  useStockStream(roomId, stockId, useIsLeagueOngoing(roomId));

  // 이 화면 밖에 있는 동안 놓친 호가·봉이 있어 들어올 때마다 새로 받는다
  const stock = useQuery({ ...stockQueries.detail(roomId, stockId), refetchOnMount: 'always' });
  // 간격을 바꾸는 동안에는 이전 간격 차트를 그대로 보여준다
  const bars = useQuery({
    ...marketQueries.bars(roomId, stockId, barInterval),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
  const { data: assets, isPending: isAssetsPending } = useQuery(assetQueries.mine(roomId));
  const holding = assets?.holdings.find((item) => item.stockId === stockId && item.quantity > 0);
  const hasHolding = holding !== undefined;
  const isError = stock.isError || bars.isError;
  // 보유 여부를 모르는 채로 팔기 버튼이 꺼졌다 켜지지 않게 다 받은 뒤에 보여준다
  const isLoaded = stock.data !== undefined && bars.data !== undefined && !isAssetsPending;

  const handleRetry = () => {
    if (stock.isError) stock.refetch();
    if (bars.isError) bars.refetch();
  };

  return (
    <>
      {/* 스크롤은 StockLayout이 한다 (현재가·탭·내용이 한 덩어리) */}
      <main className="flex flex-1 flex-col gap-2 pt-2">
        {isError ? (
          <LoadError onRetry={handleRetry} />
        ) : (
          <>
            {/* 차트 모양은 시안에 없음 (자리만 있음). 간격 버튼·차트는 임시 모양 */}
            <section className="px-6">
              <div className="mb-3 flex gap-2">
                {BAR_INTERVALS.map((interval) => (
                  <button
                    key={interval}
                    type="button"
                    aria-pressed={barInterval === interval}
                    className={cn(
                      'rounded px-2 py-0.5 text-body2',
                      barInterval === interval ? 'bg-grey-8 text-white' : 'text-grey-5',
                    )}
                    onClick={() => setBarInterval(interval)}
                  >
                    {INTERVAL_LABELS[interval]}
                  </button>
                ))}
              </div>
              {bars.data ? (
                <CandleChart bars={bars.data} averagePrice={holding?.averagePrice} />
              ) : (
                // 시안은 높이 240이지만, 차트가 떠도 호가가 밀리지 않게 실제 차트 자리(320)에 맞춘다
                // 위아래 여백은 시가·고가 글자와 로고 자리
                <div className="-mx-6 pt-10 pb-6.75">
                  <Skeleton className="h-80 rounded-none" />
                </div>
              )}
            </section>
            <OrderbookTable orderbook={stock.data?.orderbook} />
          </>
        )}
      </main>
      {/* 불러오는 중·조회 실패 때는 숨긴다 (설계서·시안 조회 실패 화면) */}
      {!isError && isLoaded && (
        <StockTradeBar roomId={roomId} stockId={stockId} canSell={hasHolding} />
      )}
    </>
  );
}

export default StockChartPage;
