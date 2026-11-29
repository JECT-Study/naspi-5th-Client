import { cn } from '@/utils/cn';

// 상단 탭 모양 (시안 LeagueTab·Tab·StockTab: 칸 개수만 다르고 모양은 같다). 선택 표시는 TabIndicator

/** 탭 줄 (role="tablist"나 nav에 붙인다) */
export const TAB_LIST_CLASS = 'flex h-10 shrink-0 bg-white';

/** 탭 한 칸 */
export const getTabClassName = (isActive: boolean) =>
  cn(
    'relative flex flex-1 items-end justify-center pb-2',
    isActive ? 'text-title4 text-ns-blue' : 'text-title4-5 text-grey-6',
  );
