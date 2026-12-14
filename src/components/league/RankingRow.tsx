import { formatNumber } from '@/utils/format';
import ChangeRate from '@/components/stock/ChangeRate';

interface RankingRowProps {
  rank: number;
  name: string;
  stockName: string;
  totalAsset: number;
  /** 손익. 등락 방향(색, 삼각형)을 정한다 */
  change: number;
  changeRate: number;
  /** 없으면 누를 수 없는 줄 */
  onClick?: () => void;
}

const ROW_CLASS = 'flex h-13.5 w-full items-center gap-6 rounded pr-1 pl-2 text-left';

// 순위 줄 (리그 결과 최종 순위, 일일 랭킹 전일 순위)
function RankingRow({
  rank,
  name,
  stockName,
  totalAsset,
  change,
  changeRate,
  onClick,
}: RankingRowProps) {
  const content = (
    <>
      {/* 두 자리 순위도 이름 위치가 같도록 폭을 고정하고, 넘치면 왼쪽 여백으로 나간다 */}
      <span className="flex w-5.75 shrink-0 justify-end text-title2-5 whitespace-nowrap text-grey-8">
        {rank}위
      </span>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.75">
          <p className="truncate text-title4 text-grey-8">{name}</p>
          <p className="truncate text-body3 text-grey-6">{stockName}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="text-title2-5 text-grey-8">{formatNumber(totalAsset)}원</span>
          <ChangeRate change={change} changeRate={changeRate} className="gap-1 text-body2-5" />
        </div>
      </div>
    </>
  );

  return onClick ? (
    <button type="button" className={ROW_CLASS} onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className={ROW_CLASS}>{content}</div>
  );
}

export default RankingRow;
