import { Fragment, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { cn } from '@/utils/cn';
import { useStepAnimations } from './useStepAnimations';
import { FinaleStepSample, NewsStepSample, PostStepSample, TradeStepSample } from './StepSamples';

interface Step {
  id: string;
  number: string;
  label: string;
  title: ReactNode;
  description: [string, string];
  sample: ReactNode;
  sectionClass: string;
  // 03·04는 시안에서 번호·제목·설명 색이 다르다
  colors?: { number: string; title: string; highlight: string; description: string };
}

const STEPS: Step[] = [
  {
    id: 'landing-post',
    number: '01',
    label: '공시',
    title: (
      <>
        오늘의 일상, <em>공시</em>로 올려요
      </>
    ),
    description: ['오늘 있었던 일을 공시로 올려서', '친구들에게 공유해요.'],
    sample: <PostStepSample />,
    sectionClass: 'py-8',
  },
  {
    id: 'landing-news',
    number: '02',
    label: 'AI 뉴스',
    title: (
      <>
        <em>뉴스</em>가 주가를 바꿔요
      </>
    ),
    description: [
      'AI가 내 공시를 바탕으로 기사를 발행해요.',
      '기사 내용에 따라 내 주가가 오르내려요.',
    ],
    sample: <NewsStepSample />,
    sectionClass: 'bg-linear-to-b from-white to-sub-blue-2 py-14',
  },
  {
    id: 'landing-trade',
    number: '03',
    label: '투자',
    title: (
      <>
        친구 <em>주식</em>을 사고팔아요
      </>
    ),
    description: [
      '뉴스와 주가를 보고 투자할 종목을 골라요.',
      '친구들도 내 주식을 사고팔 수 있어요.',
    ],
    sample: <TradeStepSample />,
    sectionClass: 'bg-linear-to-b from-sub-blue-2 to-sub-blue-1 py-14',
    colors: {
      number: 'text-[#0088c9]',
      title: 'text-[#101c2c]',
      highlight: '[&_em]:text-[#008ed4]',
      description: 'text-[#495869]',
    },
  },
  {
    id: 'landing-finale',
    number: '04',
    label: '순위',
    title: (
      <>
        일주일 뒤 <em>리그</em>가 끝나요
      </>
    ),
    description: [
      '남은 현금에 보유한 주식의 가치를 더해요.',
      '총자산이 가장 많은 사람이 1등이에요.',
    ],
    sample: <FinaleStepSample />,
    sectionClass: 'bg-linear-to-b from-sub-blue-1 to-white py-14',
    colors: {
      number: 'text-ns-blue',
      title: 'text-grey-7',
      highlight: '[&_em]:text-ns-blue',
      description: 'text-grey-6',
    },
  },
];

const DEFAULT_COLORS = {
  number: 'text-ns-blue',
  title: 'text-grey-8',
  highlight: '[&_em]:text-ns-blue',
  description: 'text-grey-6',
};

const HEADING_CLASS = 'text-[28px] leading-9 font-bold tracking-[-0.08em]';

// 인디케이터 아래 보이는 영역의 가운데 선을 지난 마지막 단계를 현재 단계로 본다
// (인디케이터 바로 아래를 기준으로 하면 다음 단계가 화면 대부분을 차지해도 이전 단계에 머문다)
const useActiveStep = (
  scrollRootRef: RefObject<HTMLElement | null>,
  indicatorRef: RefObject<HTMLElement | null>,
) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const root = scrollRootRef.current;
    if (!root) return;
    const update = () => {
      const indicator = indicatorRef.current;
      if (!indicator) return;
      const top = indicator.getBoundingClientRect().bottom;
      const line = (top + root.getBoundingClientRect().bottom) / 2;
      let next = 0;
      STEPS.forEach((step, index) => {
        const section = document.getElementById(step.id);
        if (section && section.getBoundingClientRect().top <= line) next = index;
      });
      setActiveIndex(next);
    };
    root.addEventListener('scroll', update, { passive: true });
    return () => root.removeEventListener('scroll', update);
  }, [scrollRootRef, indicatorRef]);

  return activeIndex;
};

// 게임 방법: 단계 인디케이터(시안 790:7501) + 단계별 설명 (시안 768:8277)
// 인디케이터는 이 영역을 지나는 동안 위에 붙어 있고, 누르면 그 단계로 스크롤 (사용자 결정 12/30)
function GameSteps({
  id,
  scrollRootRef,
}: {
  id: string;
  scrollRootRef: RefObject<HTMLElement | null>;
}) {
  const indicatorRef = useRef<HTMLElement>(null);
  const activeIndex = useActiveStep(scrollRootRef, indicatorRef);
  const stepsRef = useRef<HTMLOListElement>(null);
  useStepAnimations(stepsRef);

  return (
    <div className="flex flex-col items-center gap-[65px]">
      <nav
        ref={indicatorRef}
        aria-label="게임 진행 단계"
        className="sticky top-2 z-10 w-[calc(100%-30px)] max-w-90 rounded-[35px] bg-white/80 px-5.5 py-2.5 shadow-[0_6px_14px_-6px_#18274b1f,0_10px_32px_-4px_#18274b1a]"
      >
        <ol className="flex items-start gap-1.25">
          {STEPS.map((step, index) => {
            const isActive = index === activeIndex;
            return (
              <Fragment key={step.id}>
                {index > 0 && (
                  <li aria-hidden className="flex h-6.5 min-w-2 flex-1 items-center">
                    <span
                      className={cn(
                        'h-[1.25px] w-full rounded-full',
                        index - 1 <= activeIndex ? 'bg-ns-blue' : 'bg-grey-4',
                      )}
                    />
                  </li>
                )}
                <li className="w-14 shrink-0">
                  <button
                    type="button"
                    aria-current={isActive ? 'step' : undefined}
                    className="flex w-full flex-col items-center gap-1"
                    onClick={() => document.getElementById(step.id)?.scrollIntoView()}
                  >
                    <span
                      className={cn(
                        'flex h-6.5 items-center justify-center rounded-[13px] text-button2',
                        isActive
                          ? 'w-13 bg-ns-blue text-grey-8'
                          : 'w-9.5 border border-grey-2 bg-grey-1 text-grey-6',
                      )}
                    >
                      {step.number}
                    </span>
                    <span className={cn('text-title4', isActive ? 'text-grey-8' : 'text-grey-6')}>
                      {step.label}
                    </span>
                  </button>
                </li>
              </Fragment>
            );
          })}
        </ol>
      </nav>
      <ol ref={stepsRef} id={id} className="w-full scroll-mt-20">
        {STEPS.map((step) => {
          const colors = step.colors ?? DEFAULT_COLORS;
          return (
            <li
              key={step.id}
              id={step.id}
              // 위에 붙은 인디케이터에 번호가 가리지 않게
              className={cn('flex scroll-mt-12 flex-col items-center px-5', step.sectionClass)}
            >
              <div className="flex w-full max-w-[1010px] flex-col items-center gap-6.5">
                <div className="flex w-full max-w-112.5 flex-col gap-2.75">
                  <p className={cn(HEADING_CLASS, colors.number)}>{step.number}</p>
                  <h2
                    className={cn(
                      HEADING_CLASS,
                      colors.title,
                      colors.highlight,
                      '[&_em]:not-italic',
                    )}
                  >
                    {step.title}
                  </h2>
                  <p className={cn('max-w-96 pt-1 text-heading4', colors.description)}>
                    {step.description[0]}
                    <br />
                    {step.description[1]}
                  </p>
                </div>
                {step.sample}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default GameSteps;
