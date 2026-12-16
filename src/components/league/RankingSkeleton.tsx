import Skeleton from '@/components/ui/Skeleton';

// 일일 랭킹과 리그 결과가 같이 쓴다

/** 맨 위 날짜와 내 순위·수익률 */
export function MyRankSkeleton() {
  return (
    <section className="flex flex-col items-center gap-1 px-6 pt-5 pb-3">
      <div className="flex h-5 items-center">
        <Skeleton className="h-3 w-40" />
      </div>
      <div className="flex h-12 items-center">
        <div className="flex items-end gap-2.5">
          <Skeleton className="h-9 w-16.5 rounded-xl" />
          <Skeleton className="h-3 w-8" />
        </div>
      </div>
    </section>
  );
}

/** 순위 목록 */
export function RankingRowsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 7 }, (_, index) => (
        <div key={index} className="flex h-13.5 items-center gap-2 rounded px-1">
          <Skeleton className="size-9 rounded-md" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-12" />
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <Skeleton className="h-4 w-30" />
            <Skeleton className="h-3 w-8" />
          </div>
        </div>
      ))}
    </div>
  );
}
