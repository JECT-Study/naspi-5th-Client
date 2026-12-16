import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import type { Comment } from '@/apis/domains/comment/comment.types';
import { feedKeys, findCachedNews } from '@/apis/domains/feed/feed.queries';
import { toNewsPlaceholder } from '@/apis/domains/news/news.mapper';
import { newsKeys, newsQueries } from '@/apis/domains/news/news.queries';
import { NEWS_ERROR_CODE, type NewsDetail } from '@/apis/domains/news/news.types';
import Chip from '@/components/ui/Chip';
import CommentInput from '@/components/comment/CommentInput';
import CommentSection from '@/components/comment/CommentSection';
import CommentSkeleton from '@/components/comment/CommentSkeleton';
import FeedCardSkeleton from '@/components/feed/FeedCardSkeleton';
import { RelatedLinkCard, RelatedNoticeCard } from '@/components/feed/RelatedCard';
import FieldMessage from '@/components/ui/FieldMessage';
import { ChatIcon, ChevronRightIcon } from '@/components/ui/icons';
import Skeleton from '@/components/ui/Skeleton';
import LoadError from '@/components/status/LoadError';
import PageHeader from '@/components/header/PageHeader';
import { useRoomId } from '@/hooks/useRoomId';
import { useStockId } from '@/hooks/useStockId';
import { getApiErrorCode } from '@/libs/apiError';
import { cn } from '@/utils/cn';
import { formatRelativeTime } from '@/utils/date';

// 뉴스 상세 (Depth 3): 종목 이름 > AI 공시브리핑·호재/악재, 제목·시간, 내용, 관련 공시(원문 삭제 안내), 댓글
function NewsDetailPage() {
  const roomId = useRoomId();
  const stockId = useStockId();
  const newsId = Number(useParams().newsId);
  const queryClient = useQueryClient();
  const feedPath = `/leagues/${roomId}`;
  // 피드·종목 정보 목록에서 들어오면 받아 둔 목록 항목으로 먼저 그리고, 상세 응답이 오면 바꾼다
  // 목록에 없는 관련 공시·댓글 자리는 응답 전까지 스켈레톤, 댓글 보내기는 응답 뒤에 쓸 수 있다
  const news = useQuery({
    ...newsQueries.detail(roomId, stockId, newsId),
    placeholderData: () => {
      const item = findCachedNews(queryClient, roomId, newsId);
      return item && toNewsPlaceholder(item);
    },
  });
  const isLoaded = news.isSuccess && !news.isPlaceholderData;
  const commentTarget = { type: 'NEWS', stockId, id: newsId } as const;

  // 댓글을 쓰거나 지운 뒤: 상세의 댓글 수를 새 목록에 맞추고, 피드(댓글 수·첫 댓글)는 다음에 볼 때 새로 받는다
  const handleCommentsChanged = (comments: Comment[]) => {
    queryClient.setQueryData<NewsDetail>(
      newsKeys.detail(roomId, newsId),
      (detail) => detail && { ...detail, comments, commentCount: comments.length },
    );
    void queryClient.invalidateQueries({ queryKey: feedKeys.room(roomId) });
  };

  const renderContent = () => {
    if (news.isPending) {
      return (
        <>
          <FeedCardSkeleton type="NEWS" />
          {/* 관련 공시 자리 */}
          <div className="flex flex-col gap-2 border-y border-grey-2 px-4 py-3">
            <Skeleton className="h-4 w-13" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-40" />
              <ChevronRightIcon className="text-grey-6" />
            </div>
          </div>
          <CommentSkeleton count={2} />
        </>
      );
    }
    if (news.isError) {
      // 없거나 발행되지 않은 뉴스(610): 설계서에 문구가 없어 공시 상세의 삭제 안내와 같은 모양으로 둔다
      return getApiErrorCode(news.error) === NEWS_ERROR_CODE.NOT_FOUND ? (
        <p className="flex flex-1 items-center justify-center text-body1 text-grey-7">
          뉴스를 찾을 수 없어요.
        </p>
      ) : (
        <LoadError onRetry={() => news.refetch()} />
      );
    }

    const item = news.data;
    // 관련 공시 (뉴스 상세 2): 있으면 모두에게, 누르면 공시 상세로 / 원문이 삭제됐으면 모두에게 안내 (2-1)
    const relatedDisclosure = item.sourceDisclosure ? (
      <RelatedLinkCard
        label="관련 공시"
        to={`/leagues/${roomId}/stocks/${stockId}/disclosures/${item.sourceDisclosure.disclosureId}`}
        title={item.sourceDisclosure.title}
      />
    ) : item.isSourceDeleted ? (
      <RelatedNoticeCard
        label="관련 공시"
        message={<FieldMessage tone="info">원문 공시가 삭제되었어요.</FieldMessage>}
      />
    ) : null;

    return (
      <>
        <div className="flex flex-col bg-grey-0">
          <article className={cn('flex flex-col gap-2 bg-white p-3', relatedDisclosure && 'mb-px')}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-0.5 text-button3 text-grey-6">
                {/* 종목 이름을 누르면 그 종목 차트로 (공시 상세의 종목 이름과 같음) */}
                <Link to={`/leagues/${roomId}/stocks/${stockId}`} className="truncate underline">
                  {item.stockName}
                </Link>
                <span aria-hidden="true">&gt;</span>
                <Chip kind={item.isAiBriefing ? 'AI' : 'REPORT'} />
              </div>
              <Chip kind={item.sentiment} />
            </div>
            <div className="flex items-start justify-between gap-0.5">
              <h2 className="min-w-0 text-title4 wrap-break-word text-grey-8">{item.title}</h2>
              <span className="mt-0.5 shrink-0 text-body3 text-grey-6">
                {formatRelativeTime(new Date(item.createdAt))}
              </span>
            </div>
            {/* 띄어쓰기 없는 긴 영문·주소도 줄을 넘겨 화면이 가로로 밀리지 않게 한다 */}
            <p className="text-body1 wrap-break-word whitespace-pre-line text-grey-8">
              {item.content}
            </p>
            <span className="flex items-center gap-1 self-start py-0.5 pr-1 text-body2 text-grey-4">
              <ChatIcon />
              {item.commentCount}
            </span>
          </article>
          {relatedDisclosure}
        </div>

        {isLoaded ? (
          <CommentSection
            roomId={roomId}
            target={commentTarget}
            initialComments={item.comments}
            onChanged={handleCommentsChanged}
          />
        ) : (
          <CommentSkeleton count={2} />
        )}
      </>
    );
  };

  return (
    <>
      <PageHeader title="뉴스" fallbackTo={feedPath} />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2">{renderContent()}</main>
      {!news.isError && (
        <CommentInput
          roomId={roomId}
          target={commentTarget}
          canSend={isLoaded}
          onChanged={handleCommentsChanged}
        />
      )}
    </>
  );
}

export default NewsDetailPage;
