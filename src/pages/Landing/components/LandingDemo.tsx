import { useEffect, useState } from 'react';
import { cn } from '@/utils/cn';
import DemoBoard from './DemoBoard';
import DemoBubble from './DemoBubble';
import DemoNewsCard from './DemoNewsCard';
import DemoPostCard, { DEMO_POST_TITLE } from './DemoPostCard';
import DemoPriceCard from './DemoPriceCard';
import DemoWritingCard from './DemoWritingCard';
import { getDemoPrice } from './demoPrice';
import StepChips from './StepChips';

// 근황 사진 → AI 기사 → 친구 반응 → 주가 상승을 자동으로 되풀이해 보여준다
// 모양·위치는 디자이너 시안(랜딩 5-1 ~ 5-4), 움직임·타이밍은 기획 데모(docs/demo.html)를 따른다
// 카드 위치(top)는 이 영역 맨 위(상단바 아래)부터 잰 값
// 시안은 장면에 따라 카드를 위로 올려 단계 칩(1. 근황 한 장 …)을 가리는데, 칩이 늘 보이도록 칩 아래에서만 움직인다

type Scene = 'post' | 'writing' | 'news' | 'newsDone' | 'buzz' | 'price';

interface DemoState {
  /** 처음부터 다시 돌 때마다 늘려 카드의 등장 움직임을 다시 시작한다. 0이면 아직 재생 전 */
  cycle: number;
  scene: Scene;
  step: number;
  typedLength: number;
  showsCaret: boolean;
  showsBody: boolean;
  showsPhoto: boolean;
  bubbleCount: number;
  /** 가격 움직임 진행도 0~1 */
  progress: number;
  /** 가격이 다 오른 순간 반짝임 */
  flashKey: number;
}

const TITLE_LENGTH = Array.from(DEMO_POST_TITLE).length;

// 처음 화면과 움직임 줄이기 설정일 때: 마지막 장면을 멈춘 채로 보여준다
const FINAL_STATE: DemoState = {
  cycle: 0,
  scene: 'price',
  step: 3,
  typedLength: TITLE_LENGTH,
  showsCaret: false,
  showsBody: true,
  showsPhoto: true,
  bubbleCount: 0,
  progress: 1,
  flashKey: 0,
};

// 글 카드는 한자리에 있고, 뉴스 카드는 글 카드 아래에 나왔다가 글 카드가 줄어들면 따라 올라간다
const NEWS_TOP: Partial<Record<Scene, string>> = {
  news: 'top-[487px]',
  newsDone: 'top-[303px]',
  buzz: 'top-[303px]',
  price: 'top-[303px]',
};

const BUBBLES = [
  { emoji: '🐰', name: '문지훈', text: '오 대박 저점 매수!', position: 'top-[196px] left-[168px]' },
  { emoji: '🐨', name: '최민준', text: '줍줍', position: 'top-[260px] left-[10px]' },
  { emoji: '🐨', name: '최민준', text: '아 나 못샀어!', position: 'top-[290px] left-[85px]' },
  { emoji: '🐰', name: '문지훈', text: '잘될 듯??', position: 'top-[254px] left-[213px]' },
];

const START_DELAY = 1800;
const PRICE_DURATION = 1500;

// 장면 순서 (한 바퀴 시작부터 ms). 기획 데모는 읽기에 빨라 장면마다 머무는 시간을 늘렸다 (사용자 결정 12/11)
const TYPING_START = 400;
const TYPING_DURATION = 2000;
const BODY_AT = TYPING_START + TYPING_DURATION + 400;
const WRITING_AT = BODY_AT + 1200;
const NEWS_AT = WRITING_AT + 2000;
const NEWS_DONE_AT = NEWS_AT + 2000;
const BUZZ_AT = NEWS_DONE_AT + 1000;
const BUBBLE_INTERVAL = 500;
const STEP3_AT = BUZZ_AT + BUBBLES.length * BUBBLE_INTERVAL + 600;
const PRICE_AT = STEP3_AT + 1000;
const PRICE_MOVE_AT = PRICE_AT + 800;
const CYCLE_END = PRICE_MOVE_AT + PRICE_DURATION + 3000;

const MOVE_CLASS = 'transition-[top,translate] duration-500 ease-out';
const BOING_CLASS = 'animate-landing-boing motion-reduce:animate-none';
const HIDDEN_CLASS = 'pointer-events-none translate-y-1.5 opacity-0';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function LandingDemo() {
  const [state, setState] = useState<DemoState>(FINAL_STATE);
  const [isPlaying, setIsPlaying] = useState(false);

  // 처음엔 마지막 장면을 잠깐 보여 주고 재생을 시작한다
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = window.setTimeout(() => setIsPlaying(true), START_DELAY);
    return () => window.clearTimeout(id);
  }, []);

  // 한 바퀴의 장면을 예약하고, 끝나면 다음 바퀴를 예약한다
  useEffect(() => {
    if (!isPlaying) return;
    const timers: number[] = [];
    let frame = 0;
    const update = (patch: Partial<DemoState>) => setState((prev) => ({ ...prev, ...patch }));
    const at = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));

    const playCycle = () => {
      at(0, () =>
        setState((prev) => ({
          ...FINAL_STATE,
          cycle: prev.cycle + 1,
          scene: 'post',
          step: 1,
          typedLength: 0,
          showsBody: false,
          showsPhoto: false,
          progress: 0,
        })),
      );
      at(TYPING_START, () => update({ showsPhoto: true, showsCaret: true }));
      for (let i = 1; i <= TITLE_LENGTH; i += 1) {
        at(TYPING_START + (TYPING_DURATION / TITLE_LENGTH) * i, () => update({ typedLength: i }));
      }
      at(BODY_AT, () => update({ showsBody: true, showsCaret: false }));
      at(WRITING_AT, () => update({ scene: 'writing', step: 2 }));
      at(NEWS_AT, () => update({ scene: 'news' }));
      at(NEWS_DONE_AT, () => update({ scene: 'newsDone' }));
      BUBBLES.forEach((_, index) => {
        at(BUZZ_AT + BUBBLE_INTERVAL * index, () =>
          update({ scene: 'buzz', bubbleCount: index + 1 }),
        );
      });
      at(STEP3_AT, () => update({ step: 3 }));
      at(PRICE_AT, () => update({ scene: 'price' }));
      at(PRICE_MOVE_AT, () => {
        const movedAt = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - movedAt) / PRICE_DURATION);
          if (progress < 1) {
            update({ progress });
            frame = requestAnimationFrame(tick);
          } else {
            setState((prev) => ({ ...prev, progress: 1, flashKey: prev.flashKey + 1 }));
          }
        };
        frame = requestAnimationFrame(tick);
      });
      at(CYCLE_END, playCycle);
    };

    playCycle();
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      cancelAnimationFrame(frame);
    };
  }, [isPlaying]);

  const { cycle, scene } = state;
  const animates = cycle > 0;
  const price = getDemoPrice(state.progress);
  const newsTop = NEWS_TOP[scene];
  const showsBubbles = scene === 'buzz';

  return (
    <div className="relative mx-auto w-full max-w-90">
      <div className="mt-6 flex h-32 flex-col items-center gap-2 text-center">
        <p className="text-title2-5 text-grey-6">우리끼리 만드는 유쾌한 주식시장</p>
        <h1 className="text-heading1 text-grey-8">근황 한 장이 시세판으로</h1>
        <p className="text-body1-5 text-grey-6">
          사진 한 장 올리면 AI가 기사로 쓰고,
          <br />
          친구들이 사고팔아 시세가 움직여요!
        </p>
      </div>
      <div className="mt-1">
        <StepChips step={state.step} animates={animates} />
      </div>

      {/* 칩과 시세판 사이는 카드가 놓이는 자리. 가격 카드 아래로 서연제약 줄이 보이게 시안보다 59 더 띄운다 */}
      <div aria-hidden="true" className="mt-[259px]">
        <DemoBoard price={price} flashKey={state.flashKey} />
      </div>

      {/* 아래부터는 장면 그림이라 화면 읽기 프로그램에는 숨긴다 */}
      <div aria-hidden="true">
        <DemoWritingCard
          className={cn(
            'absolute inset-x-0 top-[475px] bottom-0 mx-auto transition-[opacity,translate] duration-350',
            scene === 'writing' ? BOING_CLASS : HIDDEN_CLASS,
          )}
        />
        <DemoPostCard
          key={`post-${cycle}`}
          isCompact={scene !== 'post' && scene !== 'writing' && scene !== 'news'}
          typedLength={state.typedLength}
          showsCaret={state.showsCaret}
          showsBody={state.showsBody}
          showsPhoto={state.showsPhoto}
          className={cn('absolute inset-x-0 top-[206px] mx-auto', animates && BOING_CLASS)}
        />
        {newsTop && (
          <DemoNewsCard
            key={`news-${cycle}`}
            className={cn(
              'absolute inset-x-0 mx-auto',
              newsTop,
              MOVE_CLASS,
              animates && BOING_CLASS,
            )}
          />
        )}
        {scene === 'price' && (
          <DemoPriceCard
            key={`price-${cycle}`}
            progress={state.progress}
            dingKey={state.flashKey}
            className={cn('absolute inset-x-0 top-[410px] mx-auto', animates && BOING_CLASS)}
          />
        )}
        {animates &&
          BUBBLES.map((bubble, index) => (
            <DemoBubble
              key={`${bubble.text}-${cycle}`}
              emoji={bubble.emoji}
              name={bubble.name}
              text={bubble.text}
              className={cn(
                'absolute z-10 transition-[opacity,translate] duration-350',
                bubble.position,
                showsBubbles && index < state.bubbleCount ? BOING_CLASS : HIDDEN_CLASS,
              )}
            />
          ))}
      </div>
    </div>
  );
}

export default LandingDemo;
