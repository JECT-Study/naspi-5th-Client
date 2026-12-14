import { getPriceColorClass } from '@/components/stock/priceColor';
import { TriangleDownIcon, TriangleUpIcon } from '@/components/ui/icons';
import { cn } from '@/utils/cn';
import DemoNumber from './DemoNumber';
import { RATE_FORMAT } from './demoNumberFormat';

interface DemoChangeRateProps {
  change: number;
  changeRate: number;
  className?: string;
}

// 앱의 ChangeRate(▲ 3.0%)와 같은 모양. 숫자만 굴러간다
function DemoChangeRate({ change, changeRate, className }: DemoChangeRateProps) {
  return (
    <span className={cn('flex items-center gap-0.5', getPriceColorClass(change), className)}>
      {change > 0 && <TriangleUpIcon />}
      {change < 0 && <TriangleDownIcon />}
      <DemoNumber value={Math.abs(changeRate)} format={RATE_FORMAT} suffix="%" />
    </span>
  );
}

export default DemoChangeRate;
