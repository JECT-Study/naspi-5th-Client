import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/utils/cn';

interface LeagueCardProps {
  to: string;
  name: string;
  /** 오른쪽 위 배지 (OutlineBadge, ListingBadge) */
  badge: ReactNode;
  /** 아래 줄 왼쪽 */
  meta: string;
  /** 아래 줄 오른쪽 (날짜) */
  date?: string;
  /** default: 진행 중인 리그 / muted: 대기실 */
  tone?: 'default' | 'muted';
}

// 메인 리그 카드 (시안 List/메인). 시안 테두리는 안쪽 선이라 크기를 늘리지 않게 inset 그림자로 그린다
function LeagueCard({ to, name, badge, meta, date, tone = 'default' }: LeagueCardProps) {
  return (
    <Link
      to={to}
      className={cn(
        'flex flex-col gap-1 rounded-md px-4.5 pt-4 pb-3',
        tone === 'default' ? 'bg-white shadow-[inset_0_0_0_1px_var(--color-grey-1)]' : 'bg-grey-0',
      )}
    >
      <div className="flex h-6.5 items-center justify-between gap-1.5">
        <span className="truncate text-title2 text-grey-8">{name}</span>
        {badge}
      </div>
      <div className="flex h-7.5 items-center justify-between gap-2.5 text-body2 text-grey-5">
        <span>{meta}</span>
        {date && <span>{date}</span>}
      </div>
    </Link>
  );
}

/** 테두리 배지: 진행 중인 리그 종료 디데이(D-3), 종료된 리그 최종 순위(2위) */
export function OutlineBadge({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-6.5 min-w-16 shrink-0 items-center justify-center rounded-md border border-ns-blue bg-white px-2">
      <span className="text-title4-t text-ns-blue">{children}</span>
    </span>
  );
}

/** 대기실 내 상장 상태 배지 ("상장 완료" / "상장 대기") */
export function ListingBadge({ isListed }: { isListed: boolean }) {
  return (
    <span className="flex shrink-0 items-center gap-0.75 rounded-md border border-grey-2 bg-white px-2 py-0.5">
      <span className="text-body2 text-grey-6">상장</span>
      <span className={cn('text-title4', isListed ? 'text-ns-blue' : 'text-grey-5')}>
        {isListed ? '완료' : '대기'}
      </span>
    </span>
  );
}

export default LeagueCard;
