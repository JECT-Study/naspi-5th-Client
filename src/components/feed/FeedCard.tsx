import { useState } from 'react';
import { Link } from 'react-router';
import type { CommentPreview, FeedItem } from '@/apis/domains/feed/feed.types';
import type { RoomId } from '@/apis/domains/room/room.types';
import { cn } from '@/utils/cn';
import { formatRelativeTime } from '@/utils/date';
import Chip from '@/components/ui/Chip';
import AttachedImages, { ATTACHED_IMAGE_CLASS } from './AttachedImages';
import DisclosureContent from './DisclosureContent';
import DisclosureReactions from './DisclosureReactions';
import ImageViewer from './ImageViewer';
import CommentRow from '@/components/comment/CommentRow';
import { ChatIcon } from '@/components/ui/icons';
import StockAvatar from '@/components/stock/StockAvatar';

/**
 * 카드가 놓이는 화면
 * - feed: 리그 피드. 맨 위에 '공시'·'뉴스' 라벨, 종목 프로필·종목명 → 종목 차트
 * - stock: 종목 정보. 공시/뉴스 필터로 이미 나뉘어 있어 라벨 없음 (시안 종목정보/공시·뉴스), 종목 링크 없음(이미 그 종목)
 */
export type FeedCardVariant = 'feed' | 'stock';

interface FeedCardProps {
  roomId: RoomId;
  item: FeedItem;
  /** 공시·뉴스 상세 경로 */
  to: string;
  variant: FeedCardVariant;
}

// 시안 Comment Preview: 카드 바로 아래에 댓글 한 줄, 본문은 1줄까지 (넘치면 말줄임, 디자이너 확인)
function FirstComment({ comment }: { comment: CommentPreview }) {
  return (
    <CommentRow
      authorName={comment.authorName}
      createdAt={comment.createdAt}
      content={comment.content}
      isClamped
    />
  );
}

// 카드 위로 올려 상세 링크보다 먼저 눌리게 하는 요소 (종목 링크, 호재/악재 버튼)
const ABOVE_CARD_LINK = 'relative z-10';

// 피드 카드의 첨부 이미지: 누르면 상세로 가지 않고 그 사진부터 크게 본다 (카드 전체 링크 위로 올린다)
function FeedImages({ imageUrls }: { imageUrls: string[] }) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  return (
    <>
      <AttachedImages
        imageUrls={imageUrls}
        raised
        renderImage={(url, index, layoutClass) => (
          <button
            key={url}
            type="button"
            aria-label={`이미지 ${index + 1} 크게 보기`}
            className={cn(ABOVE_CARD_LINK, layoutClass)}
            onClick={() => setViewerIndex(index)}
          >
            <img src={url} alt="" className={ATTACHED_IMAGE_CLASS} />
          </button>
        )}
      />
      {viewerIndex !== null && (
        <ImageViewer
          images={imageUrls}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </>
  );
}

// 피드의 공시·뉴스 카드 + 가장 먼저 달린 댓글 1건 (화면설계서 피드 1, 2)
// 누르는 곳에 따라 (기획 공유: 프로필 클릭 → 종목 차트)
// - 카드 어디든 → 공시·뉴스 상세
// - 피드의 종목 프로필(원)·종목명 → 그 종목 차트 (종목 정보 화면의 카드는 이미 그 종목이라 상세로)
// - 공시 본문의 주소 → 새 탭
// - 호재/악재 → 반응만 바뀌고 이동하지 않는다
// 상세 링크의 ::after를 카드 전체로 늘리고(stretched link), 종목 링크와 반응 버튼은 그 위에 올린다
// 링크 안에 링크·버튼을 넣지 않고 서로 형제로 두므로, 누른 요소만 동작하고 클릭이 상세 링크로 번지지 않는다
// 시안 SmallBoard 공시·뉴스 카드 (뉴스는 종목 프로필 없음)
function FeedCard({ roomId, item, to, variant }: FeedCardProps) {
  const stockPath = variant === 'feed' ? `/leagues/${roomId}/stocks/${item.stockId}` : undefined;
  const showTypeLabel = variant === 'feed';
  const time = formatRelativeTime(new Date(item.createdAt));
  // 제목 링크의 ::after를 카드(article) 전체로 늘려, 카드 어디를 눌러도 상세로 간다
  const titleLink = (
    <Link to={to} className="truncate text-title4 text-grey-8 after:absolute after:inset-0">
      {item.title}
    </Link>
  );

  return (
    <article data-variant={variant} className="relative flex flex-col">
      {/* 댓글이 있으면 본문과의 사이에 얇은 선 (시안 피드) */}
      <div className={cn('flex flex-col gap-2 p-3', item.firstComment && 'border-b border-grey-0')}>
        {item.type === 'NEWS' ? (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {showTypeLabel && <span className="text-button3-5 text-grey-6">뉴스</span>}
                <div className="flex min-w-0 items-center gap-0.5">
                  {stockPath && (
                    <span className="flex min-w-0 items-center gap-0.5 text-button3 text-grey-6">
                      <Link to={stockPath} className={cn(ABOVE_CARD_LINK, 'truncate underline')}>
                        {item.stockName}
                      </Link>
                      <span aria-hidden="true">&gt;</span>
                    </span>
                  )}
                  <Chip kind={item.isAiBriefing ? 'AI' : 'REPORT'} />
                </div>
              </div>
              <Chip kind={item.sentiment} />
            </div>
            <div className="flex items-center justify-between gap-0.5">
              {titleLink}
              <span className="shrink-0 text-body3 text-grey-6">{time}</span>
            </div>
          </>
        ) : (
          <>
            {showTypeLabel && <span className="text-button3-5 text-grey-6">공시</span>}
            <div className="flex items-center gap-2.5">
              {stockPath ? (
                <Link
                  to={stockPath}
                  aria-label={`${item.stockName} 차트 보기`}
                  className={ABOVE_CARD_LINK}
                >
                  <StockAvatar
                    name={item.stockName}
                    color={item.stockColor}
                    className="size-8 text-title4"
                  />
                </Link>
              ) : (
                <StockAvatar
                  name={item.stockName}
                  color={item.stockColor}
                  className="size-8 text-title4"
                />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-start justify-between gap-0.5 text-body3 text-grey-6">
                  {stockPath ? (
                    <Link to={stockPath} className={cn(ABOVE_CARD_LINK, 'truncate')}>
                      {item.stockName}
                    </Link>
                  ) : (
                    <span className="truncate">{item.stockName}</span>
                  )}
                  <span className="shrink-0">{time}</span>
                </div>
                {titleLink}
              </div>
            </div>
          </>
        )}

        {item.type === 'DISCLOSURE' ? (
          <DisclosureContent content={item.content} />
        ) : (
          <p className="text-body1 wrap-break-word whitespace-pre-line text-grey-8">
            {item.content}
          </p>
        )}

        {item.type === 'DISCLOSURE' && item.imageUrls.length > 0 && (
          <FeedImages imageUrls={item.imageUrls} />
        )}

        <div className="flex items-center justify-between gap-3">
          {/* 댓글 수는 카드 전체 링크로 상세(댓글이 있는 화면)로 간다 */}
          <span className="flex items-center gap-1 py-0.5 pr-1 text-body2 text-grey-4">
            <ChatIcon />
            {item.commentCount}
          </span>
          {item.type === 'DISCLOSURE' && (
            // 버튼 사이 빈틈을 누르면 상세로 가지 않도록 버튼 묶음 전체를 올린다
            <div className={cn(ABOVE_CARD_LINK, 'flex gap-2')}>
              <DisclosureReactions
                roomId={roomId}
                stockId={item.stockId}
                disclosureId={item.disclosureId}
                myReaction={item.myReaction}
                bullishCount={item.bullishCount}
                bearishCount={item.bearishCount}
              />
            </div>
          )}
        </div>
      </div>
      {item.firstComment && <FirstComment comment={item.firstComment} />}
    </article>
  );
}

export default FeedCard;
