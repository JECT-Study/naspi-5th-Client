import { useId, useState } from 'react';
import alarmClock from '@/assets/images/landing/alarm-clock.jpg';
import Chip from '@/components/ui/Chip';
import { TriangleDownIcon, TriangleUpIcon } from '@/components/ui/icons';
import { cn } from '@/utils/cn';
import PostSample from './PostSample';
import { SampleCommentButton, SampleCommentRow } from './SampleComment';
import { SAMPLE_CARD_CLASS } from './sampleStyles';

// 01 공시 (시안 768:8287)
export function PostStepSample() {
  return (
    <div data-scene="post" className={cn(SAMPLE_CARD_CLASS, 'px-2.25 pt-2.25 pb-2.5')}>
      <PostSample />
    </div>
  );
}

// 02 AI 뉴스 (시안 768:8345): 공시 → 이어지는 선 → 뉴스 카드
export function NewsStepSample() {
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const commentId = useId();

  return (
    <div data-scene="news" className="flex w-full max-w-105 flex-col">
      <div data-anim="source" className="flex items-center gap-3">
        <img src={alarmClock} alt="" className="size-12.5 shrink-0 rounded-full object-cover" />
        <div className="flex min-w-0 flex-1 flex-col gap-[2.68px] pt-[1.5px]">
          <p className="text-title3 text-grey-5">민지전자 · 공시</p>
          <p className="text-heading4 text-grey-8">늦잠으로 1교시 결석</p>
        </div>
      </div>
      <div className="relative h-[33px] w-12.5" aria-hidden>
        <i
          data-anim="thread"
          className="absolute top-[5%] bottom-[5%] left-6 w-0.5 bg-linear-to-b from-[#def3ff] to-[#4fc1f4]"
        />
      </div>
      <div data-anim="card" className={cn(SAMPLE_CARD_CLASS, 'p-2.25')}>
        <div className="flex flex-col gap-2 bg-white p-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <p className="text-button3-5 text-grey-6">뉴스</p>
              <Chip kind="AI" />
            </div>
            <Chip kind="BEARISH" />
          </div>
          <div className="flex items-center gap-1.5">
            <p className="min-w-0 flex-1 text-title4 text-grey-8">민지전자, 1교시 임시 휴업</p>
            <span className="text-body3 text-grey-6">1분 전</span>
          </div>
          <p className="text-body1 text-grey-8">
            대표가 한 시간 늦게 눈을 떴다. 첫 수업은 꿈에서 들은 것으로 알려졌다.
          </p>
          <div className="flex">
            <SampleCommentButton
              label="뉴스 댓글 1개"
              commentId={commentId}
              isOpen={isCommentOpen}
              onToggle={() => setIsCommentOpen((open) => !open)}
            />
          </div>
        </div>
        <SampleCommentRow
          id={commentId}
          isOpen={isCommentOpen}
          authorName="준영"
          content="내일 첫 수업은 오후라서 다행이네요."
        />
      </div>
    </div>
  );
}

// [오름, 꼬리 위, 꼬리 아래, 몸통 위, 몸통 아래] (그래프 영역 위·아래에서 %)
type Candle = [boolean, number, number, number, number];
const CANDLES: Candle[] = [
  [true, 25, 66.68, 28.2, 69.24],
  [false, 26.92, 64.11, 28.2, 66.04],
  [true, 28.84, 63.47, 30.76, 66.04],
  [true, 21.79, 67.97, 25, 69.24],
  [false, 23.07, 68.6, 25, 71.16],
  [true, 24.36, 69.24, 26.28, 71.17],
  [false, 25, 67.32, 26.28, 69.24],
  [false, 29.49, 47.44, 30.76, 51.29],
  [false, 44.23, 37.83, 48.72, 41.04],
  [true, 52.56, 36.55, 55.76, 41.04],
  [false, 53.84, 25.66, 55.76, 30.14],
  [false, 65.38, 17.96, 69.87, 21.81],
  [true, 70.51, 19.88, 72.43, 21.81],
  [true, 66.02, 24.37, 68.59, 27.57],
  [false, 65.38, 22.45, 68.59, 25.65],
  [false, 71.79, 13.47, 74.35, 17.32],
  [false, 79.48, 7.7, 82.69, 10.91],
  [true, 79.48, 9.63, 81.41, 10.91],
  [false, 76.92, 12.83, 81.41, 16.68],
];

// 가격 눈금 (9,000 줄은 시안에서 글자가 투명이라 선만 그린다)
const PRICE_TICKS = [
  { top: '30.76%', label: '10,000' },
  { top: '62.81%', label: '9,500' },
  { top: '94.87%', label: null },
];

const TIME_LABELS = ['09:00', '10:00', '11:00', '12:00'];

// 03 투자 (시안 768:8394): 그림으로 그린 예시 차트 (실제 차트 라이브러리 아님)
export function TradeStepSample() {
  return (
    <div
      data-scene="trade"
      className="w-full max-w-105 overflow-hidden rounded-[20px] border border-[#e6edf3] bg-white shadow-[0_6px_14px_-6px_#18274b1f,0_10px_32px_-4px_#18274b1a]"
    >
      <div className="flex flex-col gap-1 px-6 pt-5 pb-2.5">
        <p className="text-title3 text-grey-8">민지전자</p>
        <p className="text-heading1 text-grey-8">9,180원</p>
        <p className="text-body1-5 text-grey-6">
          어제보다 <span className="text-ns-sell">−820원 (8.2%)</span>
        </p>
      </div>
      <div className="flex flex-col items-center gap-2.25 pr-17.5 pb-4.5 pl-6">
        <div
          role="img"
          aria-label="민지전자 주가 예시. 오전 10시 10분에 AI 뉴스가 나온 뒤 주가가 10,000원에서 9,180원으로 하락했어요."
          className="relative h-[152px] w-full border-b border-grey-2"
        >
          {PRICE_TICKS.map(({ top, label }) => (
            <span
              key={top}
              className="absolute inset-x-0 border-t border-[#eff2f6]"
              style={{ top }}
            >
              {label && (
                <span className="absolute top-[-7px] left-[calc(100%+10px)] -translate-y-1/2 text-[11px] leading-none text-[#637286]">
                  {label}
                </span>
              )}
            </span>
          ))}
          <div data-anim="candles" className="absolute inset-0 flex">
            {CANDLES.map(([isRise, wickTop, wickBottom, bodyTop, bodyBottom], index) => {
              const color = isRise ? 'bg-ns-buy' : 'bg-ns-sell';
              return (
                <span key={index} className="relative h-full flex-1">
                  <span
                    className={cn('absolute left-1/2 w-[1.25px] -translate-x-1/2', color)}
                    style={{ top: `${wickTop}%`, bottom: `${wickBottom}%` }}
                  />
                  <span
                    className={cn('absolute inset-x-[19%] rounded-[1px]', color)}
                    style={{ top: `${bodyTop}%`, bottom: `${bodyBottom}%` }}
                  />
                </span>
              );
            })}
          </div>
          <span
            data-anim="news-point"
            className="absolute top-0 left-[25.26%] rounded-[7px] bg-[#e1f5ff] px-2 py-0.75 text-button3-5 leading-4 text-[#006ca6] after:absolute after:top-full after:left-[31px] after:border-5 after:border-transparent after:border-t-[#e1f5ff]"
          >
            AI 뉴스 발행
          </span>
          <span
            data-anim="price-line"
            className="absolute inset-x-0 top-[83.62%] border-t border-dashed border-ns-sell"
          >
            <span className="absolute top-[-10.5px] left-[calc(100%+4px)] min-w-10.75 rounded-[5px] bg-ns-sell px-[7px] py-[5px] text-center text-[11px] leading-none font-bold text-white">
              9,180
            </span>
          </span>
        </div>
        <div className="relative h-4 w-[95%]" aria-hidden>
          {TIME_LABELS.map((label, index) => (
            <span
              key={label}
              className="absolute top-0 -translate-x-1/2 text-body3 text-[#637286]"
              style={{ left: `${(index / (TIME_LABELS.length - 1)) * 100}%` }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// 3위는 시안(103,800원 3.8%)과 달리 손해로 둠: 셋 다 오르면 모두 버는 게임처럼 보여서 (사용자 결정 12/30)
const RANKS = [
  { rank: 1, name: '지우', stock: '지우식품', total: '128,400원', rate: '28.4%', isLoss: false },
  { rank: 2, name: '민지', stock: '민지전자', total: '117,200원', rate: '17.2%', isLoss: false },
  { rank: 3, name: '준영', stock: '준영건설', total: '76,300원', rate: '23.7%', isLoss: true },
];

// 04 순위 (시안 768:8501)
export function FinaleStepSample() {
  return (
    <div data-scene="finale" className={cn(SAMPLE_CARD_CLASS, 'border-sub-blue-2 px-4 py-5.25')}>
      <div className="flex flex-col gap-4">
        <p className="text-title3 text-grey-8">최종 순위</p>
        <ol className="flex flex-col gap-2">
          {RANKS.map(({ rank, name, stock, total, rate, isLoss }) => (
            <li
              key={rank}
              data-anim="rank-row"
              className="flex h-13.5 items-center gap-6 rounded-sm pr-1 pl-2"
            >
              <span className="text-title2-5 text-grey-8">{rank}위</span>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <div className="flex min-w-0 flex-1 flex-col gap-0.75">
                  <p className="text-title4 text-grey-8">{name}</p>
                  <p className="text-body3 text-grey-7">{stock}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <p data-anim="total" className="text-title2-5 text-grey-8">
                    {total}
                  </p>
                  <p
                    className={cn(
                      'flex items-center gap-1 text-body2-5',
                      isLoss ? 'text-ns-sell' : 'text-ns-buy',
                    )}
                  >
                    {isLoss ? <TriangleDownIcon /> : <TriangleUpIcon />}
                    {rate}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
