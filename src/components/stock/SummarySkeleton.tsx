import type { ReactNode } from 'react';
import Skeleton from '@/components/ui/Skeleton';

// 막대를 실제 글자 줄 높이 안에 넣어, 값이 와도 아래 내용이 움직이지 않게 한다

interface PriceSummarySkeletonProps {
  /** 제목을 이미 알고 있으면 막대 대신 보여준다 */
  title?: ReactNode;
}

/** 제목·금액·등락 세 줄 (종목 시세 요약, 내 자산 요약) */
export function PriceSummarySkeleton({ title }: PriceSummarySkeletonProps) {
  return (
    <div className="flex flex-col gap-1">
      {title ?? (
        <div className="flex h-5 items-center">
          <Skeleton className="h-4 w-25.5" />
        </div>
      )}
      <div className="flex h-9 items-center">
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="flex h-5 items-center">
        <Skeleton className="h-4 w-30.25" />
      </div>
    </div>
  );
}

/** 요약 상자 안의 한 줄 (현금, 보유 수량 등) */
export function SummaryRowSkeleton() {
  return (
    <div className="flex h-5.5 w-full items-center justify-between gap-2">
      <Skeleton className="h-4 w-12.25" />
      <Skeleton className="h-4 w-25.5" />
    </div>
  );
}
