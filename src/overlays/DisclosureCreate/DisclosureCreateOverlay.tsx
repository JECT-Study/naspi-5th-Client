import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useBlocker, useNavigate } from 'react-router';
import { createDisclosure } from '@/apis/domains/disclosure/disclosure.service';
import { DISCLOSURE_ERROR_CODE } from '@/apis/domains/disclosure/disclosure.types';
import {
  DISCLOSURE_CONTENT_MAX_LENGTH,
  DISCLOSURE_IMAGE_MAX_MB,
  DISCLOSURE_IMAGE_TYPES,
  DISCLOSURE_MAX_IMAGES,
  DISCLOSURE_TITLE_MAX_LENGTH,
  isDisclosureFilled,
} from '@/apis/domains/disclosure/disclosure.validation';
import { feedKeys } from '@/apis/domains/feed/feed.queries';
import type { RoomId } from '@/apis/domains/room/room.types';
import { stockQueries } from '@/apis/domains/stock/stock.queries';
import type { StockId } from '@/apis/domains/stock/stock.types';
import ImageAttachments from '@/components/compose/ImageAttachments';
import ImagePickerButtons from '@/components/compose/ImagePickerButtons';
import CharCounter from '@/components/ui/CharCounter';
import ConfirmModal from '@/components/overlay/ConfirmModal';
import TaskHeader from '@/components/header/TaskHeader';
import { useAutoHeight } from '@/hooks/useAutoHeight';
import { useImageAttachments } from '@/hooks/useImageAttachments';
import { isForcedNavigation } from '@/hooks/useOverlay';
import { getApiErrorCode } from '@/libs/apiError';
import { notify } from '@/libs/notify';
import { cn } from '@/utils/cn';
import { countGraphemes } from '@/utils/graphemes';
import { maxLengthHandlers } from '@/utils/maxLength';

// 서버가 사진을 받지 않은 경우 (600 형식, 601 빈 파일·50MB 초과, 602 5장 이상)
const IMAGE_ERROR_CODES: readonly string[] = [
  DISCLOSURE_ERROR_CODE.INVALID_IMAGE_TYPE,
  DISCLOSURE_ERROR_CODE.INVALID_IMAGE_SIZE,
  DISCLOSURE_ERROR_CODE.TOO_MANY_IMAGES,
];

// 제목·본문 글자 수는 입력을 시작하면 글 아래 비워 둔 자리(pb-8) 안에 둔다
const COUNTER_POSITION_CLASS = 'pointer-events-none absolute right-3 bottom-1.5';

interface DisclosureCreateOverlayProps {
  roomId: RoomId;
}

// 공시 쓰기 (오버레이): 내 종목에 제목(30자)·본문(300자)·이미지(최대 4장)를 게시한다 (서비스 정책 3.1)
// 작성 중에 닫으려 하면(X, 뒤로 가기 = 오버레이 기록 빼기) 그만둘지 묻는다
function DisclosureCreateOverlay({ roomId }: DisclosureCreateOverlayProps) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: stocks } = useQuery(stockQueries.list(roomId));
  const myStock = stocks?.find((stock) => stock.isMine);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  useAutoHeight(titleRef, title);
  useAutoHeight(contentRef, content);
  const {
    images,
    add: addImages,
    remove: removeImage,
  } = useImageAttachments({
    maxCount: DISCLOSURE_MAX_IMAGES,
    types: DISCLOSURE_IMAGE_TYPES,
    maxMb: DISCLOSURE_IMAGE_MAX_MB,
  });
  // 게시에 성공해 나갈 때는 묻지 않는다
  const isPublishedRef = useRef(false);

  const hasDraft = title.trim() !== '' || content.trim() !== '' || images.length > 0;
  // 리그 시작·종료로 화면이 옮겨질 때는 묻지 않는다 (리그가 끝나면 작성도 끝)
  const blocker = useBlocker(
    ({ nextLocation }) => hasDraft && !isPublishedRef.current && !isForcedNavigation(nextLocation),
  );

  const { mutate, isPending } = useMutation({
    mutationFn: (stockId: StockId) =>
      createDisclosure(roomId, stockId, {
        title: title.trim(),
        content: content.trim(),
        images,
      }),
    // 게시하면 그 공시 상세로 간다 (공시 쓰기 2). 오버레이 기록을 상세로 바꿔서, 상세에서 뒤로 가면 원래 화면
    onSuccess: ({ disclosureId }, stockId) => {
      isPublishedRef.current = true;
      queryClient.invalidateQueries({ queryKey: feedKeys.room(roomId) });
      notify.success('공시가 게시되었어요.');
      navigate(`/leagues/${roomId}/stocks/${stockId}/disclosures/${disclosureId}`, {
        replace: true,
      });
    },
    // 서버가 사진을 받지 않으면(형식·용량·장수) 이미지 업로드 실패 안내 (공시 쓰기 4-4)
    // 그 밖의 실패는 작성한 내용을 그대로 두고 공통 토스트 (libs/queryClient)
    onError: (error) => {
      if (IMAGE_ERROR_CODES.includes(getApiErrorCode(error) ?? '')) {
        notify.error('이미지를 업로드하지 못했어요.');
      }
    },
    meta: { action: '게시', handledErrors: IMAGE_ERROR_CODES },
  });

  return (
    <>
      <TaskHeader
        title="새 공시"
        action={{
          label: '게시',
          // 내 종목을 알아야 보낼 수 있다 (공시는 내 종목에만 쓴다)
          disabled: !isDisclosureFilled(title, content) || !myStock,
          isPending,
          onClick: () => {
            if (myStock) mutate(myStock.stockId);
          },
        }}
      />
      {/* 폼 아래 빈 곳을 눌러도 내용 칸에 입력되게 한다 */}
      <main
        className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2"
        onClick={(event) => {
          if (event.target === event.currentTarget) contentRef.current?.focus();
        }}
      >
        <div className="flex flex-col gap-6 px-6 pt-5 pb-4">
          <div className="flex flex-col gap-1">
            <span className="text-body1-5 text-grey-7">{myStock?.name}</span>
            <div className="relative">
              <textarea
                ref={titleRef}
                aria-label="제목"
                placeholder="제목을 입력해 주세요."
                rows={1}
                value={title}
                className={cn(
                  'block w-full resize-none text-heading3 text-grey-8 outline-none placeholder:text-grey-8',
                  title.length > 0 && 'pb-8',
                )}
                // 제목은 한 줄 글이라 Enter로 줄을 바꾸지 않는다 (화면에서만 길면 줄바꿈)
                onKeyDown={(event) => {
                  if (event.key === 'Enter') event.preventDefault();
                }}
                // 글자 수는 보이는 글자 단위 (이모지도 1자, utils/maxLength)
                {...maxLengthHandlers<HTMLTextAreaElement>(DISCLOSURE_TITLE_MAX_LENGTH, (event) =>
                  // 붙여넣은 줄바꿈도 빼서 제목을 한 줄 글로 둔다
                  setTitle(event.target.value.replace(/\n/g, ' ')),
                )}
              />
              <CharCounter
                length={countGraphemes(title)}
                max={DISCLOSURE_TITLE_MAX_LENGTH}
                className={COUNTER_POSITION_CLASS}
              />
            </div>
          </div>
          {/* 처음엔 안내 두 줄 높이, 쓰는 만큼 늘어난다 */}
          <div className="relative">
            <textarea
              ref={contentRef}
              aria-label="내용"
              placeholder={
                '오늘 있었던 일을 친구들과 공유해 주세요.\n작성한 소식을 바탕으로 AI 공시브리핑이 발행돼요.'
              }
              rows={2}
              value={content}
              className={cn(
                'block w-full resize-none text-body1-5 text-grey-8 outline-none placeholder:text-grey-6',
                content.length > 0 && 'pb-8',
              )}
              {...maxLengthHandlers<HTMLTextAreaElement>(DISCLOSURE_CONTENT_MAX_LENGTH, (event) =>
                setContent(event.target.value),
              )}
            />
            <CharCounter
              length={countGraphemes(content)}
              max={DISCLOSURE_CONTENT_MAX_LENGTH}
              className={COUNTER_POSITION_CLASS}
            />
          </div>
          <ImageAttachments images={images} onRemove={removeImage} />
        </div>
      </main>
      <ImagePickerButtons accept={DISCLOSURE_IMAGE_TYPES} onSelect={addImages} />

      {blocker.state === 'blocked' && (
        <ConfirmModal
          title="공시 작성을 그만둘까요?"
          description="작성하신 내용은 저장되지 않아요."
          cancelLabel="계속 작성하기"
          confirmLabel="그만두기"
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        />
      )}
    </>
  );
}

export default DisclosureCreateOverlay;
