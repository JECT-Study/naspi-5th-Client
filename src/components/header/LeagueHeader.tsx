import { Link } from 'react-router';
import logo from '@/assets/images/logo.png';
import { cn } from '@/utils/cn';
import Dropdown, { type DropdownItem } from '@/components/ui/Dropdown';
import GnbMenuButton from './GnbMenuButton';
import { HEADER_CLASS, HEADER_ICON_BUTTON_CLASS, HEADER_TITLE_CLASS } from './headerStyles';
import { MoreIcon } from '@/components/ui/icons';
import Skeleton from '@/components/ui/Skeleton';

interface LeagueHeaderProps {
  /** undefined면 불러오는 중 */
  leagueName: string | undefined;
  /** 점 3개 메뉴 (대기실 메뉴). 화면설계서에는 대기실에만 있다 */
  menu?: { label: string; items: DropdownItem[] };
}

// Depth 2 상단바 (화면설계서 공통 4-2, 시안 Header Depth2)
// 로고(누르면 메인) + 리그 이름, 오른쪽에 점 3개 메뉴(있을 때)와 햄버거
// 대기실, 리그(피드/시장/내 자산/랭킹), 리그 결과에서 쓴다
function LeagueHeader({ leagueName, menu }: LeagueHeaderProps) {
  return (
    <header className={cn(HEADER_CLASS, 'px-2')}>
      <Link to="/leagues" aria-label="메인으로 이동" className="shrink-0 pl-3">
        <img src={logo} alt="" width={28} height={28} className="size-7 rounded-md" />
      </Link>
      <h1 className={cn(HEADER_TITLE_CLASS, 'ml-2.5 min-w-0 flex-1')}>
        {leagueName ?? <Skeleton className="h-5 w-26.5" />}
      </h1>
      {menu && (
        <Dropdown
          label={menu.label}
          icon={<MoreIcon className="text-grey-6" />}
          buttonClassName={HEADER_ICON_BUTTON_CLASS}
          items={menu.items}
        />
      )}
      <GnbMenuButton />
    </header>
  );
}

export default LeagueHeader;
