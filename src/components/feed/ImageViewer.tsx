import { useEffect, useRef, useState, type PointerEvent, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { getOverlayRoot } from '@/components/overlay/appFrame';
import { ChevronLeftIcon, CloseBoldIcon } from '@/components/ui/icons';
import RetryButton from '@/components/ui/RetryButton';
import { cn } from '@/utils/cn';

interface ImageViewerProps {
  images: string[];
  /** 처음 보여줄 사진 (누른 사진) */
  initialIndex: number;
  onClose: () => void;
}

/** 이만큼(px) 넘게 밀면 다음·이전 사진으로 넘긴다 */
const SWIPE_THRESHOLD = 50;
/** 이만큼(px) 넘게 내리면 닫는다 */
const CLOSE_THRESHOLD = 100;
/** 이만큼(px) 움직여야 좌우로 넘길지 아래로 내릴지 정한다 */
const AXIS_LOCK_DISTANCE = 8;
const MAX_SCALE = 4;
/** 오므리는 동안에는 이만큼까지 작아졌다가, 손을 떼면 1배로 돌아온다 */
const MIN_PINCH_SCALE = 0.7;
/** 손을 뗐을 때 이보다 작으면 1배로 맞춘다 (1.01배처럼 남아 넘기기가 막히지 않게) */
const SNAP_SCALE = 1.05;
/** 휠 이벤트 한 번에 반영할 최대 이동량. 마우스 휠은 한 칸이 100이라 그대로 쓰면 한 번에 너무 커진다 */
const MAX_WHEEL_DELTA = 25;

interface Point {
  x: number;
  y: number;
}

/** 사진의 확대 배율과, 가운데에서 옮긴 거리(px) */
interface Zoom extends Point {
  scale: number;
}

const NO_ZOOM: Zoom = { scale: 1, x: 0, y: 0 };

// 손가락 하나는 1배면 넘기기·닫기(swipe), 확대 중이면 사진 이동(pan). 손가락 둘은 확대·축소(pinch)
// zoom은 동작을 시작할 때의 값이다
type Gesture =
  | { type: 'swipe'; start: Point; axis: 'x' | 'y' | null }
  | { type: 'pan'; start: Point; zoom: Zoom }
  | { type: 'pinch'; distance: number; center: Point; zoom: Zoom };

const getDistance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** 확대한 사진의 끝이 화면 안쪽으로 들어오지 않게 이동 거리를 막는다 */
const limitToImage = ({ scale, x, y }: Zoom, image: HTMLImageElement): Zoom => {
  const frame = image.parentElement ?? image;
  const maxX = Math.max((image.offsetWidth * scale - frame.clientWidth) / 2, 0);
  const maxY = Math.max((image.offsetHeight * scale - frame.clientHeight) / 2, 0);
  return { scale, x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY) };
};

/** from에 있던 사진 속 지점이 to로 오도록 배율을 바꾼다 (위치는 화면 가운데가 0) */
const scaleAround = (zoom: Zoom, scale: number, from: Point, to: Point): Zoom => {
  const ratio = scale / zoom.scale;
  return { scale, x: to.x - (from.x - zoom.x) * ratio, y: to.y - (from.y - zoom.y) * ratio };
};

/** 화면 좌표를 사진 영역 가운데가 0인 좌표로 바꾼다 */
const toFramePoint = (frame: HTMLElement, point: Point): Point => {
  const rect = frame.getBoundingClientRect();
  return {
    x: point.x - (rect.left + rect.width / 2),
    y: point.y - (rect.top + rect.height / 2),
  };
};

interface SlideProps {
  src: string;
  imageRef?: Ref<HTMLImageElement>;
  zoom: Zoom;
  /** 1배로 돌아올 때만 부드럽게 움직인다 */
  isAnimated: boolean;
  /** 손가락을 대고 있는 동안 */
  isTouched: boolean;
}

// 사진 한 장: 못 불러오면 그 자리에서 다시 시도 (공시 상세 3-2)
function Slide({ src, imageRef, zoom, isAnimated, isTouched }: SlideProps) {
  const [hasError, setHasError] = useState(false);
  // 다시 시도할 때 img를 새로 그려 다시 요청하게 한다
  const [attempt, setAttempt] = useState(0);

  return (
    <div className="flex h-full w-full shrink-0 items-center justify-center">
      {hasError ? (
        <div className="flex aspect-3/4 max-h-full w-full flex-col items-center justify-center gap-4.5 bg-grey-0">
          <p className="text-body1 text-grey-7">이미지를 불러오지 못했어요.</p>
          <RetryButton
            onClick={() => {
              setHasError(false);
              setAttempt((prev) => prev + 1);
            }}
          />
        </div>
      ) : (
        <img
          key={attempt}
          ref={imageRef}
          src={src}
          alt=""
          draggable={false}
          className={cn(
            'max-h-full max-w-full object-contain select-none',
            isAnimated && 'transition-transform duration-200 ease-out',
            // 배율이 바뀔 때마다 사진을 다시 칠하지 않고, 칠해 둔 그림을 늘려서 보여준다
            // 늘리면 흐려지므로 손을 떼면 꺼서 선명하게 다시 칠한다
            isTouched && 'will-change-transform',
          )}
          style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` }}
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}

// 이미지 확장 (공시 상세 3-1): 사진을 크게, 위에는 {현재 번호}/{전체 수}
// (시안 오른쪽 휴지통은 공시 쓰기의 첨부 사진 보기용으로 보여 상세에는 넣지 않음)
// 왼쪽으로 밀면 다음 사진, 오른쪽으로 밀면 이전 사진. 미는 동안 손가락을 따라 움직인다
// 아래로 내리면 사진이 따라 내려가며 배경이 옅어지고, 충분히 내리면 닫힌다
// 두 손가락으로 벌리면 4배까지 커지고, 커진 동안 한 손가락은 사진을 옮긴다 (넘기기·내려서 닫기는 1배일 때만)
// PC에서는 터치패드로 벌리거나 Ctrl+마우스 휠로 확대하고, 끌거나 두 손가락으로 밀어 옮긴다
// X 버튼(또는 ESC)을 누르면 닫힌다. 양옆 화살표, PC에서는 ←/→ 키로도 넘긴다
function ImageViewer({ images, initialIndex, onClose }: ImageViewerProps) {
  const [index, setIndex] = useState(initialIndex);
  const [dragOffset, setDragOffset] = useState(0);
  const [pullOffset, setPullOffset] = useState(0);
  // 미는 중에는 손가락을 바로 따라오게 전환 애니메이션을 끈다
  const [isDragging, setIsDragging] = useState(false);
  const [zoom, setZoom] = useState<Zoom>(NO_ZOOM);
  // 다시 그리기 전에 다음 손동작이 와도 최신 배율을 읽게 ref에도 둔다
  const zoomRef = useRef<Zoom>(NO_ZOOM);
  const imageRef = useRef<HTMLImageElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef(new Map<number, Point>());
  const gestureRef = useRef<Gesture | null>(null);
  const lastIndex = images.length - 1;

  const goTo = (next: number) => setIndex(clamp(next, 0, lastIndex));

  const changeZoom = (next: Zoom) => {
    zoomRef.current = next;
    setZoom(next);
  };

  const step = (direction: 1 | -1) => {
    goTo(index + direction);
    changeZoom(NO_ZOOM);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      const step = event.key === 'ArrowRight' ? 1 : -1;
      setIndex((prev) => clamp(prev + step, 0, lastIndex));
      zoomRef.current = NO_ZOOM;
      setZoom(NO_ZOOM);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, lastIndex]);

  // 노트북 터치패드: 벌리기·오므리기는 ctrlKey가 켜진 wheel로, 두 손가락 밀기는 보통 wheel로 온다 (Ctrl+마우스 휠도 같다)
  // React의 onWheel에서는 브라우저 화면 확대를 막을 수 없어(passive) 직접 등록한다
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const image = imageRef.current;
      const { current: zoom } = zoomRef;
      if (!image || pointersRef.current.size > 0) return;
      let next: Zoom;
      if (event.ctrlKey) {
        const delta = clamp(event.deltaY, -MAX_WHEEL_DELTA, MAX_WHEEL_DELTA);
        const scale = clamp(zoom.scale * Math.exp(-delta / 100), 1, MAX_SCALE);
        const point = toFramePoint(frame, { x: event.clientX, y: event.clientY });
        const isBackToOriginal = delta > 0 && scale < SNAP_SCALE;
        next = isBackToOriginal ? NO_ZOOM : scaleAround(zoom, scale, point, point);
      } else {
        next = { ...zoom, x: zoom.x - event.deltaX, y: zoom.y - event.deltaY };
      }
      zoomRef.current = limitToImage(next, image);
      setZoom(zoomRef.current);
    };
    frame.addEventListener('wheel', handleWheel, { passive: false });
    return () => frame.removeEventListener('wheel', handleWheel);
  }, []);

  /** 두 손가락의 거리와 가운데 위치 (화면 가운데가 0) */
  const getPinch = () => {
    const [first, second] = pointersRef.current.values();
    const frame = frameRef.current;
    if (!first || !second || !frame) return null;
    const middle = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
    return { distance: getDistance(first, second), center: toFramePoint(frame, middle) };
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // 세 번째 손가락부터는 무시한다
    if (pointersRef.current.size >= 2) return;
    const point = { x: event.clientX, y: event.clientY };
    pointersRef.current.set(event.pointerId, point);
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);

    const pinch = getPinch();
    if (pinch) {
      // 밀던 중에 두 번째 손가락이 닿으면 밀기는 취소한다
      setDragOffset(0);
      setPullOffset(0);
      gestureRef.current = { type: 'pinch', ...pinch, zoom: zoomRef.current };
      return;
    }
    gestureRef.current =
      zoomRef.current.scale > 1
        ? { type: 'pan', start: point, zoom: zoomRef.current }
        : { type: 'swipe', start: point, axis: null };
  };

  const handleSwipe = (gesture: Extract<Gesture, { type: 'swipe' }>, dx: number, dy: number) => {
    if (gesture.axis === null) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < AXIS_LOCK_DISTANCE) return;
      gesture.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
    }
    if (gesture.axis === 'y') {
      setPullOffset(Math.max(dy, 0));
      return;
    }
    let offset = dx;
    // 첫 사진에서 오른쪽, 마지막 사진에서 왼쪽으로는 조금만 따라오게 한다 (더 없다는 느낌)
    if ((index === 0 && offset > 0) || (index === lastIndex && offset < 0)) offset /= 3;
    setDragOffset(offset);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!pointersRef.current.has(event.pointerId) || gesture === null) return;
    const point = { x: event.clientX, y: event.clientY };
    pointersRef.current.set(event.pointerId, point);

    if (gesture.type === 'swipe') {
      handleSwipe(gesture, point.x - gesture.start.x, point.y - gesture.start.y);
      return;
    }
    // 못 불러온 사진은 확대하지 않는다
    const image = imageRef.current;
    if (!image) return;
    const { zoom: from } = gesture;
    if (gesture.type === 'pan') {
      const x = from.x + point.x - gesture.start.x;
      const y = from.y + point.y - gesture.start.y;
      changeZoom(limitToImage({ scale: from.scale, x, y }, image));
      return;
    }
    const pinch = getPinch();
    if (!pinch || gesture.distance === 0) return;
    const scale = clamp(
      (from.scale * pinch.distance) / gesture.distance,
      MIN_PINCH_SCALE,
      MAX_SCALE,
    );
    changeZoom(limitToImage(scaleAround(from, scale, gesture.center, pinch.center), image));
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.delete(event.pointerId)) return;

    // 두 손가락 중 하나만 뗐으면 남은 손가락으로 이어서 사진을 옮긴다
    const [rest] = pointersRef.current.values();
    if (rest) {
      gestureRef.current =
        zoomRef.current.scale > 1 ? { type: 'pan', start: rest, zoom: zoomRef.current } : null;
      return;
    }

    if (pullOffset >= CLOSE_THRESHOLD) {
      onClose();
      return;
    }
    if (dragOffset <= -SWIPE_THRESHOLD) goTo(index + 1);
    else if (dragOffset >= SWIPE_THRESHOLD) goTo(index - 1);
    gestureRef.current = null;
    if (zoomRef.current.scale < SNAP_SCALE) changeZoom(NO_ZOOM);
    setIsDragging(false);
    setDragOffset(0);
    setPullOffset(0);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="이미지 확대 보기"
      // 다른 덮개처럼 앱 틀 안을 꽉 채운다 (components/appFrame)
      className="absolute inset-0 z-50 flex flex-col"
    >
      <div
        aria-hidden="true"
        className={cn('absolute inset-0 bg-grey-8', !isDragging && 'transition-opacity')}
        style={{ opacity: 1 - Math.min(pullOffset / (CLOSE_THRESHOLD * 3), 0.7) }}
      />
      <header
        className={cn(
          'relative flex h-13.25 shrink-0 items-center justify-center text-title1 text-white',
          !isDragging && 'transition-opacity',
        )}
        style={{ opacity: pullOffset > 0 ? 0 : 1 }}
      >
        <button
          type="button"
          aria-label="닫기"
          className="absolute top-1/2 left-3 -translate-y-1/2"
          onClick={onClose}
        >
          <CloseBoldIcon className="text-white" />
        </button>
        <span aria-live="polite">
          {index + 1}/{images.length}
        </span>
      </header>
      <div
        ref={frameRef}
        className="relative min-h-0 flex-1 touch-none overflow-hidden"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div
          className={cn('flex h-full', !isDragging && 'transition-transform duration-300 ease-out')}
          style={{
            transform: `translate(calc(${-index * 100}% + ${dragOffset}px), ${pullOffset}px)`,
          }}
        >
          {images.map((src, slideIndex) => (
            <Slide
              key={src}
              src={src}
              imageRef={slideIndex === index ? imageRef : undefined}
              zoom={slideIndex === index ? zoom : NO_ZOOM}
              isAnimated={!isDragging && zoom.scale === 1}
              isTouched={isDragging && slideIndex === index}
            />
          ))}
        </div>
      </div>
      {/* 시안: 화면 세로 가운데 양 끝, 누르는 영역 44. 첫·마지막 사진에서는 그쪽 화살표를 숨기고, 내려서 닫는 중에는 헤더처럼 감춘다 */}
      {pullOffset === 0 && index > 0 && (
        <button
          type="button"
          aria-label="이전 사진"
          className="absolute top-1/2 left-0 flex size-11 -translate-y-1/2 items-center justify-center text-grey-6"
          onClick={() => step(-1)}
        >
          <ChevronLeftIcon />
        </button>
      )}
      {pullOffset === 0 && index < lastIndex && (
        <button
          type="button"
          aria-label="다음 사진"
          className="absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center text-grey-6"
          onClick={() => step(1)}
        >
          <ChevronLeftIcon className="rotate-180" />
        </button>
      )}
    </div>,
    getOverlayRoot(),
  );
}

export default ImageViewer;
