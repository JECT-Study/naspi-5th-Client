export type UserId = number;

// 내 이름 조회·수정 응답 (GET·POST /api/members/me/name)
// 내 정보 API는 이름만 준다
export interface MyName {
  name: string;
}

export interface UpdateMyNameRequest {
  name: string;
}
