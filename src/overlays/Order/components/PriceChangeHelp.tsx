import { useEffect, useRef, useState } from 'react';

// 설계서 문구의 줄바꿈을 살려야 해서 시안 너비(208px)보다 넓게 글자만큼 늘린다 (FE_DECISIONS)
const MESSAGE =
  '나스피에서는 시장가로만 거래할 수 있어요.\n시장가 변동에 따라 실제로 체결되는 금액은\n달라질 수 있어요.';

// '가격 변경은 안되나요?' (주문 2): 누르면 주문 설명 툴팁, 다시 누르거나 툴팁 밖을 누르면 닫힌다
function PriceChangeHelp() {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative flex justify-end">
      <button
        type="button"
        className="text-body3 text-grey-5 underline"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        가격 변경은 안되나요?
      </button>
      {isOpen && (
        <p
          role="tooltip"
          className="absolute top-full -right-2.5 z-30 mt-1 w-max max-w-[calc(100vw-2rem)] rounded-md bg-white px-5 py-3 text-center text-body3 whitespace-pre-line text-grey-6 shadow-modal"
        >
          {MESSAGE}
        </p>
      )}
    </div>
  );
}

export default PriceChangeHelp;
