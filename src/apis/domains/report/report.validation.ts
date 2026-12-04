/** 제보 본문 최대 글자 수 (서비스 정책 3.4: 1~300자) */
export const REPORT_BODY_MAX_LENGTH = 300;
/** 첨부 이미지 최대 개수 (서비스 정책 3.4) */
export const REPORT_MAX_IMAGES = 4;
/** 첨부할 수 있는 이미지 형식: JPEG(.jpg/.jpeg), PNG (서비스 정책 3.4) */
export const REPORT_IMAGE_TYPES = ['image/jpeg', 'image/png'];
/** 첨부 이미지 한 장의 최대 용량: 50MB (뉴스 제보 5) */
export const REPORT_IMAGE_MAX_MB = 50;

/** '제보' 버튼 활성화 조건: 종목 선택 + 본문 1자 이상 (사진은 선택) */
export const isReportFilled = (stockId: number | null, body: string): boolean =>
  stockId !== null && body.trim() !== '';
