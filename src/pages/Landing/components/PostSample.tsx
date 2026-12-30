import { useId, useState } from 'react';
import alarmClock from '@/assets/images/landing/alarm-clock.jpg';
import { ThumbDownIcon, ThumbUpIcon } from '@/components/ui/icons';
import { cn } from '@/utils/cn';
import { SampleCommentButton, SampleCommentRow } from './SampleComment';
import { useSampleReaction, type SampleReaction } from './sampleReaction';

// 앱 반응 버튼(DisclosureReactions)과 같은 모양·색. 개수는 내 반응을 뺀 값 (시안: 처음엔 내가 악재를 누른 상태로 호재 1, 악재 8)
const REACTIONS = [
  {
    reaction: 'BULLISH',
    label: '호재',
    Icon: ThumbUpIcon,
    othersCount: 1,
    pressedClass: 'text-ns-buy',
  },
  {
    reaction: 'BEARISH',
    label: '악재',
    Icon: ThumbDownIcon,
    othersCount: 7,
    pressedClass: 'text-ns-sell',
  },
] as const;

// 랜딩 예시 공시 카드 안쪽 (히어로는 사진 있음, 01 공시는 사진 없음)
// 호재·악재는 앱처럼 누르고 바꾸고 취소할 수 있고, 댓글 수를 누르면 카드 아래 댓글이 열린다 (서버 요청 없음)
function PostSample({ hasImage = false }: { hasImage?: boolean }) {
  const { reaction: myReaction, setReaction } = useSampleReaction();
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const commentId = useId();

  const handleReaction = (reaction: SampleReaction) => {
    const next = myReaction === reaction ? null : reaction;
    setReaction(next);
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2 rounded-2xl bg-white p-3">
        <p className="text-button3-5 text-grey-6">공시</p>
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ns-sell text-title4 text-white">
            민
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex justify-between text-body3 text-grey-6">
              <span>민지전자</span>
              <span>1분 전</span>
            </div>
            <p className="text-title4 text-grey-8">늦잠으로 1교시 결석</p>
          </div>
        </div>
        <p data-anim="body" className="text-body1 text-grey-8">
          9시 수업인데 눈을 뜨니 10시였어요.
        </p>
        {hasImage && (
          <div className="aspect-[305.5/181.8] w-full overflow-hidden rounded-md bg-grey-1">
            <img
              src={alarmClock}
              alt="오전 10시를 가리키는 알람 시계"
              className="size-full object-cover"
            />
          </div>
        )}
        <div className="flex items-center justify-between">
          <SampleCommentButton
            label="댓글 1개"
            commentId={commentId}
            isOpen={isCommentOpen}
            onToggle={() => setIsCommentOpen((open) => !open)}
          />
          <div data-anim="reactions" className="flex gap-2">
            {REACTIONS.map(({ reaction, label, Icon, othersCount, pressedClass }) => {
              const isPressed = myReaction === reaction;
              return (
                <button
                  key={reaction}
                  type="button"
                  aria-pressed={isPressed}
                  className={cn(
                    'flex h-7.5 touch-manipulation items-center gap-0.5 rounded-md bg-grey-1 px-2 py-1 text-button3 text-grey-5',
                    isPressed && pressedClass,
                  )}
                  onClick={() => handleReaction(reaction)}
                >
                  <Icon />
                  {label} {othersCount + Number(isPressed)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <SampleCommentRow
        id={commentId}
        isOpen={isCommentOpen}
        authorName="지우"
        content="오늘은 출석 확인이 없었어요."
      />
    </div>
  );
}

export default PostSample;
