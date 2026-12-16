import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import type { Comment } from '@/apis/domains/comment/comment.types';
import { toDisclosurePlaceholder } from '@/apis/domains/disclosure/disclosure.mapper';
import { disclosureKeys, disclosureQueries } from '@/apis/domains/disclosure/disclosure.queries';
import {
  deleteDisclosure,
  retryNewsGeneration,
} from '@/apis/domains/disclosure/disclosure.service';
import {
  DISCLOSURE_ERROR_CODE,
  type DisclosureDetail,
} from '@/apis/domains/disclosure/disclosure.types';
import { feedKeys, findCachedDisclosure } from '@/apis/domains/feed/feed.queries';
import { newsKeys } from '@/apis/domains/news/news.queries';
import CommentInput from '@/components/comment/CommentInput';
import CommentSection from '@/components/comment/CommentSection';
import CommentSkeleton from '@/components/comment/CommentSkeleton';
import FeedCardSkeleton from '@/components/feed/FeedCardSkeleton';
import ConfirmModal from '@/components/overlay/ConfirmModal';
import ImageViewer from '@/components/feed/ImageViewer';
import AttachedImages from '@/components/feed/AttachedImages';
import DisclosureReactions from '@/components/feed/DisclosureReactions';
import Dropdown from '@/components/ui/Dropdown';
import { ChatIcon, MoreIcon } from '@/components/ui/icons';
import Skeleton from '@/components/ui/Skeleton';
import LoadError from '@/components/status/LoadError';
import PageHeader from '@/components/header/PageHeader';
import StockAvatar from '@/components/stock/StockAvatar';
import { useGoBack } from '@/hooks/useGoBack';
import { useRoomId } from '@/hooks/useRoomId';
import { useStockId } from '@/hooks/useStockId';
import { getApiErrorCode } from '@/libs/apiError';
import { notify } from '@/libs/notify';
import { formatRelativeTime } from '@/utils/date';
import DisclosureImage from './components/DisclosureImage';
import RelatedNews from './components/RelatedNews';

// AI 뉴스는 생성이 끝나도 화면을 저절로 바꾸지 않는다 (기획에 없음, 사용자가 새로고침하면 보인다)

const NEWS_RETRY_REFRESH_CODES: readonly string[] = [
  DISCLOSURE_ERROR_CODE.NEWS_NOT_FAILED,
  DISCLOSURE_ERROR_CODE.NEWS_NOT_FOUND,
];

// 공시 상세 (Depth 3): 내용·이미지, 호재/악재 반응, 관련 뉴스, 댓글. 내 공시는 삭제할 수 있다
function DisclosureDetailPage() {
  const roomId = useRoomId();
  const stockId = useStockId();
  const disclosureId = Number(useParams().disclosureId);
  const queryClient = useQueryClient();
  const feedPath = `/leagues/${roomId}`;
  const goBack = useGoBack(feedPath);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  // 크게 보는 사진의 순번. null이면 닫힘
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const detailKey = disclosureKeys.detail(roomId, disclosureId);
  const commentTarget = { type: 'DISCLOSURE', stockId, id: disclosureId } as const;

  // 피드·종목 정보 목록에서 들어오면 받아 둔 목록 항목으로 먼저 그리고, 상세 응답이 오면 바꾼다
  // 목록에 없는 댓글·관련 뉴스 자리는 응답 전까지 스켈레톤, 반응·댓글 보내기는 응답 뒤에 쓸 수 있다
  const disclosure = useQuery({
    ...disclosureQueries.detail(roomId, stockId, disclosureId),
    placeholderData: () => {
      const item = findCachedDisclosure(queryClient, roomId, disclosureId);
      return item && toDisclosurePlaceholder(item);
    },
  });
  const isLoaded = disclosure.isSuccess && !disclosure.isPlaceholderData;

  // 댓글을 쓰거나 지운 뒤: 상세의 댓글 수를 새 목록에 맞추고, 피드(댓글 수·첫 댓글)는 다음에 볼 때 새로 받는다
  const handleCommentsChanged = (comments: Comment[]) => {
    queryClient.setQueryData<DisclosureDetail>(
      detailKey,
      (detail) => detail && { ...detail, comments, commentCount: comments.length },
    );
    void queryClient.invalidateQueries({ queryKey: feedKeys.room(roomId) });
  };

  const retryMutation = useMutation({
    mutationFn: () => retryNewsGeneration(roomId, stockId, disclosureId),
    // 다시 생성을 요청하면 뉴스가 생성 중이 되어 오류 안내가 사라진다 (상세를 한 번 새로 받는다)
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: detailKey });
    },
    onError: (error) => {
      const code = getApiErrorCode(error);
      // 그사이 상태가 바뀌었으면(이미 생성 중·발행 등) 상세를 새로 받는다
      if (code && NEWS_RETRY_REFRESH_CODES.includes(code)) {
        void queryClient.invalidateQueries({ queryKey: detailKey });
      }
    },
    // 그 밖의 실패는 공통 토스트 (libs/queryClient)
    meta: {
      action: '뉴스 생성',
      handledErrors: NEWS_RETRY_REFRESH_CODES,
    },
  });

  const handleDeleted = () => {
    queryClient.invalidateQueries({ queryKey: feedKeys.room(roomId) });
    // 이 공시로 만든 뉴스의 상세가 '원문 공시가 삭제되었어요.'로 바뀌도록
    queryClient.invalidateQueries({ queryKey: newsKeys.room(roomId) });
    queryClient.removeQueries({ queryKey: detailKey });
    notify.success('공시가 삭제되었어요.');
    goBack();
  };
  const deleteMutation = useMutation({
    mutationFn: () => deleteDisclosure(roomId, stockId, disclosureId),
    onSuccess: handleDeleted,
    // 이미 지워진 공시(607)면 지운 것과 같이 처리한다
    onError: (error) => {
      if (getApiErrorCode(error) === DISCLOSURE_ERROR_CODE.NOT_FOUND) handleDeleted();
    },
    meta: { action: '삭제', handledErrors: [DISCLOSURE_ERROR_CODE.NOT_FOUND] },
  });

  const renderContent = () => {
    if (disclosure.isPending) {
      return (
        <>
          <FeedCardSkeleton type="DISCLOSURE" hasImage />
          {/* 관련 뉴스 자리 */}
          <div className="flex flex-col gap-0.5 px-4 py-3">
            <div className="flex h-4 items-center justify-between">
              <Skeleton className="h-3 w-18" />
              <Skeleton className="h-3 w-8" />
            </div>
            <Skeleton className="h-4 w-30" />
          </div>
          <CommentSkeleton count={2} />
        </>
      );
    }
    if (disclosure.isError) {
      // 삭제된 공시(607): 설계서 화면에 있는 문구를 쓴다 (기획 확인 목록). 시안이 없어 조회 실패 문구와 같은 모양
      return getApiErrorCode(disclosure.error) === DISCLOSURE_ERROR_CODE.NOT_FOUND ? (
        <p className="flex flex-1 items-center justify-center text-body1 text-grey-7">
          공시가 삭제되었어요.
        </p>
      ) : (
        <LoadError onRetry={() => disclosure.refetch()} />
      );
    }

    const item = disclosure.data;
    const { stockName, stockColor } = item;
    const stockPath = `/leagues/${roomId}/stocks/${stockId}`;

    return (
      <>
        <article className="flex flex-col gap-2 p-3">
          <div className="flex items-center gap-2.5">
            {/* 종목 프로필을 누르면 그 종목 차트로 (공시 상세 1) */}
            <Link to={stockPath} aria-label={`${stockName} 차트 보기`}>
              <StockAvatar name={stockName} color={stockColor} className="size-8 text-title4" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex items-center gap-1 text-body3 text-grey-6">
                <Link to={stockPath} className="truncate">
                  {stockName}
                </Link>
                <span aria-hidden="true" className="h-2.5 w-px shrink-0 bg-grey-6" />
                <span className="shrink-0">{formatRelativeTime(new Date(item.createdAt))}</span>
              </div>
              <h2 className="text-title4 wrap-break-word text-grey-8">{item.title}</h2>
            </div>
            {item.isMine && (
              // 공시 미트볼 → 드롭다운 '삭제하기' → 확인 모달 (공시 상세 2, 2-1, 2-1-1)
              <Dropdown
                label="공시 메뉴"
                icon={<MoreIcon className="text-grey-6" />}
                buttonClassName="flex"
                items={[{ label: '삭제하기', onSelect: () => setIsDeleteModalOpen(true) }]}
              />
            )}
          </div>
          {/* 띄어쓰기 없는 긴 영문·주소도 줄을 넘겨 화면이 가로로 밀리지 않게 한다 */}
          <p className="text-body1 wrap-break-word whitespace-pre-line text-grey-8">
            {item.content}
          </p>
          {item.imageUrls.length > 0 && (
            <AttachedImages
              imageUrls={item.imageUrls}
              renderImage={(url, index, layoutClass) => (
                <DisclosureImage
                  key={url}
                  src={url}
                  label={`이미지 ${index + 1} 크게 보기`}
                  className={layoutClass}
                  onOpen={() => setViewerIndex(index)}
                />
              )}
            />
          )}
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1 py-0.5 pr-1 text-body2 text-grey-4">
              <ChatIcon />
              {item.commentCount}
            </span>
            <div className="flex gap-2">
              <DisclosureReactions
                roomId={roomId}
                stockId={item.stockId}
                disclosureId={disclosureId}
                myReaction={item.myReaction}
                bullishCount={item.bullishCount}
                bearishCount={item.bearishCount}
                disabled={!isLoaded}
              />
            </div>
          </div>
        </article>

        {isLoaded ? (
          <>
            <RelatedNews
              disclosure={item}
              newsPath={(newsId) => `/leagues/${roomId}/stocks/${stockId}/news/${newsId}`}
              isRetrying={retryMutation.isPending}
              onRetry={() => retryMutation.mutate()}
            />
            <CommentSection
              roomId={roomId}
              target={commentTarget}
              initialComments={item.comments}
              onChanged={handleCommentsChanged}
            />
          </>
        ) : (
          <CommentSkeleton count={2} />
        )}
      </>
    );
  };

  return (
    <>
      <PageHeader title="공시" fallbackTo={feedPath} />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2">{renderContent()}</main>
      {!disclosure.isError && (
        <CommentInput
          roomId={roomId}
          target={commentTarget}
          canSend={isLoaded}
          onChanged={handleCommentsChanged}
        />
      )}

      {isDeleteModalOpen && (
        <ConfirmModal
          title="공시를 삭제할까요?"
          description="발행된 뉴스는 삭제되지 않아요."
          confirmLabel="삭제하기"
          isPending={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate()}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}
      {viewerIndex !== null && disclosure.data && (
        <ImageViewer
          images={disclosure.data.imageUrls}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </>
  );
}

export default DisclosureDetailPage;
