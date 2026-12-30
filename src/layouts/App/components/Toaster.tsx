import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import { Link } from 'react-router';
import {
  TOAST_ANCHOR_SELECTOR,
  TOAST_EXIT_MS,
  toastStore,
  type ToastItem,
  type ToastType,
} from '@/libs/notify';
import { AlertCircleIcon, CheckBoxFilledIcon, SpeakerIcon } from '@/components/ui/icons';
import { cn } from '@/utils/cn';

/** 토스트 사이 간격 */
const GAP = 8;
/** 움직이는 시간 */
const MOVE_MS = 400;
/** 아래에 아무것도 없을 때 화면 바닥과의 간격 */
const EDGE_GAP = 16;
/** 아래 버튼·입력창·시트·키보드와의 간격 */
const ANCHOR_GAP = 12;

// 토스트 아래 여백: 맨 위에 보이는 하단 요소(TOAST_ANCHOR_PROPS)나 키보드 중 더 높은 것 위로, 없으면 바닥에서 EDGE_GAP
// 오버레이·시트에 가려진 아래 화면의 버튼은 빼야 해서, 그 자리를 실제로 누르면 그 요소가 눌리는지로 가려진 것을 거른다
const getBottomOffset = (section: HTMLElement) => {
  const frame = section.parentElement;
  if (!frame) return EDGE_GAP;
  const frameBottom = frame.getBoundingClientRect().bottom;
  // 아이폰은 키보드가 올라와도 화면 높이가 그대로라, 보이는 영역(visualViewport)의 바닥을 키보드 윗변으로 본다
  const viewport = window.visualViewport;
  let obstacleTop = viewport ? viewport.offsetTop + viewport.height : frameBottom;
  for (const anchor of document.querySelectorAll<HTMLElement>(TOAST_ANCHOR_SELECTOR)) {
    const rect = anchor.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const hit = document
      .elementsFromPoint(rect.left + rect.width / 2, rect.top + Math.min(rect.height / 2, 20))
      .find((element) => !section.contains(element));
    if (hit && anchor.contains(hit)) obstacleTop = Math.min(obstacleTop, rect.top);
  }
  return obstacleTop < frameBottom - 1 ? frameBottom - obstacleTop + ANCHOR_GAP : EDGE_GAP;
};

function ToastIcon({ type }: { type: ToastType }) {
  if (type === 'success') return <CheckBoxFilledIcon />;
  if (type === 'error') return <AlertCircleIcon />;
  return <SpeakerIcon />;
}

interface ToastRowProps {
  toast: ToastItem;
  /** 아래에서부터의 위치 (px) */
  y: number;
  onHeight: (id: number, height: number) => void;
}

// 누르고 있거나 마우스를 올려 둔 동안은 닫히지 않는다. 손을 떼거나 마우스가 나가면 남은 시간만큼 있다가 닫힌다
const pressToasts = () => {
  toastStore.pause('press');
  const release = () => {
    toastStore.resume('press');
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
};

function ToastRow({ toast, y, onHeight }: ToastRowProps) {
  const rowRef = useRef<HTMLLIElement>(null);
  const [isMounted, setIsMounted] = useState(false);

  // 문구가 두 줄이면 높이가 달라, 아래 토스트의 자리를 정하도록 높이를 알려 준다
  useLayoutEffect(() => {
    const element = rowRef.current;
    if (!element) return;
    const report = () => onHeight(toast.id, element.offsetHeight);
    report();
    const observer = new ResizeObserver(report);
    observer.observe(element);
    return () => observer.disconnect();
  }, [toast.id, onHeight]);

  // 처음 그린 다음 프레임에 제자리로 옮겨 나타나는 애니메이션을 만든다
  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  // 나타날 때: 제자리보다 조금 아래에서 떠오르며 페이드 인 / 닫힐 때: 조금 작아지며 페이드 아웃
  const style: CSSProperties = {
    transform: `translateY(${isMounted ? -y : -y + 12}px) scale(${toast.isLeaving ? 0.96 : 1})`,
    opacity: isMounted && !toast.isLeaving ? 1 : 0,
    // 나타나기 전에는 바로 제자리로: 다른 토스트 높이를 알기 전의 자리(겹친 자리)에서 미끄러져 나오지 않게
    transitionDuration: isMounted ? `${toast.isLeaving ? TOAST_EXIT_MS : MOVE_MS}ms` : '0ms',
  };

  return (
    <li
      ref={rowRef}
      className="absolute inset-x-0 bottom-0 transition-[transform,opacity] ease-[cubic-bezier(0.21,1.02,0.73,1)] motion-reduce:transition-none"
      style={style}
    >
      <div
        role={toast.type === 'error' ? 'alert' : 'status'}
        className={cn(
          // touch-none: 누른 채 움직여도 화면 스크롤로 넘어가 손을 뗀 것처럼 되지 않게
          'flex touch-none items-center gap-1 rounded-lg bg-grey-6 px-4.25 py-3.5 text-button2-5 text-white',
          !toast.isLeaving && 'pointer-events-auto',
        )}
        onPointerDown={pressToasts}
        // 터치도 누르고 떼면 enter·leave가 오므로 마우스만 본다
        onPointerEnter={(event) => event.pointerType === 'mouse' && toastStore.pause('hover')}
        onPointerLeave={(event) => event.pointerType === 'mouse' && toastStore.resume('hover')}
      >
        <ToastIcon type={toast.type} />
        {/* 요청 처리 실패 문구의 줄바꿈을 살린다 (libs/notify) */}
        <p className="line-clamp-2 min-w-0 flex-1 whitespace-pre-line">{toast.message}</p>
        {toast.link && (
          // 링크를 누르면 이동하고 토스트는 바로 닫는다 (설계서 토스트 공통 인터랙션)
          <Link
            to={toast.link.to}
            className="shrink-0 text-ns-blue-light"
            onClick={() => toastStore.dismiss(toast.id)}
          >
            {toast.link.label}
          </Link>
        )}
      </div>
    </li>
  );
}

// notify.success / error / announce로 띄운 알림을 앱 화면 아래쪽 가운데에 보여준다. AppLayout에 한 번만 둔다
// 먼저 뜬 것이 위, 새 토스트는 맨 아래에 놓이고 기존 토스트는 위로 밀려 올라간다. 맨 위부터 닫힌다 (닫는 시각은 libs/notify)
function Toaster() {
  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    toastStore.getSnapshot,
  );
  const [heights, setHeights] = useState<Record<number, number>>({});
  const sectionRef = useRef<HTMLElement>(null);
  const [bottom, setBottom] = useState(EDGE_GAP);
  const hasToasts = toasts.length > 0;

  const handleHeight = useCallback((id: number, height: number) => {
    setHeights((prev) => (prev[id] === height ? prev : { ...prev, [id]: height }));
  }, []);

  // 토스트가 떠 있는 동안 매 프레임 아래 여백을 다시 잰다 (오버레이·시트가 열리고 닫히거나 키보드가 오르내려도 따라가게)
  // 처음 한 번은 그리기 전에 재서 바닥에 떴다가 올라가는 모습이 보이지 않게 한다
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!hasToasts || !section) return;
    let frame = 0;
    const measure = () => {
      const next = Math.round(getBottomOffset(section));
      setBottom((prev) => (prev === next ? prev : next));
      frame = requestAnimationFrame(measure);
    };
    measure();
    return () => cancelAnimationFrame(frame);
  }, [hasToasts]);

  // 닫히는 중인 토스트도 자리를 차지한다: 다 사라진 뒤에 움직여야 서로 겹치지 않는다
  const getY = (index: number) =>
    toasts.slice(index + 1).reduce((y, toast) => y + (heights[toast.id] ?? 0) + GAP, 0);

  return (
    // 모달·오버레이·시트보다 위에 보인다. 토스트 밖은 눌러도 아래 화면이 눌린다
    <section
      ref={sectionRef}
      aria-label="알림"
      className="pointer-events-none absolute inset-x-0 z-60 flex justify-center px-4"
      style={{ bottom }}
    >
      <ol aria-live="polite" className="relative w-80 max-w-full">
        {toasts.map((toast, index) => (
          <ToastRow key={toast.id} toast={toast} y={getY(index)} onHeight={handleHeight} />
        ))}
      </ol>
    </section>
  );
}

export default Toaster;
