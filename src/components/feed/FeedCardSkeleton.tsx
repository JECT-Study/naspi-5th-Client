import { ChatIcon, ThumbDownIcon, ThumbUpIcon } from '@/components/ui/icons';
import Skeleton from '@/components/ui/Skeleton';
import { cn } from '@/utils/cn';

interface FeedCardSkeletonProps {
  type: 'DISCLOSURE' | 'NEWS';
  /** 맨 위 '공시'·'뉴스' 라벨 자리 (리그 피드에만) */
  showTypeLabel?: boolean;
  /** 공시 첨부 사진 자리 */
  hasImage?: boolean;
}

const TYPE_LABEL_CLASS = 'h-4.75 w-7.25';
const REACTION_CLASS =
  'flex h-7.5 items-center gap-0.5 rounded-md bg-grey-1 px-2 py-1 text-button3';

function BodySkeleton() {
  return (
    <div className="flex flex-col gap-1 py-1">
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-41" />
    </div>
  );
}

// 공시·뉴스 카드 스켈레톤 (피드, 종목 정보, 공시·뉴스 상세의 본문). 시안의 "00"(댓글·반응 수)은 빼고 아이콘과 이름만 둔다
// 반응은 시안처럼 색을 넣되 호재 빨강·악재 파랑 (DisclosureReactions와 같은 색)
function FeedCardSkeleton({
  type,
  showTypeLabel = false,
  hasImage = false,
}: FeedCardSkeletonProps) {
  if (type === 'NEWS') {
    return (
      <div aria-hidden="true" className="flex flex-col gap-2 bg-white p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {showTypeLabel && <Skeleton className={TYPE_LABEL_CLASS} />}
            {/* 종목 이름, 뉴스 종류 칩 */}
            <Skeleton className="h-4.75 w-15" />
            <Skeleton className="h-4 w-20.75" />
          </div>
          <Skeleton className="h-4 w-13" />
        </div>
        <div className="flex h-5 items-center justify-between gap-2">
          <Skeleton className="h-4 w-30" />
          <Skeleton className="h-3 w-8" />
        </div>
        <BodySkeleton />
        <ChatIcon className="my-0.5 text-grey-4" />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="flex flex-col gap-2 bg-white p-3">
      {showTypeLabel && <Skeleton className={TYPE_LABEL_CLASS} />}
      <div className="flex items-center gap-2.5">
        <Skeleton className="size-8" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex h-4 items-center justify-between gap-2">
            <Skeleton className="h-3 w-18" />
            <Skeleton className="h-3 w-8" />
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-4 w-30" />
          </div>
        </div>
      </div>
      <BodySkeleton />
      {hasImage && <Skeleton className="h-50 w-full rounded-md bg-grey-1" />}
      <div className="flex items-center justify-between gap-3">
        <ChatIcon className="my-0.5 text-grey-4" />
        <div className="flex gap-2">
          <span className={cn(REACTION_CLASS, 'text-ns-buy')}>
            <ThumbUpIcon />
            호재
          </span>
          <span className={cn(REACTION_CLASS, 'text-ns-sell')}>
            <ThumbDownIcon />
            악재
          </span>
        </div>
      </div>
    </div>
  );
}

export default FeedCardSkeleton;
