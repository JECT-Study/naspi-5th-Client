import alarmClock from '@/assets/images/landing/alarm-clock.jpg';
import { ChatIcon, ThumbDownIcon, ThumbUpIcon } from '@/components/ui/icons';

// 예시 카드의 댓글 수 (피드 카드 모양만 흉내, 누를 수 없음)
export function SampleCommentCount() {
  return (
    <div className="flex items-center gap-1 py-0.5 pr-1 text-grey-4">
      <ChatIcon />
      <span className="text-body2">1</span>
    </div>
  );
}

// 랜딩 예시 공시 카드 안쪽 (히어로는 사진 있음, 01 공시는 사진 없음)
function PostSample({ hasImage = false }: { hasImage?: boolean }) {
  return (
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
        <SampleCommentCount />
        <div data-anim="reactions" className="flex gap-2 text-button3">
          <span className="flex h-7.5 items-center gap-0.5 rounded-md bg-grey-1 px-2 text-grey-5">
            <ThumbUpIcon />
            호재 1
          </span>
          <span className="flex h-7.5 items-center gap-0.5 rounded-md bg-grey-1 px-2 text-ns-sell">
            <ThumbDownIcon />
            악재 8
          </span>
        </div>
      </div>
    </div>
  );
}

export default PostSample;
