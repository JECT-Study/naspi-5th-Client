import { Fragment } from 'react';
import { ChevronRightIcon } from '@/components/ui/icons';
import { cn } from '@/utils/cn';

const STEPS = ['1. 근황 한 장', '2. AI 뉴스', '3. 주가'];

interface StepChipsProps {
  /** 켜진 단계까지 (1~3) */
  step: number;
  /** 단계가 켜질 때 튀어 오르게 할지 (처음 화면은 움직이지 않는다) */
  animates: boolean;
}

function StepChips({ step, animates }: StepChipsProps) {
  return (
    <ol className="flex h-8.5 items-center justify-center gap-0.5">
      {STEPS.map((label, index) => {
        const isOn = index < step;
        return (
          <Fragment key={label}>
            {index > 0 && (
              <li aria-hidden="true" className="p-2">
                <ChevronRightIcon className="text-grey-6" />
              </li>
            )}
            <li
              // 켜질 때마다 새로 그려 튀어 오르는 움직임을 다시 시작한다 (1단계는 카드와 함께 시작해 그대로 둔다)
              key={isOn ? 'on' : 'off'}
              className={cn(
                'rounded-lg border px-2.5 py-[5px] transition-colors duration-300',
                isOn
                  ? 'border-ns-blue bg-sub-blue-2 text-title4 text-ns-blue'
                  : 'border-grey-2 bg-white text-title4-5 text-grey-6',
                isOn && animates && index > 0 && 'animate-landing-boing motion-reduce:animate-none',
              )}
            >
              {label}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

export default StepChips;
