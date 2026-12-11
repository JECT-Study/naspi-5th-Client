import type { Sentiment } from '@/apis/domains/news/news.types';
import { cn } from '@/utils/cn';

type ChipKind = Sentiment | 'AI' | 'REPORT';

// 시안 Chip (160:9610). 호재·악재 색은 시안과 반대로 호재 빨강, 악재 파랑 (시세 색과 맞춤, 사용자 결정 12/11)
const CHIPS: Record<ChipKind, { label: string; className: string }> = {
  BULLISH: { label: '호재', className: 'bg-sub-buy-1 text-ns-buy' },
  BEARISH: { label: '악재', className: 'bg-sub-sell-1 text-ns-sell' },
  AI: { label: 'AI 공시브리핑', className: 'bg-grey-2 text-grey-6' },
  // 시안 피드는 "종목제보", 뉴스 상세는 "친구 제보" → 친구 제보로 통일 (11/26 결정)
  REPORT: { label: '친구 제보', className: 'bg-grey-2 text-grey-6' },
};

interface ChipProps {
  /** 뉴스 감정(호재·악재) 또는 뉴스 종류(AI 공시브리핑·친구 제보) */
  kind: ChipKind;
  className?: string;
}

// 뉴스의 호재·악재, 뉴스 종류 표시 (피드·종목 정보 뉴스 카드, 뉴스 상세, 관련 뉴스)
function Chip({ kind, className }: ChipProps) {
  const chip = CHIPS[kind];
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-[10px] px-2 py-px text-caption1',
        chip.className,
        className,
      )}
    >
      {chip.label}
    </span>
  );
}

export default Chip;
