import NumberFlow, { continuous, type Format } from '@number-flow/react';
import { DEMO_PRICE_DURATION } from './demoPrice';

const TIMING: EffectTiming = { duration: DEMO_PRICE_DURATION, easing: 'ease-in-out' };
// 바뀌지 않는 아랫자리도 중간 숫자를 지나며 같이 굴러가게 한다
const PLUGINS = [continuous];

interface DemoNumberProps {
  value: number;
  format?: Format;
  suffix?: string;
  className?: string;
}

// 값이 바뀌면 자리마다 숫자가 굴러간다 (그래프가 그려지는 시간과 같게)
function DemoNumber({ value, format, suffix, className }: DemoNumberProps) {
  return (
    <NumberFlow
      value={value}
      locales="ko-KR"
      format={format}
      suffix={suffix}
      transformTiming={TIMING}
      plugins={PLUGINS}
      className={className}
    />
  );
}

export default DemoNumber;
