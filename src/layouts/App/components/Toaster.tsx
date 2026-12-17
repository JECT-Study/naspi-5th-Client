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
import { TOAST_EXIT_MS, toastStore, type ToastItem, type ToastType } from '@/libs/notify';
import { AlertCircleIcon, CheckBoxFilledIcon, SpeakerIcon } from '@/components/ui/icons';
import { cn } from '@/utils/cn';

/** 토스트 사이 간격 */
const GAP = 8;
/** 움직이는 시간 */
const MOVE_MS = 400;

function ToastIcon({ type }: { type: ToastType }) {
  if (type === 'success') return <CheckBoxFilledIcon />;
  if (type === 'error') return <AlertCircleIcon />;
  return <SpeakerIcon />;
}

interface ToastRowProps {
  toast: ToastItem;
  /** 위에서부터의 위치 (px) */
  y: number;
  onHeight: (id: number, height: number) => void;
}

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
    transform: `translateY(${isMounted ? y : y + 12}px) scale(${toast.isLeaving ? 0.96 : 1})`,
    opacity: isMounted && !toast.isLeaving ? 1 : 0,
    // 나타나기 전에는 바로 제자리로: 위 토스트 높이를 알기 전의 자리(겹친 자리)에서 미끄러져 나오지 않게
    transitionDuration: isMounted ? `${toast.isLeaving ? TOAST_EXIT_MS : MOVE_MS}ms` : '0ms',
  };

  return (
    <li
      ref={rowRef}
      className="absolute inset-x-0 top-0 transition-[transform,opacity] ease-[cubic-bezier(0.21,1.02,0.73,1)] motion-reduce:transition-none"
      style={style}
    >
      <div
        role={toast.type === 'error' ? 'alert' : 'status'}
        className={cn(
          'flex items-center gap-1 rounded-lg bg-grey-6 px-4.25 py-3.5 text-button2-5 text-white',
          !toast.isLeaving && 'pointer-events-auto',
        )}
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

// notify.success / error / announce로 띄운 알림을 앱 화면 위쪽 가운데에 보여준다. AppLayout에 한 번만 둔다
// 여러 개면 먼저 뜬 것부터 위에서 아래로 겹치지 않게 놓고, 맨 위부터 닫히면 아래 것들이 올라온다 (닫는 시각은 libs/notify)
function Toaster() {
  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    toastStore.getSnapshot,
  );
  const [heights, setHeights] = useState<Record<number, number>>({});

  const handleHeight = useCallback((id: number, height: number) => {
    setHeights((prev) => (prev[id] === height ? prev : { ...prev, [id]: height }));
  }, []);

  // 닫히는 중인 토스트도 자리를 차지한다: 다 사라진 뒤에 올라와야 서로 겹치지 않는다
  const getY = (index: number) =>
    toasts.slice(0, index).reduce((y, toast) => y + (heights[toast.id] ?? 0) + GAP, 0);

  return (
    // 위에서 16 (시안에 없음, 기존 값). 모달·오버레이보다 위에 보인다. 토스트 밖은 눌러도 아래 화면이 눌린다
    <section
      aria-label="알림"
      className="pointer-events-none absolute inset-x-0 top-4 z-60 flex justify-center px-4"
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
