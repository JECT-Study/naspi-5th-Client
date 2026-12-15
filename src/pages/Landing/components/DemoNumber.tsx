import NumberFlow, { continuous, type Format, type Plugin } from '@number-flow/react';
import { DEMO_PRICE_DURATION } from './demoPrice';

const TIMING: EffectTiming = { duration: DEMO_PRICE_DURATION, easing: 'ease-in-out' };

// continuous는 안 바뀌는 아랫자리를 모두 한 바퀴씩만 돌려 11,111 → 12,222처럼 같은 숫자로 보인다
// 아랫자리일수록 더 돌려(끝자리부터 3·2·1바퀴) 계기판처럼 보이게 한다. 더 돌리면 화면 주사율보다 빨라 깜빡여 보인다
const createRollingPlugin = (lastPosition: number): Plugin => ({
  onUpdate: continuous.onUpdate,
  getDelta: (value, previousValue, digit) => {
    const lap = continuous.getDelta?.(value, previousValue, digit);
    return lap ? lap * Math.max(1, 3 - (digit.pos - lastPosition)) : undefined;
  },
});
const INTEGER_PLUGINS = [createRollingPlugin(0)];
const ONE_DECIMAL_PLUGINS = [createRollingPlugin(-1)];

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
      plugins={format?.maximumFractionDigits ? ONE_DECIMAL_PLUGINS : INTEGER_PLUGINS}
      className={className}
    />
  );
}

export default DemoNumber;
