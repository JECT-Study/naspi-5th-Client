import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { getOverlayRoot } from '@/components/overlay/appFrame';
import { CloseBoldIcon } from '@/components/ui/icons';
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

// 사진 한 장: 못 불러오면 그 자리에서 다시 시도 (공시 상세 3-2)
function Slide({ src }: { src: string }) {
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
          src={src}
          alt=""
          draggable={false}
          className="max-h-full max-w-full object-contain select-none"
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
// X 버튼(또는 ESC)을 누르면 닫힌다. PC에서는 ←/→ 키로도 넘긴다
function ImageViewer({ images, initialIndex, onClose }: ImageViewerProps) {
  const [index, setIndex] = useState(initialIndex);
  const [dragOffset, setDragOffset] = useState(0);
  const [pullOffset, setPullOffset] = useState(0);
  // 미는 중에는 손가락을 바로 따라오게 전환 애니메이션을 끈다
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const axisRef = useRef<'x' | 'y' | null>(null);
  const lastIndex = images.length - 1;

  const goTo = (next: number) => setIndex(Math.min(Math.max(next, 0), lastIndex));

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') setIndex((prev) => Math.min(prev + 1, lastIndex));
      if (event.key === 'ArrowLeft') setIndex((prev) => Math.max(prev - 1, 0));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, lastIndex]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: event.clientX, y: event.clientY };
    axisRef.current = null;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (start === null) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (axisRef.current === null) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < AXIS_LOCK_DISTANCE) return;
      axisRef.current = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
    }
    if (axisRef.current === 'y') {
      setPullOffset(Math.max(dy, 0));
      return;
    }
    let offset = dx;
    // 첫 사진에서 오른쪽, 마지막 사진에서 왼쪽으로는 조금만 따라오게 한다 (더 없다는 느낌)
    if ((index === 0 && offset > 0) || (index === lastIndex && offset < 0)) offset /= 3;
    setDragOffset(offset);
  };

  const handlePointerEnd = () => {
    if (dragStartRef.current === null) return;
    if (pullOffset >= CLOSE_THRESHOLD) {
      onClose();
      return;
    }
    if (dragOffset <= -SWIPE_THRESHOLD) goTo(index + 1);
    else if (dragOffset >= SWIPE_THRESHOLD) goTo(index - 1);
    dragStartRef.current = null;
    axisRef.current = null;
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
          {images.map((src) => (
            <Slide key={src} src={src} />
          ))}
        </div>
      </div>
    </div>,
    getOverlayRoot(),
  );
}

export default ImageViewer;
