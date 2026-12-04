import { apiClient, unwrap, UPLOAD_TIMEOUT_MS } from '@/apis/client';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import type { ApiResponse } from '@/apis/types';
import type { ReportResponse, SubmitReportRequest, SubmitReportResponse } from './report.types';

/**
 * 뉴스 제보 (multipart). 성공하면 서버가 AI 뉴스를 따로 만들고, 결과는 내 알림 토픽으로 온다
 * 실패: 600·601·602 이미지, 619 본문, 620 내 종목, 621 시작 전, 304 리그에 없는 종목
 */
export const submitReport = (
  roomId: RoomId,
  stockId: StockId,
  { body, images }: SubmitReportRequest,
): Promise<SubmitReportResponse> => {
  const form = new FormData();
  form.append('body', body);
  images.forEach((image) => form.append('images', image));
  return apiClient
    .post<ApiResponse<ReportResponse>>(`/api/leagues/${roomId}/stocks/${stockId}/reports`, form, {
      timeout: UPLOAD_TIMEOUT_MS,
    })
    .then(unwrap)
    .then(({ newsId }) => ({ newsId }));
};
