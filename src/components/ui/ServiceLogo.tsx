import logoText from '@/assets/images/logo-text.svg';
import logo from '@/assets/images/logo.png';
import { cn } from '@/utils/cn';

const SIZES = {
  sm: { symbol: 'size-6', text: 'h-5' },
  md: { symbol: 'size-8', text: 'h-6' },
};

function ServiceLogo({ size = 'sm' }: { size?: keyof typeof SIZES }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <img src={logo} alt="" className={cn('rounded-[25%]', SIZES[size].symbol)} />
      <img src={logoText} alt="naspi" className={SIZES[size].text} />
    </div>
  );
}

export default ServiceLogo;
