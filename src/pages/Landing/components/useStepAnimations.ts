import { useLayoutEffect, type RefObject } from 'react';
import { gsap } from '@/libs/gsap';

// 움직임은 기획 프로토타입(디자이너 시안의 바탕)의 장면별 재생과 같은 시간·순서
const UP = { autoAlpha: 0, y: 13, ease: 'power1.out' };
const RANK_START_TOTAL = 100_000;

const formatWon = (value: number) => `${value.toLocaleString('ko-KR')}원`;

type Scene = (scene: HTMLElement, timeline: gsap.core.Timeline) => (() => void) | void;

const part = (scene: HTMLElement, name: string) => scene.querySelectorAll(`[data-anim="${name}"]`);

const SCENES: Record<string, Scene> = {
  // 01 공시: 본문이 한 글자씩 써지고 호재·악재 버튼이 떠오른다
  post: (scene, timeline) => {
    timeline
      .fromTo(
        part(scene, 'body'),
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 0.78, ease: 'steps(23)' },
        0.25,
      )
      .from(part(scene, 'reactions'), { ...UP, duration: 0.32 }, 0.86);
  },
  // 02 AI 뉴스: 공시 → 이어지는 선이 아래로 자람 → 뉴스 카드
  news: (scene, timeline) => {
    timeline
      .from(part(scene, 'source'), { ...UP, duration: 0.3 }, 0)
      .from(part(scene, 'card'), { ...UP, duration: 0.4 }, 0.18)
      .from(
        part(scene, 'thread'),
        { scaleY: 0, transformOrigin: '50% 0', duration: 0.28, ease: 'none' },
        0.22,
      );
  },
  // 03 투자: 봉이 왼쪽부터 한 칸씩 드러나고(봉 19개 = 19단계) 뉴스 말풍선 → 현재가 줄
  trade: (scene, timeline) => {
    timeline
      .fromTo(
        part(scene, 'candles'),
        { clipPath: 'inset(0 100% 0 0)' },
        // 프로토타입(1.14초)보다 빠르게 (사용자 결정 12/30)
        { clipPath: 'inset(0 0% 0 0)', duration: 0.8, ease: 'steps(19)' },
        0.2,
      )
      .from(part(scene, 'news-point'), { ...UP, duration: 0.32 }, 0.42)
      .from(part(scene, 'price-line'), { ...UP, duration: 0.26 }, 0.98);
  },
  // 04 순위: 3위 → 2위 → 1위 순으로 떠오르고, 총자산은 100,000원부터 올라간다
  // (프로토타입의 1위 금빛 반짝임은 뺌, 사용자 결정 12/30)
  finale: (scene, timeline) => {
    const rows = Array.from(part(scene, 'rank-row'));
    const delays = [0.6, 0.41, 0.2];
    rows.forEach((row, index) => {
      timeline.from(row, { ...UP, duration: index === 0 ? 0.48 : 0.45 }, delays[index] ?? 0.2);
    });

    const totals = Array.from(part(scene, 'total')) as HTMLElement[];
    const finals = totals.map((el) => el.textContent ?? '');
    const values = finals.map((text) => Number(text.replace(/\D/g, '')));
    const progress = { value: 0 };
    const render = () => {
      totals.forEach((el, index) => {
        const total = RANK_START_TOTAL + (values[index] - RANK_START_TOTAL) * progress.value;
        el.textContent = formatWon(Math.round(total));
      });
    };
    timeline
      .call(render, undefined, 0)
      .to(progress, { value: 1, duration: 0.74, ease: 'power3.out', onUpdate: render }, 0.47);

    return () => totals.forEach((el, index) => (el.textContent = finals[index]));
  },
};

// 게임 방법 장면([data-scene])이 화면에 34% 들어오면 한 번 재생한다
// 움직임 줄이기 설정이면 아무것도 하지 않아 처음부터 다 보인다
export const useStepAnimations = (containerRef: RefObject<HTMLElement | null>) => {
  useLayoutEffect(() => {
    const container = containerRef.current;
    // 스크롤 영역(LandingPage)의 ref는 이 layout effect보다 늦게 붙어서 DOM에서 찾는다
    const scroller = container?.closest<HTMLElement>('[data-landing-scroll]');
    if (!container || !scroller) return;

    const media = gsap.matchMedia(container);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const cleanups = Array.from(container.querySelectorAll<HTMLElement>('[data-scene]')).map(
        (scene) => {
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: scene, scroller, start: '34% bottom', once: true },
          });
          return SCENES[scene.dataset.scene ?? '']?.(scene, timeline);
        },
      );
      return () => cleanups.forEach((cleanup) => cleanup?.());
    });

    return () => media.revert();
  }, [containerRef]);
};
