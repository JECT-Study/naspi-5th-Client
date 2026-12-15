import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import DemoAsset from './DemoAsset';
import DemoBoard from './DemoBoard';
import DemoBubble, { type DemoBubbleTail } from './DemoBubble';
import DemoNewsCard from './DemoNewsCard';
import DemoPostCard, { DEMO_POST_BODY, DEMO_POST_TITLE } from './DemoPostCard';
import DemoPriceCard from './DemoPriceCard';
import DemoWritingCard from './DemoWritingCard';
import { DEMO_PRICE_DURATION as PRICE_DURATION, getDemoPrice } from './demoPrice';
import StepChips from './StepChips';

// 근황 사진 → AI 기사 → 친구 반응 → 주가 상승을 자동으로 되풀이해 보여준다
// 모양·위치는 디자이너 시안(랜딩 5-1 ~ 5-4), 움직임·타이밍은 기획 데모(docs/demo.html)를 따른다
// 뒤 화면(소개·단계 칩·시세판)은 스크롤되고, 카드·말풍선은 하단 버튼처럼 화면에 고정해 띄운다 (디자이너 확인)

type Scene = 'post' | 'writing' | 'news' | 'newsDone' | 'buzz' | 'price';

interface DemoState {
  /** 처음부터 다시 돌 때마다 늘려 카드의 등장 움직임을 다시 시작한다. 0이면 아직 재생 전 */
  cycle: number;
  scene: Scene;
  step: number;
  typedTitleLength: number;
  typedBodyLength: number;
  showsCaret: boolean;
  showsPhoto: boolean;
  bubbleCount: number;
  /** 가격 움직임 진행도 0~1 */
  progress: number;
  /** 가격이 다 오른 순간 반짝임 */
  flashKey: number;
  /** 한 바퀴가 끝나 카드를 모두 치우는 중 (다음 바퀴 글 카드가 다시 올라오기 전) */
  isClearing: boolean;
}

const TITLE_LENGTH = Array.from(DEMO_POST_TITLE).length;
const BODY_LENGTH = Array.from(DEMO_POST_BODY).length;

// 움직임 줄이기 설정일 때: 마지막 장면을 멈춘 채로 보여준다
const FINAL_STATE: DemoState = {
  cycle: 0,
  scene: 'price',
  step: 3,
  typedTitleLength: TITLE_LENGTH,
  typedBodyLength: BODY_LENGTH,
  showsCaret: false,
  showsPhoto: true,
  bubbleCount: 0,
  progress: 1,
  flashKey: 0,
  isClearing: false,
};

// 한 바퀴의 시작: 빈 글 카드
const START_STATE: DemoState = {
  ...FINAL_STATE,
  cycle: 1,
  scene: 'post',
  step: 1,
  typedTitleLength: 0,
  typedBodyLength: 0,
  showsPhoto: false,
  progress: 0,
};

// 재생 전: 카드 없이 칩도 모두 꺼져 있다가, 글 카드가 올라올 때 1번 칩이 같이 켜진다
const INTRO_STATE: DemoState = { ...START_STATE, step: 0, isClearing: true };

// 카드 묶음(글·뉴스·가격 카드, 사이 12)의 장면별 위치. 상단바 아래부터 잰 시안 값
// 시안은 세로가 짧은 화면에서도 카드가 다 보이도록 일부 장면에서 카드를 단계 칩 위까지 올린다
const STACK_TOP: Record<Scene, string> = {
  post: 'top-[206px]',
  writing: 'top-[101px]',
  news: 'top-[101px]',
  newsDone: 'top-[206px]',
  buzz: 'top-[206px]',
  price: 'top-[147px]',
};

const BUBBLES: {
  emoji: string;
  name: string;
  text: string;
  position: string;
  tail: DemoBubbleTail;
}[] = [
  {
    emoji: '🐰',
    name: '문지훈',
    text: '오 대박 저점 매수!',
    position: 'top-[172px] left-[168px]',
    tail: 'bottomLeft',
  },
  {
    emoji: '🐨',
    name: '최민준',
    text: '줍줍',
    position: 'top-[260px] left-[10px]',
    tail: 'topRight',
  },
  {
    emoji: '🐨',
    name: '최민준',
    text: '아 나 못샀어!',
    position: 'top-[290px] left-[85px]',
    tail: 'topRight',
  },
  {
    emoji: '🐰',
    name: '문지훈',
    text: '잘될 듯??',
    position: 'top-[242px] left-[213px]',
    tail: 'topLeft',
  },
];

// 장면 순서 (한 바퀴 시작부터 ms). 기획 데모는 읽기에 빨라 장면마다 머무는 시간을 늘렸다 (사용자 결정 12/11)
const TYPING_START = 400;
const TYPING_DURATION = 2000;
const BODY_TYPING_START = TYPING_START + TYPING_DURATION + 300;
const BODY_TYPING_DURATION = 1300;
const TYPING_END = BODY_TYPING_START + BODY_TYPING_DURATION;
const WRITING_AT = TYPING_END + 800;
const NEWS_AT = WRITING_AT + 2000;
const NEWS_DONE_AT = NEWS_AT + 2000;
const BUZZ_AT = NEWS_DONE_AT + 1000;
const BUBBLE_INTERVAL = 500;
const STEP3_AT = BUZZ_AT + BUBBLES.length * BUBBLE_INTERVAL + 600;
const PRICE_AT = STEP3_AT + 1000;
const PRICE_MOVE_AT = PRICE_AT + 800;
// 한 바퀴가 끝나면 카드를 치우고, 카드 없는 화면에서 오른 자산 → 처음 자산을 차례로 보여준 뒤 글 카드부터 다시 올라온다 (디자이너 요청 12/14)
const CLEAR_AT = PRICE_MOVE_AT + PRICE_DURATION + 3000;
const CLEAR_FADE_DURATION = 300;
const PRICE_RESET_AT = CLEAR_AT + CLEAR_FADE_DURATION + 1500;
const CARD_ENTER_DELAY = 500;
const CYCLE_END = PRICE_RESET_AT + PRICE_DURATION + CARD_ENTER_DELAY;

const BOING_CLASS = 'animate-landing-boing motion-reduce:animate-none';
// 뉴스·가격 카드는 아래에서 올라오며 나타난다 (디자이너 요청: 카드 등장 움직임 통일)
const SLIDE_UP_CLASS = 'animate-landing-slide-up motion-reduce:animate-none';
const HIDDEN_CLASS = 'translate-y-1.5 opacity-0';

// 카드가 가장 아래까지 내려오는 장면(글 카드 + 뉴스 카드)의 아래 끝 + 여유. 이보다 짧은 화면에서는 카드 층을 줄인다
const CARD_LAYER_HEIGHT = 490;

/** 화면이 짧으면 카드 층을 남는 높이에 맞게 줄인다. 카드가 하단 버튼 영역에 가려지지 않게 (디자이너 확인 전 임시) */
const useCardLayerScale = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const layer = ref.current;
    if (!layer) return;
    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.height / CARD_LAYER_HEIGHT));
    });
    observer.observe(layer);
    return () => observer.disconnect();
  }, []);
  return { ref, scale };
};

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function LandingDemo() {
  const [isPlaying] = useState(() => !prefersReducedMotion());
  const [state, setState] = useState<DemoState>(isPlaying ? INTRO_STATE : FINAL_STATE);
  const { ref: cardLayerRef, scale: cardLayerScale } = useCardLayerScale();

  // 한 바퀴의 장면을 예약하고, 끝나면 다음 바퀴를 예약한다
  useEffect(() => {
    if (!isPlaying) return;
    const timers: number[] = [];
    let frame = 0;
    const update = (patch: Partial<DemoState>) => setState((prev) => ({ ...prev, ...patch }));
    const at = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));

    const playCycle = () => {
      at(0, () => setState((prev) => ({ ...START_STATE, cycle: prev.cycle + 1 })));
      at(TYPING_START, () => update({ showsPhoto: true, showsCaret: true }));
      for (let i = 1; i <= TITLE_LENGTH; i += 1) {
        at(TYPING_START + (TYPING_DURATION / TITLE_LENGTH) * i, () =>
          update({ typedTitleLength: i }),
        );
      }
      for (let i = 1; i <= BODY_LENGTH; i += 1) {
        at(BODY_TYPING_START + (BODY_TYPING_DURATION / BODY_LENGTH) * i, () =>
          update({ typedBodyLength: i }),
        );
      }
      at(TYPING_END, () => update({ showsCaret: false }));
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
      at(CLEAR_AT, () => update({ isClearing: true }));
      // 카드가 다 사라진 뒤 첫 장면 자리로 옮겨 둔다. 바퀴 번호는 그대로라 카드는 아직 다시 나오지 않는다
      at(CLEAR_AT + CLEAR_FADE_DURATION, () =>
        setState((prev) => ({
          ...START_STATE,
          cycle: prev.cycle,
          step: prev.step,
          isClearing: true,
          progress: prev.progress,
          flashKey: prev.flashKey,
        })),
      );
      at(PRICE_RESET_AT, () => update({ progress: 0, step: 0 }));
      at(CYCLE_END, playCycle);
    };

    at(CARD_ENTER_DELAY, playCycle);
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      cancelAnimationFrame(frame);
    };
  }, [isPlaying]);

  const { cycle, scene } = state;
  const animates = cycle > 0;
  const price = getDemoPrice(state.progress);
  const showsNews = scene !== 'post' && scene !== 'writing';
  const showsBubbles = scene === 'buzz';

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="mx-auto w-full max-w-90">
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
          {/* 칩과 시세판 사이는 카드가 떠 있는 자리. 카드가 없을 때는 내 자산이 보인다 (시안 간격) */}
          <div aria-hidden="true" className="mt-9">
            <DemoAsset price={price} />
          </div>
          <div aria-hidden="true" className="mt-8">
            <DemoBoard price={price} flashKey={state.flashKey} />
          </div>
        </div>
      </div>

      {/* 카드 층: 스크롤과 상관없이 화면 같은 자리에 떠 있다. 장면 그림이라 화면 읽기 프로그램에는 숨기고,
          터치는 통과시켜 카드 위에서도 뒤 화면이 스크롤되게 한다 */}
      <div
        ref={cardLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="relative mx-auto h-full w-full max-w-90 origin-top"
          style={{ scale: String(cardLayerScale) }}
        >
          <div
            className={cn(
              'absolute inset-x-0 flex flex-col items-center gap-3 transition-[top] duration-500 ease-out',
              STACK_TOP[scene],
              // 치울 때만 흐려지게 하고, 다음 바퀴에는 바로 보이게 둬서 글 카드의 올라오는 움직임만 보이게 한다
              state.isClearing && 'opacity-0 transition-[top,opacity] duration-300',
            )}
          >
            <div className="relative">
              <DemoPostCard
                key={`post-${cycle}`}
                isCompact={!['post', 'writing', 'news'].includes(scene)}
                typedTitleLength={state.typedTitleLength}
                typedBodyLength={state.typedBodyLength}
                showsCaret={state.showsCaret}
                showsPhoto={state.showsPhoto}
                className={cn(animates && SLIDE_UP_CLASS)}
              />
              {/* AI가 기사를 쓰는 동안 글 카드 바로 아래 시세판을 흐리게 덮는다 (카드 사이 간격 없음)
                  시안은 카드 폭(320)이지만 화면 전체 너비로 덮는다 (사용자 결정 12/11)
                  카드 층을 줄여도 양옆이 비지 않게 넉넉히 넓히고, 카드 층 밖은 잘린다 */}
              <DemoWritingCard
                animates={scene === 'writing'}
                className={cn(
                  'absolute top-full left-1/2 h-59.75 w-[200vw] -translate-x-1/2 rounded-none transition-[opacity,translate] duration-350',
                  scene === 'writing' ? BOING_CLASS : HIDDEN_CLASS,
                )}
              />
            </div>
            {showsNews && (
              <DemoNewsCard key={`news-${cycle}`} className={cn(animates && SLIDE_UP_CLASS)} />
            )}
            {scene === 'price' && (
              <DemoPriceCard
                key={`price-${cycle}`}
                progress={state.progress}
                dingKey={state.flashKey}
                className={cn(animates && SLIDE_UP_CLASS)}
              />
            )}
          </div>
          {animates &&
            BUBBLES.slice(0, state.bubbleCount).map((bubble) => (
              <DemoBubble
                key={`${bubble.text}-${cycle}`}
                emoji={bubble.emoji}
                name={bubble.name}
                text={bubble.text}
                tail={bubble.tail}
                className={cn(
                  'absolute z-10 will-change-transform backface-hidden',
                  bubble.position,
                  showsBubbles
                    ? BOING_CLASS
                    : cn('transition-[opacity,translate] duration-350', HIDDEN_CLASS),
                )}
              />
            ))}
        </div>
      </div>
    </div>
  );
}

export default LandingDemo;
