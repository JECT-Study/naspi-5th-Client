import Skeleton from '@/components/ui/Skeleton';

// 카드마다 글자 길이만 다르다 (시안 크기)
const VARIANTS = {
  /** 시장의 종목, 대기 중인 주문 */
  stock: { sub: 'h-3 w-40', right: ['h-4 w-11.75', 'h-3 w-8'] },
  /** 보유 주식 */
  holding: { sub: 'h-3 w-12', right: ['h-4 w-16', 'h-3 w-22'] },
  completedOrder: { sub: 'h-3 w-21.25', right: ['h-5 w-22.5'] },
  /** 대기실 참여자 */
  member: { sub: 'h-3 w-40', right: ['h-4 w-12'] },
};

interface StockRowSkeletonProps {
  variant: keyof typeof VARIANTS;
  count?: number;
}

// 종목 프로필이 있는 줄의 스켈레톤. 줄 사이 간격은 감싼 쪽이 준다
function StockRowSkeleton({ variant, count = 1 }: StockRowSkeletonProps) {
  const { sub, right } = VARIANTS[variant];
  return Array.from({ length: count }, (_, index) => (
    <div key={index} className="flex h-13.5 items-center gap-2 rounded px-1">
      <Skeleton className="size-9" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-30" />
        <Skeleton className={sub} />
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        {right.map((size) => (
          <Skeleton key={size} className={size} />
        ))}
      </div>
    </div>
  ));
}

export default StockRowSkeleton;
