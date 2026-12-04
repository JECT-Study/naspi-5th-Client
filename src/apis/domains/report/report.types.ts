// 위: 서버 응답 그대로 (Swagger 뉴스 제보). 아래: 화면이 쓰는 모양 (report.service가 바꾼다)

import type { NewsId } from '@/apis/domains/news/news.types';
import type { StockId } from '@/apis/domains/stock/stock.types';

/** 뉴스 제보 API 실패 코드 (Swagger) */
export const REPORT_ERROR_CODE = {
  /** JPEG·PNG가 아니거나 파일 내용이 확장자와 다름 */
  INVALID_IMAGE_TYPE: '600',
  /** 빈 파일이거나 50MB 초과 */
  INVALID_IMAGE_SIZE: '601',
  /** 이미지 5개 이상 */
  TOO_MANY_IMAGES: '602',
} as const;

// ── 서버 응답 (POST /api/leagues/{leagueId}/stocks/{stockId}/reports, multipart) ──

export interface ReportResponse {
  reportId: number;
  stockId: StockId;
  body: string;
  tradingDay: number;
  createdAt: string;
  imageIds: number[];
  /** 생성 중인 뉴스 ID. 생성 결과 알림을 이 ID로 찾는다 */
  newsId: NewsId;
}

// ── 화면 모양 ──

export interface SubmitReportRequest {
  body: string;
  images: File[];
}

export interface SubmitReportResponse {
  newsId: NewsId;
}
