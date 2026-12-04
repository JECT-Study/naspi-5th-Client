import mascot2x from '@/assets/images/mascot@2x.png';
import mascot3x from '@/assets/images/mascot@3x.png';
import { cn } from '@/utils/cn';

// 빈 화면 안내와 리그 결과의 내 순위에 쓴다. 오류 안내는 ErrorIllustration
function MascotIllustration({ className }: { className?: string }) {
  return (
    <img
      src={mascot2x}
      srcSet={`${mascot2x} 2x, ${mascot3x} 3x`}
      alt=""
      width={150}
      height={161}
      className={cn('h-40.25 w-37.5 shrink-0', className)}
    />
  );
}

export default MascotIllustration;
