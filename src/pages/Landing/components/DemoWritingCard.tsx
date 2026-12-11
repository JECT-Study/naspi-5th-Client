import mascot from '@/assets/images/mascot.png';
import { cn } from '@/utils/cn';

// 마스코트 셋이 차례로 콩콩 뛴다 (가운데 큰 마스코트부터)
const MASCOTS = [
  { size: 'size-12', delay: '[animation-delay:0s]' },
  { size: 'size-8.5', delay: '[animation-delay:0.15s]' },
  { size: 'size-8.5', delay: '[animation-delay:0.3s]' },
];

// AI가 기사를 쓰는 동안 시세판 위를 흐리게 덮는다
function DemoWritingCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex w-80 flex-col items-center gap-[7px] rounded-lg bg-white/20 px-2.5 pt-9 pb-6 backdrop-blur-[2px]',
        className,
      )}
    >
      <div className="flex h-12 items-center gap-2.5">
        {MASCOTS.map(({ size, delay }, index) => (
          <img
            key={index}
            src={mascot}
            alt=""
            className={cn(
              'origin-bottom animate-landing-hop object-contain motion-reduce:animate-none',
              size,
              delay,
            )}
          />
        ))}
      </div>
      <p className="[zoom:0.8889] text-title4 text-grey-8">AI가 기사로 쓰는 중</p>
    </div>
  );
}

export default DemoWritingCard;
