import Chip from '@/components/ui/Chip';
import { cn } from '@/utils/cn';
import { DEMO_CARD_CLASS, DEMO_CARD_CONTENT_CLASS } from './demoCardStyles';

// 피드 뉴스 카드 모양을 그대로 줄여 쓴다 (시안)
function DemoNewsCard({ className }: { className?: string }) {
  return (
    <div className={cn(DEMO_CARD_CLASS, className)}>
      <div className={cn(DEMO_CARD_CONTENT_CLASS, 'flex flex-col gap-2 p-3')}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-button3-5 text-grey-6">뉴스</span>
            <div className="flex min-w-0 items-center gap-0.5">
              <span className="flex items-center gap-0.5 text-button3 text-grey-6">
                <span className="underline">서연제약</span>
                <span>&gt;</span>
              </span>
              <Chip kind="AI" />
            </div>
          </div>
          <Chip kind="BULLISH" />
        </div>
        <div className="flex items-center justify-between gap-0.5">
          <p className="truncate text-title4 text-grey-8">
            서연제약, “신규 파트너십 협상 돌입 ... 기대감 ↑”
          </p>
          <span className="shrink-0 text-body3 text-grey-6">방금</span>
        </div>
        <p className="line-clamp-1 text-body1 text-grey-8">
          서연제약이 내일 신규 파트너십을 위한 협상에 나선다고 금일 밝혔다.
        </p>
      </div>
    </div>
  );
}

export default DemoNewsCard;
