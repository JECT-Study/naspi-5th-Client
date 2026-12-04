import type { ReactNode } from 'react';
import MascotIllustration from '@/components/ui/MascotIllustration';

interface LeagueEmptyStateProps {
  message: ReactNode;
  /** 문구 아래 버튼 묶음 (진행 중인 리그 탭에만 있음) */
  actions?: ReactNode;
}

// 메인 탭의 리그 없음 안내 (시안 '진행 중인 리그 없음 안내', 종료된 리그 빈 상태도 같은 틀)
function LeagueEmptyState({ message, actions }: LeagueEmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4.5 py-5">
      <div className="flex flex-col items-center gap-4.5">
        <div className="py-5">
          <MascotIllustration />
        </div>
        <p className="text-center text-body1-5 text-grey-7">{message}</p>
      </div>
      {actions && <div className="flex w-full max-w-81 flex-col gap-2">{actions}</div>}
    </div>
  );
}

export default LeagueEmptyState;
