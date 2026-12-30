import ServiceLogo from '@/components/ui/ServiceLogo';

interface LandingHeaderProps {
  onLogoClick: () => void;
  onGameClick: () => void;
  onFaqClick: () => void;
  onStartClick: () => void;
}

const MENU_CLASS = 'min-h-11 text-title4-5 text-[#364657] hover:text-[#007ab8]';

// 랜딩 상단바 (시안 랜딩2 768:8190). 스크롤해도 위에 고정 (사용자 결정 12/30)
function LandingHeader({ onLogoClick, onGameClick, onFaqClick, onStartClick }: LandingHeaderProps) {
  return (
    <header className="flex h-16.25 shrink-0 items-center gap-4.5 bg-sub-blue-2 px-5">
      <button type="button" aria-label="맨 위로" onClick={onLogoClick}>
        <ServiceLogo className="h-8.25 w-20.25" />
      </button>
      <nav className="ml-auto flex gap-4.75">
        <button type="button" className={MENU_CLASS} onClick={onGameClick}>
          게임 방법
        </button>
        <button type="button" className={MENU_CLASS} onClick={onFaqClick}>
          FAQ
        </button>
      </nav>
      <button
        type="button"
        className="min-h-9.75 rounded-full bg-grey-8 px-4 pt-2.25 pb-2 text-title4-5 text-white hover:bg-grey-6"
        onClick={onStartClick}
      >
        시작하기
      </button>
    </header>
  );
}

export default LandingHeader;
