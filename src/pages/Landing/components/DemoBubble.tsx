import { cn } from '@/utils/cn';

/** 말풍선 꼬리(뾰족한 모서리) 자리. 시안에서 말풍선마다 다르다 */
export type DemoBubbleTail = 'topLeft' | 'topRight' | 'bottomLeft';

const TAIL_CLASS: Record<DemoBubbleTail, string> = {
  topLeft: 'rounded-tl-none',
  topRight: 'rounded-tr-none',
  bottomLeft: 'rounded-bl-none',
};

interface DemoBubbleProps {
  emoji: string;
  name: string;
  text: string;
  tail: DemoBubbleTail;
  className?: string;
}

// 친구 반응 말풍선. 시안 크기의 1.25배 값으로 그리고 안쪽을 0.8배로 줄인다 (시안 글자 9.6 = 12 × 0.8)
// 줄이기(zoom)는 위치값까지 줄이므로 위치를 잡는 바깥 상자에는 걸지 않는다
// 글꼴은 시안(나눔스퀘어) 대신 앱 글꼴
function DemoBubble({ emoji, name, text, tail, className }: DemoBubbleProps) {
  return (
    <div className={className}>
      <div
        className={cn(
          'flex zoom-[0.8] items-start gap-1.5 rounded-3xl border-[0.6px] border-[#dfdfe3] bg-white pt-2.5 pr-3 pb-3.75 pl-2.75 whitespace-nowrap shadow-[0_2.4px_12px_rgb(0_0_0/0.1)]',
          TAIL_CLASS[tail],
        )}
      >
        <span className="text-[24px] leading-6">{emoji}</span>
        <div className="mt-1.25 flex flex-col gap-2 text-[12px] leading-3.75 font-bold text-[#313131]">
          <p className="flex gap-2">
            {name}
            <span className="font-normal text-[#919191]">방금</span>
          </p>
          <p>{text}</p>
        </div>
      </div>
    </div>
  );
}

export default DemoBubble;
