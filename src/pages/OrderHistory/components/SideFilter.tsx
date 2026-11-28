import type { OrderSide } from '@/apis/domains/order/order.types';
import { cn } from '@/utils/cn';

export type SideFilterValue = OrderSide | 'ALL';

const OPTIONS: { value: SideFilterValue; label: string }[] = [
  { value: 'ALL', label: '전체' },
  { value: 'BUY', label: '매수' },
  { value: 'SELL', label: '매도' },
];

interface SideFilterProps {
  value: SideFilterValue;
  onChange: (value: SideFilterValue) => void;
}

// 완료된 주문 매매 구분 필터 (주문 내역 2, 기본은 전체)
// 시안 BoxButton: 사이 8, 여백 6·10, 모서리 8, Title4.5
// - 선택: SubBlue1 바탕 + NSBlue 글자 / 미선택: 흰색 + Grey/2 테두리(크기 안쪽) + Grey/5 글자
//   테두리가 크기 안쪽이라 모두 1px 테두리를 두고(선택은 투명) 여백을 1씩 줄여 크기를 맞춘다
function SideFilter({ value, onChange }: SideFilterProps) {
  return (
    <div role="group" aria-label="매매 구분" className="flex gap-2">
      {OPTIONS.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            className={cn(
              'rounded-lg border px-2.25 py-1.25 text-title4-5',
              isSelected
                ? 'border-transparent bg-sub-blue-1 text-ns-blue'
                : 'border-grey-2 bg-white text-grey-5',
            )}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default SideFilter;
