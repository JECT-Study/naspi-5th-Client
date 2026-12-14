import mascot from '@/assets/images/mascot.png';
import { cn } from '@/utils/cn';

// 마스코트 셋이 왼쪽부터 0.15초씩 늦게 뛴다 (기획 데모)
const HOP_DELAYS = ['[animation-delay:0s]', '[animation-delay:0.15s]', '[animation-delay:0.3s]'];

interface DemoWritingCardProps {
  /** 보이는 동안만 움직인다. 보일 때마다 왼쪽부터 다시 시작하게 */
  animates: boolean;
  className?: string;
}

// AI가 기사를 쓰는 동안 시세판 위를 흐리게 덮는다
function DemoWritingCard({ animates, className }: DemoWritingCardProps) {
  return (
    <div
      className={cn(
        'flex w-80 flex-col items-center gap-1.75 rounded-lg bg-white/20 px-2.5 pt-9 pb-6 backdrop-blur-[2px]',
        className,
      )}
    >
      <div className="flex h-12 items-end">
        {HOP_DELAYS.map((delay, index) => (
          <img
            key={index}
            src={mascot}
            alt=""
            className={cn(
              'size-12 origin-bottom object-contain',
              animates && 'animate-landing-hop motion-reduce:animate-none',
              delay,
            )}
          />
        ))}
      </div>
      <p className="zoom-[calc(8/9)] text-title4 text-grey-8">AI가 기사로 쓰는 중</p>
    </div>
  );
}

export default DemoWritingCard;
