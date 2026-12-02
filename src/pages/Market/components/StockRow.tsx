import { Link } from 'react-router';
import type { Stock } from '@/apis/domains/stock/stock.types';
import ChangeRate from '@/components/stock/ChangeRate';
import StockAvatar from '@/components/stock/StockAvatar';
import { formatNumber } from '@/utils/format';

interface StockRowProps {
  stock: Stock;
  /** 종목 차트 경로 */
  to: string;
}

function StockRow({ stock, to }: StockRowProps) {
  return (
    <Link to={to} className="flex h-13.5 items-center gap-2 rounded px-1">
      <StockAvatar name={stock.name} color={stock.color} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.75">
        <p className="truncate text-title4 text-grey-8">{stock.name}</p>
        <p className="truncate text-body3 text-grey-6">{stock.description}</p>
      </div>
      <div className="flex min-w-15 shrink-0 flex-col items-end gap-1">
        <span className="text-title2-5 text-grey-8">{formatNumber(stock.price)}원</span>
        <ChangeRate
          change={stock.change}
          changeRate={stock.changeRate}
          className="gap-1 text-body2-5"
        />
      </div>
    </Link>
  );
}

export default StockRow;
