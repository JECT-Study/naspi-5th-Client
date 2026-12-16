import { cn } from '@/utils/cn';

interface SkeletonProps {
  /** 크기. 사진·차트처럼 막대가 아닌 자리는 모양·색도 준다 */
  className: string;
}

// 불러오는 동안 글자·사진 자리를 채우는 막대 (시안 스켈레톤). 제목(h1) 안에도 넣을 수 있게 span으로 그린다
function Skeleton({ className }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'block shrink-0 animate-pulse rounded-full bg-grey-2 motion-reduce:animate-none',
        className,
      )}
    />
  );
}

export default Skeleton;
