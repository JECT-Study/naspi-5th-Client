import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

interface LandingCtaButtonProps extends ComponentProps<'button'> {
  variant: 'blue' | 'dark';
}

const VARIANT_CLASS = {
  blue: 'bg-ns-blue text-white shadow-[0_7px_9px_#28aff72b] hover:bg-ns-blue-light hover:text-grey-8',
  dark: 'bg-grey-8 text-white hover:bg-grey-6',
};

// 랜딩 큰 시작 버튼 (시안 Component 4: 1 파랑 = 히어로, 2 검정 = 하단)
function LandingCtaButton({ variant, className, ...props }: LandingCtaButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'min-h-13.5 max-w-60 min-w-40 rounded-full px-12 pt-4 pb-3.75 text-heading3',
        VARIANT_CLASS[variant],
        className,
      )}
      {...props}
    />
  );
}

export default LandingCtaButton;
