import mascot from '@/assets/images/mascot.png';
import { cn } from '@/utils/cn';

// 빈 화면 안내와 내 순위 옆에 쓴다. 오류 안내는 ErrorIllustration
function MascotIllustration({ className }: { className?: string }) {
  return <img src={mascot} alt="" className={cn('size-50 shrink-0 object-contain', className)} />;
}

export default MascotIllustration;
