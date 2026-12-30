import { gsap } from '@/libs/gsap';

// 예시 카드 댓글을 열 때의 움직임 (기획 프로토타입과 같은 시간). 움직임 줄이기 설정이면 하지 않는다
const isReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 열린 댓글이 아래에서 떠오른다 */
export const riseIn = (element: Element | null) => {
  if (!element || isReducedMotion()) return;
  return gsap.from(element, { autoAlpha: 0, y: 13, duration: 0.25, ease: 'power1.out' });
};
