import type { Ref } from 'react';
import type { StockDetail } from '@/apis/domains/stock/stock.types';
import { getPriceColorClass } from '@/components/stock/priceColor';
import { formatNumber, formatRate, formatSignedNumber } from '@/utils/format';

interface StockSummaryProps {
  stock: StockDetail;
  /** 리그 일차. 1일차는 기준가가 공모가라서 "시작보다", 이후는 "어제보다" */
  day: number | undefined;
  /** 등락 줄("어제보다 …"). 이 줄이 스크롤로 다 가려지면 상단바가 축소 상태로 바뀐다 */
  changeRef?: Ref<HTMLParagraphElement>;
}

// 위 여백은 스크롤 영역 위 여백(8)을 합친 값 (StockLayout)
function StockSummary({ stock, day, changeRef }: StockSummaryProps) {
  return (
    <section className="flex flex-col gap-1 px-6 pt-7 pb-5">
      <h2 className="text-title3 text-grey-8">{stock.ownerName}님의 종목</h2>
      <p className="text-heading1 text-grey-8">{formatNumber(stock.price)}원</p>
      <p ref={changeRef} className="text-body1-5 text-grey-6">
        {day === 1 ? '시작보다' : '어제보다'}{' '}
        <span className={getPriceColorClass(stock.change)}>
          {formatSignedNumber(stock.change)}원 ({formatRate(stock.changeRate)})
        </span>
      </p>
    </section>
  );
}

export default StockSummary;
