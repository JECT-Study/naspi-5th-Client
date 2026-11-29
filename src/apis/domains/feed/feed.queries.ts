import { infiniteQueryOptions, type InfiniteData, type QueryClient } from '@tanstack/react-query';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import { getFeed, getStockFeed } from './feed.service';
import type {
  DisclosureFeedItem,
  FeedContentType,
  FeedItem,
  FeedResponse,
  NewsFeedItem,
} from './feed.types';

// 화면설계서 공통: 처음 10건, 스크롤에 따라 10건씩 추가 조회
const FEED_PAGE_SIZE = 10;

const pageOptions = {
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (lastPage: FeedResponse) => lastPage.nextCursor ?? undefined,
};

export const feedKeys = {
  // 공시를 쓰거나 지우면 이 키로 리그 피드와 종목별 목록을 한 번에 무효화한다
  room: (roomId: RoomId) => ['rooms', roomId, 'feed'] as const,
  list: (roomId: RoomId) => [...feedKeys.room(roomId), 'all'] as const,
  stock: (roomId: RoomId, stockId: StockId, type: FeedContentType) =>
    [...feedKeys.room(roomId), 'stock', stockId, type] as const,
};

export const feedQueries = {
  list: (roomId: RoomId) =>
    infiniteQueryOptions({
      queryKey: feedKeys.list(roomId),
      queryFn: ({ pageParam }) => getFeed(roomId, { cursor: pageParam, size: FEED_PAGE_SIZE }),
      ...pageOptions,
    }),
  stock: (roomId: RoomId, stockId: StockId, type: FeedContentType) =>
    infiniteQueryOptions({
      queryKey: feedKeys.stock(roomId, stockId, type),
      queryFn: ({ pageParam }) =>
        getStockFeed(roomId, stockId, type, { cursor: pageParam, size: FEED_PAGE_SIZE }),
      ...pageOptions,
    }),
};

// 받아 둔 목록(리그 피드·종목 정보의 공시/뉴스)에서 항목을 찾는다. 상세 페이지가 응답 전에 먼저 그릴 때 쓴다
// 같은 항목이 여러 목록에 있으면 가장 최근에 받은 목록의 것을 쓴다
const findCachedFeedItem = <T extends FeedItem>(
  queryClient: QueryClient,
  roomId: RoomId,
  match: (item: FeedItem) => item is T,
): T | undefined => {
  const queries = queryClient
    .getQueryCache()
    .findAll({ queryKey: feedKeys.room(roomId) })
    .sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt);
  for (const query of queries) {
    const data = query.state.data as InfiniteData<FeedResponse> | undefined;
    for (const page of data?.pages ?? []) {
      const found = page.items.find(match);
      if (found) return found;
    }
  }
  return undefined;
};

export const findCachedDisclosure = (
  queryClient: QueryClient,
  roomId: RoomId,
  disclosureId: number,
) =>
  findCachedFeedItem(
    queryClient,
    roomId,
    (item): item is DisclosureFeedItem =>
      item.type === 'DISCLOSURE' && item.disclosureId === disclosureId,
  );

export const findCachedNews = (queryClient: QueryClient, roomId: RoomId, newsId: number) =>
  findCachedFeedItem(
    queryClient,
    roomId,
    (item): item is NewsFeedItem => item.type === 'NEWS' && item.newsId === newsId,
  );
