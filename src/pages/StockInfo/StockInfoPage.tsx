import { useRef } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { feedQueries } from '@/apis/domains/feed/feed.queries';
import type { FeedContentType } from '@/apis/domains/feed/feed.types';
import { stockQueries } from '@/apis/domains/stock/stock.queries';
import Button from '@/components/ui/Button';
import FeedList from '@/components/feed/FeedList';
import FloatingFooter from '@/components/ui/FloatingFooter';
import LoadError from '@/components/status/LoadError';
import MascotIllustration from '@/components/ui/MascotIllustration';
import Skeleton from '@/components/ui/Skeleton';
import { useCachedStockProfile } from '@/hooks/useCachedStockProfile';
import { useRememberedState, useScrollMemory } from '@/hooks/useHistoryMemory';
import { useOpenOverlay } from '@/hooks/useOverlay';
import { useRoomId } from '@/hooks/useRoomId';
import { useStockId } from '@/hooks/useStockId';
import { cn } from '@/utils/cn';
import StockIntroduction from './components/StockIntroduction';

const CONTENT_TABS: {
  type: FeedContentType;
  label: string;
  empty: string;
  skeletonTypes: FeedContentType[];
}[] = [
  {
    type: 'DISCLOSURE',
    label: '공시',
    empty: '아직 작성된 공시가 없어요.',
    skeletonTypes: ['DISCLOSURE'],
  },
  {
    type: 'NEWS',
    label: '뉴스',
    empty: '아직 발행된 뉴스가 없어요.',
    skeletonTypes: ['NEWS', 'NEWS', 'NEWS'],
  },
];

// 종목 - 종목 정보: 종목 소개 + 이 종목의 공시/뉴스 목록(최신순, 10건씩). 하단은 내 종목이면 공시 쓰기, 친구 종목이면 뉴스 제보
function StockInfoPage() {
  const roomId = useRoomId();
  const stockId = useStockId();
  const stockQuery = useQuery(stockQueries.detail(roomId, stockId));
  const cachedProfile = useCachedStockProfile(roomId, stockId);
  const stock = stockQuery.data ?? cachedProfile;
  const [contentType, setContentType] = useRememberedState<FeedContentType>(
    'contentType',
    'DISCLOSURE',
  );
  const contents = useInfiniteQuery(feedQueries.stock(roomId, stockId, contentType));
  const activeTab = CONTENT_TABS.find((tab) => tab.type === contentType) ?? CONTENT_TABS[0];
  const openOverlay = useOpenOverlay();
  const mainRef = useRef<HTMLElement>(null);
  useScrollMemory(mainRef, stock !== undefined && contents.data !== undefined);

  if (stockQuery.isError) {
    return <LoadError onRetry={() => stockQuery.refetch()} />;
  }

  return (
    <>
      {/* 스크롤은 StockLayout이 한다 (현재가·탭·내용이 한 덩어리) */}
      <main ref={mainRef} className="mt-2 flex flex-1 flex-col gap-2 bg-grey-0">
        {stock ? (
          <StockIntroduction stock={stock} />
        ) : (
          <section className="flex flex-col gap-0.5 bg-white px-5 py-4">
            <h2 className="text-title1 text-grey-8">종목 소개</h2>
            <div className="flex flex-col gap-1 py-1">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-41" />
            </div>
          </section>
        )}
        <section className="flex flex-1 flex-col bg-white px-2">
          <div role="tablist" className="flex h-11 items-center gap-2 pt-2 pb-1 pl-3">
            {CONTENT_TABS.map((tab) => (
              <button
                key={tab.type}
                type="button"
                role="tab"
                aria-selected={contentType === tab.type}
                className={cn(
                  'h-8 rounded-lg px-2.5 text-title4-5',
                  contentType === tab.type
                    ? 'bg-sub-blue-1 text-ns-blue'
                    : 'bg-white text-grey-5 shadow-[inset_0_0_0_1px_var(--color-grey-2)]',
                )}
                onClick={() => setContentType(tab.type)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <FeedList
            variant="stock"
            roomId={roomId}
            query={contents}
            skeletonTypes={activeTab.skeletonTypes}
            empty={
              <div className="flex flex-col items-center gap-4.5 px-6 pt-2 pb-5 text-center">
                <MascotIllustration />
                <p className="text-body1-5 text-grey-7">{activeTab.empty}</p>
              </div>
            }
          />
        </section>
      </main>
      {stock && (
        <FloatingFooter className="px-4.5">
          {stock.isMine ? (
            <Button
              className="w-full"
              onClick={() => openOverlay({ type: 'disclosureCreate', roomId })}
            >
              공시 쓰기
            </Button>
          ) : (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => openOverlay({ type: 'newsReport', roomId, stockId })}
            >
              친구 뉴스 제보하기
            </Button>
          )}
        </FloatingFooter>
      )}
    </>
  );
}

export default StockInfoPage;
