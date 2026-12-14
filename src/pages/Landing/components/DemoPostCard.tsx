import datePhoto from '@/assets/images/landing/photo-date.jpg';
import StockAvatar from '@/components/stock/StockAvatar';
import { cn } from '@/utils/cn';
import { DEMO_CARD_CLASS, DEMO_CARD_CONTENT_CLASS } from './demoCardStyles';

export const DEMO_POST_TITLE = '나 내일 소개팅 간다 ... !';
export const DEMO_POST_BODY = '떨린다 ㅋㅋ 이거 옷 어때';

const typed = (text: string, length: number) => Array.from(text).slice(0, length).join('');

interface DemoPostCardProps {
  /** 사진 없이 줄인 카드 (기사가 나온 뒤) */
  isCompact: boolean;
  /** 지금까지 입력된 제목·본문 글자 수. 제목을 다 쓴 뒤 본문을 쓴다 */
  typedTitleLength: number;
  typedBodyLength: number;
  showsCaret: boolean;
  showsPhoto: boolean;
  className?: string;
}

// 피드 공시 카드 모양을 그대로 줄여 쓴다 (시안)
function DemoPostCard({
  isCompact,
  typedTitleLength,
  typedBodyLength,
  showsCaret,
  showsPhoto,
  className,
}: DemoPostCardProps) {
  // 본문을 쓰기 시작하면 커서가 본문으로 옮겨 간다
  const caretLine = !showsCaret ? null : typedBodyLength > 0 ? 'body' : 'title';
  const caret = (
    <span className="ml-px inline-block h-3.5 w-px animate-caret-blink bg-grey-8 align-[-2px] motion-reduce:animate-none" />
  );

  return (
    <div className={cn(DEMO_CARD_CLASS, className)}>
      <div className={cn(DEMO_CARD_CONTENT_CLASS, 'px-2.5')}>
        <div className="flex flex-col gap-2 p-3">
          <div className="flex items-center gap-2.5">
            <StockAvatar name="서연제약" color={1} className="size-8 text-title4" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex items-start justify-between gap-0.5 text-body3 text-grey-6">
                <span>서연제약</span>
                <span>방금</span>
              </div>
              <p className="h-5 truncate text-title4 text-grey-8">
                {typed(DEMO_POST_TITLE, typedTitleLength)}
                {caretLine === 'title' && caret}
              </p>
            </div>
          </div>
          <p className="h-6 text-body1 text-grey-8">
            {typed(DEMO_POST_BODY, typedBodyLength)}
            {caretLine === 'body' && caret}
          </p>
          {/* 줄일 때 사진 자리를 서서히 접어, 아래 카드가 간격을 지킨 채 따라 올라오게 한다 */}
          <div
            className={cn(
              'grid transition-[grid-template-rows,margin] duration-500 ease-out',
              isCompact ? '-mt-2 grid-rows-[0fr]' : 'grid-rows-[1fr]',
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="h-50 overflow-hidden rounded-md bg-grey-1">
                <img
                  src={datePhoto}
                  alt=""
                  className={cn(
                    'size-full object-cover transition-opacity duration-350',
                    !showsPhoto && 'opacity-0',
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DemoPostCard;
