import { getPriceColorClass } from '@/components/stock/priceColor';
import DemoNumber from './DemoNumber';
import { RATE_FORMAT, SIGNED_FORMAT } from './demoNumberFormat';
import { getDemoProfit, getDemoProfitRate, getDemoTotalAsset } from './demoPrice';

interface DemoAssetProps {
  /** 서연제약 현재가. 오르면 김서연의 자산도 같이 오른다 */
  price: number;
}

// 시세판 위 내 자산 요약 (시안 '카드 전부 없는 화면'). 카드가 있는 장면에서는 카드에 가려진다
function DemoAsset({ price }: DemoAssetProps) {
  const profit = getDemoProfit(price);
  return (
    <section className="flex flex-col gap-1 px-6">
      <h2 className="text-title3 text-grey-8">김서연님의 자산</h2>
      <p className="text-heading1 text-grey-8">
        <DemoNumber value={getDemoTotalAsset(price)} suffix="원" />
      </p>
      <p className="text-body1-5 text-grey-6">
        시작보다{' '}
        <span className={getPriceColorClass(profit)}>
          <DemoNumber value={profit} format={SIGNED_FORMAT} suffix="원" /> (
          <DemoNumber value={Math.abs(getDemoProfitRate(price))} format={RATE_FORMAT} suffix="%" />)
        </span>
      </p>
    </section>
  );
}

export default DemoAsset;
