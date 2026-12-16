import type { ReactNode } from 'react';
import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query';
import type { FeedItem, FeedResponse } from '@/apis/domains/feed/feed.types';
import type { RoomId } from '@/apis/domains/room/room.types';
import FeedCard, { type FeedCardVariant } from './FeedCard';
import FeedCardSkeleton from './FeedCardSkeleton';
import CommentSkeleton from '@/components/comment/CommentSkeleton';
import LoadError from '@/components/status/LoadError';
import LoadMoreTrigger from '@/components/ui/LoadMoreTrigger';
import { cn } from '@/utils/cn';

interface FeedListProps {
  roomId: RoomId;
  query: UseInfiniteQueryResult<InfiniteData<FeedResponse>>;
  /** 목록이 비었을 때 */
  empty: ReactNode;
  /** 마지막 페이지까지 다 불러왔을 때 맨 아래 안내 (리그 피드 4). 없으면 아무것도 안 보인다 */
  end?: ReactNode;
  /** 리그 피드(feed)인지 종목 정보(stock)인지. 카드 디자인 분기용 */
  variant: FeedCardVariant;
  /** 첫 조회 때 보여줄 스켈레톤 카드 순서. 추가 조회 때는 마지막 종류 한 장만 */
  skeletonTypes: FeedItem['type'][];
}

const getItemKey = (item: FeedItem) =>
  item.type === 'NEWS' ? `news-${item.newsId}` : `disclosure-${item.disclosureId}`;

// 공시·뉴스 카드 목록 + 무한 스크롤 (리그 피드, 종목 정보)
// 화면설계서 공통: 첫 조회는 스켈레톤, 추가 조회는 목록 아래 스켈레톤, 추가 조회 실패는 목록 아래 다시 시도
function FeedList({ roomId, query, empty, end, variant, skeletonTypes }: FeedListProps) {
  const { data, isPending, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = query;

  const getItemPath = (item: FeedItem) =>
    item.type === 'NEWS'
      ? `/leagues/${roomId}/stocks/${item.stockId}/news/${item.newsId}`
      : `/leagues/${roomId}/stocks/${item.stockId}/disclosures/${item.disclosureId}`;

  // 리그 피드: 카드를 띄워 쌓는다. 종목 정보: 흰 게시판 안에 카드를 사이 없이 잇는다 (좌우 여백은 게시판이 준다)
  // 추가 조회 중·실패·피드 끝 안내도 같은 틀 안에 카드처럼 이어 붙인다
  const isFeed = variant === 'feed';
  const listClass = cn('flex flex-col', isFeed ? 'gap-2 bg-grey-0' : 'bg-white');

  if (isPending) {
    return (
      <div className={listClass}>
        {skeletonTypes.map((type, index) => (
          // gap-px: 카드와 댓글 사이로 뒤 배경(Grey/0)이 1px 선으로 보인다 (시안)
          <div key={index} className="flex flex-col gap-px">
            <FeedCardSkeleton type={type} showTypeLabel={isFeed} hasImage={!isFeed} />
            {/* 시안: 피드 첫 카드에만 댓글 미리보기 */}
            {isFeed && index === 0 && <CommentSkeleton count={1} />}
          </div>
        ))}
      </div>
    );
  }
  // 첫 조회가 실패하면 데이터가 없다
  if (!data) return <LoadError onRetry={() => refetch()} />;

  const items = data.pages.flatMap((page) => page.items);
  if (items.length === 0) return <>{empty}</>;

  return (
    <div className={listClass}>
      <ul className={cn('flex flex-col', isFeed && 'gap-2')}>
        {items.map((item) => (
          <li key={getItemKey(item)} className="bg-white">
            <FeedCard roomId={roomId} item={item} to={getItemPath(item)} variant={variant} />
          </li>
        ))}
      </ul>
      {isFetchingNextPage && (
        <FeedCardSkeleton type={skeletonTypes[skeletonTypes.length - 1]} showTypeLabel={isFeed} />
      )}
      {query.isFetchNextPageError && (
        <LoadError size="inline" className="bg-white py-6" onRetry={() => fetchNextPage()} />
      )}
      {hasNextPage && !isFetchingNextPage && !query.isFetchNextPageError && (
        <LoadMoreTrigger onVisible={() => fetchNextPage()} />
      )}
      {!hasNextPage && end}
    </div>
  );
}

export default FeedList;
