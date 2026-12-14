import Badge from '@/components/ui/Badge';
import StockAvatar from '@/components/stock/StockAvatar';
import { cn } from '@/utils/cn';
import DemoChangeRate from './DemoChangeRate';
import DemoNumber from './DemoNumber';
import { DEMO_BASE_PRICE, DEMO_JIHOON_PRICE, DEMO_MINJUN_PRICE } from './demoPrice';

interface DemoBoardProps {
  /** 서연제약 현재가 (데모에서 움직이는 종목) */
  price: number;
  /** 바뀔 때마다 서연제약 가격이 한 번 반짝인다 */
  flashKey: number;
}

interface BoardRow {
  name: string;
  intro: string;
  color: number;
  price: number;
  basePrice: number;
  isMoving?: boolean;
}

// 시장 화면 종목 목록 모양 (링크 없음)
function DemoBoard({ price, flashKey }: DemoBoardProps) {
  const rows: BoardRow[] = [
    {
      name: '민준전자',
      intro: '반드시 합격한다아!!!',
      color: 6,
      price: DEMO_MINJUN_PRICE,
      basePrice: DEMO_BASE_PRICE,
    },
    {
      name: '서연제약',
      intro: '나는 지지 않아 ㅋ',
      color: 1,
      price,
      basePrice: DEMO_BASE_PRICE,
      isMoving: true,
    },
    {
      name: '지훈바이오',
      intro: '돈 버는 일상',
      color: 5,
      price: DEMO_JIHOON_PRICE,
      basePrice: DEMO_BASE_PRICE,
    },
  ];

  return (
    <section className="px-6 pb-4">
      <div className="flex h-6 items-center justify-between">
        <h2 className="text-heading3 text-grey-8">우리끼리 코스피</h2>
        <Badge>D-3</Badge>
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {rows.map((row) => {
          const change = row.price - row.basePrice;
          return (
            <li key={row.name} className="flex h-13.5 items-center gap-2 rounded px-1">
              <StockAvatar name={row.name} color={row.color} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.75">
                <p className="truncate text-title4 text-grey-8">{row.name}</p>
                <p className="truncate text-body3 text-grey-6">{row.intro}</p>
              </div>
              <div className="flex min-w-15 shrink-0 flex-col items-end gap-1">
                <span
                  key={row.isMoving ? flashKey : undefined}
                  className={cn(
                    'origin-right text-title2-5 text-grey-8',
                    row.isMoving &&
                      flashKey > 0 &&
                      'animate-landing-flash motion-reduce:animate-none',
                  )}
                >
                  <DemoNumber value={row.price} suffix="원" />
                </span>
                <DemoChangeRate
                  change={change}
                  changeRate={(change / row.basePrice) * 100}
                  className="gap-1 text-body2-5"
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default DemoBoard;
