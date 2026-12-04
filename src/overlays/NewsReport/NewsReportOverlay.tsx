import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useBlocker, useNavigate } from 'react-router';
import { assetQueries } from '@/apis/domains/asset/asset.queries';
import type { NewsId } from '@/apis/domains/news/news.types';
import { subscribeMyAlerts } from '@/apis/domains/notification/notification.socket';
import type { AlertResponse } from '@/apis/domains/notification/notification.types';
import { submitReport } from '@/apis/domains/report/report.service';
import { REPORT_ERROR_CODE } from '@/apis/domains/report/report.types';
import {
  REPORT_BODY_MAX_LENGTH,
  REPORT_IMAGE_MAX_MB,
  REPORT_IMAGE_TYPES,
  REPORT_MAX_IMAGES,
  isReportFilled,
} from '@/apis/domains/report/report.validation';
import type { RoomId } from '@/apis/domains/room/room.types';
import { stockQueries } from '@/apis/domains/stock/stock.queries';
import type { StockId } from '@/apis/domains/stock/stock.types';
import ImageAttachments from '@/components/compose/ImageAttachments';
import ImagePickerButtons from '@/components/compose/ImagePickerButtons';
import TaskHeader from '@/components/header/TaskHeader';
import ConfirmModal from '@/components/overlay/ConfirmModal';
import Modal from '@/components/overlay/Modal';
import LoadError from '@/components/status/LoadError';
import CharCounter from '@/components/ui/CharCounter';
import { SpinnerIcon } from '@/components/ui/icons';
import Select from '@/components/ui/Select';
import { useAutoHeight } from '@/hooks/useAutoHeight';
import { useImageAttachments } from '@/hooks/useImageAttachments';
import { isForcedNavigation } from '@/hooks/useOverlay';
import { getApiErrorCode } from '@/libs/apiError';
import { notify } from '@/libs/notify';
import { cn } from '@/utils/cn';
import { countGraphemes } from '@/utils/graphemes';
import { maxLengthHandlers } from '@/utils/maxLength';

const IMAGE_ERROR_CODES: readonly string[] = Object.values(REPORT_ERROR_CODE);

// 설계서에 값이 없어 정함 (FE_DECISIONS 기획 13)
const GENERATE_TIMEOUT_MS = 60_000;

const RESULT_ALERT_TYPES: readonly string[] = ['NEWS_PUBLISHED', 'NEWS_SKIPPED', 'NEWS_FAILED'];

interface NewsReportOverlayProps {
  roomId: RoomId;
  /** 처음부터 골라 둘 종목 ([종목 - 종목 정보]에서 열 때) */
  stockId?: StockId;
}

// 뉴스 제보 (설계서 v2.2). 보낸 뒤 생성 결과는 내 알림 토픽으로 받는다
// 결과 토스트는 useMyAccountStream이 띄우고, 이 화면은 게시면 뉴스 상세로 이동, 아니면 모달만 닫는다
function NewsReportOverlay({ roomId, stockId: initialStockId }: NewsReportOverlayProps) {
  const navigate = useNavigate();
  const stocks = useQuery(stockQueries.list(roomId));
  const { data: playerId } = useQuery({
    ...assetQueries.mine(roomId),
    select: (assets) => assets.playerId,
  });
  const friendStocks = stocks.data?.filter((stock) => !stock.isMine) ?? [];

  const [stockId, setStockId] = useState<StockId | null>(initialStockId ?? null);
  const [body, setBody] = useState('');
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  useAutoHeight(bodyRef, body);
  const {
    images,
    add: addImages,
    remove: removeImage,
  } = useImageAttachments({
    maxCount: REPORT_MAX_IMAGES,
    types: REPORT_IMAGE_TYPES,
    maxMb: REPORT_IMAGE_MAX_MB,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  // 제보 응답보다 결과 알림이 먼저 올 수 있어서 받아 둔다
  const waitingRef = useRef<{ newsId: NewsId; stockId: StockId } | null>(null);
  const earlyAlertsRef = useRef(new Map<NewsId, AlertResponse>());
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isDoneRef = useRef(false);

  // 생성 중에는 나갈 수 없고(모달을 닫을 수 없음), 쓴 게 있으면 그만둘지 묻는다
  const hasDraft = body.trim() !== '' || images.length > 0;
  const blocker = useBlocker(
    ({ nextLocation }) =>
      !isDoneRef.current && !isForcedNavigation(nextLocation) && (isGenerating || hasDraft),
  );
  const isLeaveBlocked = blocker.state === 'blocked';
  useEffect(() => {
    if (isLeaveBlocked && isGenerating) blocker.reset();
  }, [isLeaveBlocked, isGenerating, blocker]);

  const stopWaiting = () => {
    clearTimeout(timeoutRef.current);
    waitingRef.current = null;
    setIsGenerating(false);
  };
  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const handleResult = (alert: AlertResponse, target: { newsId: NewsId; stockId: StockId }) => {
    stopWaiting();
    if (alert.alertType !== 'NEWS_PUBLISHED') return;
    // 상세에서 뒤로 가면 그 종목의 종목 정보로 가도록 오버레이 기록을 바꾼다
    isDoneRef.current = true;
    const stockPath = `/leagues/${roomId}/stocks/${target.stockId}`;
    navigate(`${stockPath}/info`, { replace: true });
    navigate(`${stockPath}/news/${target.newsId}`);
  };

  const handleAlert = useEffectEvent((alert: AlertResponse) => {
    if (!RESULT_ALERT_TYPES.includes(alert.alertType) || alert.newsId === null) return;
    const target = waitingRef.current;
    if (target?.newsId === alert.newsId) handleResult(alert, target);
    else earlyAlertsRef.current.set(alert.newsId, alert);
  });
  useEffect(() => {
    if (playerId === undefined) return;
    return subscribeMyAlerts(roomId, playerId, handleAlert);
  }, [roomId, playerId]);

  const { mutate } = useMutation({
    mutationFn: (target: StockId) => submitReport(roomId, target, { body: body.trim(), images }),
    onMutate: () => setIsGenerating(true),
    onSuccess: ({ newsId }, target) => {
      const waiting = { newsId, stockId: target };
      const early = earlyAlertsRef.current.get(newsId);
      if (early) {
        handleResult(early, waiting);
        return;
      }
      waitingRef.current = waiting;
      timeoutRef.current = setTimeout(() => {
        stopWaiting();
        notify.requestFailed('뉴스 생성');
      }, GENERATE_TIMEOUT_MS);
    },
    onError: (error) => {
      stopWaiting();
      if (IMAGE_ERROR_CODES.includes(getApiErrorCode(error) ?? '')) {
        notify.error('이미지를 업로드하지 못했어요.');
      }
    },
    meta: { action: '뉴스 생성', handledErrors: IMAGE_ERROR_CODES },
  });

  return (
    <>
      <TaskHeader
        title="새 뉴스"
        action={{
          label: '제보',
          disabled: !isReportFilled(stockId, body),
          isPending: isGenerating,
          onClick: () => {
            if (stockId !== null) mutate(stockId);
          },
        }}
      />
      {stocks.isError ? (
        <main className="flex flex-1 flex-col">
          <LoadError onRetry={() => stocks.refetch()} />
        </main>
      ) : (
        <>
          <main
            className="flex min-h-0 flex-1 flex-col overflow-y-auto py-2"
            onClick={(event) => {
              if (event.target === event.currentTarget) bodyRef.current?.focus();
            }}
          >
            <div className="flex flex-col gap-8 px-6 pt-5 pb-4">
              <section className="flex flex-col gap-4">
                <h2 className="text-title2 text-grey-8">종목 선택</h2>
                <Select
                  label="종목 선택"
                  options={friendStocks.map((stock) => ({
                    value: stock.stockId,
                    label: stock.name,
                  }))}
                  value={stockId}
                  onChange={setStockId}
                />
              </section>
              <section className="flex flex-col gap-4">
                <h2 className="text-title2 text-grey-8">제보 내용</h2>
                <div className="flex flex-col gap-6">
                  <div className="relative">
                    <textarea
                      ref={bodyRef}
                      aria-label="제보 내용"
                      placeholder={
                        '친구의 종목과 관련된 소식을 제보해 주세요.\n제보한 소식을 바탕으로 친구 제보 뉴스가 발행돼요.'
                      }
                      rows={2}
                      value={body}
                      className={cn(
                        'block w-full resize-none text-body1-5 text-grey-8 outline-none placeholder:text-grey-6',
                        body.length > 0 && 'pb-8',
                      )}
                      {...maxLengthHandlers<HTMLTextAreaElement>(REPORT_BODY_MAX_LENGTH, (event) =>
                        setBody(event.target.value),
                      )}
                    />
                    <CharCounter
                      length={countGraphemes(body)}
                      max={REPORT_BODY_MAX_LENGTH}
                      className="pointer-events-none absolute right-3 bottom-1.5"
                    />
                  </div>
                  <ImageAttachments images={images} onRemove={removeImage} />
                </div>
              </section>
            </div>
          </main>
          <ImagePickerButtons accept={REPORT_IMAGE_TYPES} onSelect={addImages} />
        </>
      )}

      {isGenerating && (
        <Modal
          title="AI가 뉴스를 생성하고 있어요..."
          top={<SpinnerIcon className="size-12 text-grey-4" />}
        />
      )}
      {isLeaveBlocked && !isGenerating && (
        <ConfirmModal
          title="뉴스 작성을 그만둘까요?"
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

export default NewsReportOverlay;
