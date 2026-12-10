import logoText from '@/assets/images/logo-text.svg';
import { cn } from '@/utils/cn';

function ServiceLogo({ className }: { className?: string }) {
  return <img src={logoText} alt="naspi" className={cn('h-7 w-17 shrink-0', className)} />;
}

export default ServiceLogo;
