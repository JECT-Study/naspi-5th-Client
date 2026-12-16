import { ReplyIcon } from '@/components/ui/icons';
import Skeleton from '@/components/ui/Skeleton';

interface CommentSkeletonProps {
  count: number;
}

// 댓글 줄 스켈레톤 (공시·뉴스 상세, 피드 첫 카드의 댓글 미리보기)
function CommentSkeleton({ count }: CommentSkeletonProps) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} aria-hidden="true" className="flex items-center gap-2.5 bg-white px-3.75 py-3">
      <ReplyIcon className="text-grey-4" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex h-4 items-center justify-between">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-3 w-8" />
        </div>
        <div className="flex flex-col gap-1 py-1">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-41" />
        </div>
      </div>
    </div>
  ));
}

export default CommentSkeleton;
