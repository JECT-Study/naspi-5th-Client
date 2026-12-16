import { Fragment } from 'react';
import { ChevronRightIcon } from '@/components/ui/icons';
import { cn } from '@/utils/cn';

const STEPS = ['1. 근황 한 장', '2. AI 뉴스', '3. 주가'];

interface StepChipsProps {
  /** 켜진 단계까지 (1~3). 0이면 모두 꺼짐 */
  step: number;
  /** 단계가 켜질 때 튀어 오르게 할지 */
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
              className={cn(
                'rounded-lg border px-2.5 py-1.25 transition-colors duration-300',
                isOn
                  ? 'border-ns-blue bg-sub-blue-2 text-title4 text-ns-blue'
                  : 'border-grey-2 bg-white text-title4-5 text-grey-6',
                isOn && animates && 'animate-landing-boing motion-reduce:animate-none',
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
