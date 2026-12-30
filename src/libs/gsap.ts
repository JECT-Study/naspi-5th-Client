import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// 플러그인은 한 번만 등록한다
gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
