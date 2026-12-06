// 웹소켓 내 알림 토픽 (/topic/leagues/{leagueId}/players/{playerId}/alerts, docs/ws/alerts.md)
// 내가 요청하지 않았는데 바뀐 일만 온다 (대기 주문 체결, 거래일 전환, 내 공시·제보의 뉴스 생성 결과). 메시지 하나가 토스트 하나

import type { NewsId, NewsType } from '@/apis/domains/news/news.types';

/**
 * TRADE_EXECUTED 대기 중이던 내 주문이 체결됨 (대기 주문 1건당 1회, 설계서 공통 5-5)
 * ORDER_EXPIRED 새 거래일이 시작돼 대기 중이던 내 주문이 만료됨 (설계서 공통 5-2)
 * TRADING_DAY_CHANGED 새 거래일이 시작됨, 만료된 내 주문 없음 (설계서 공통 5-3)
 * NEWS_PUBLISHED 내 공시·제보로 AI 뉴스가 게시됨 (제보는 설계서 v2.1 뉴스 제보 2-2)
 * NEWS_SKIPPED 내 공시·제보의 내용이 부족해 뉴스를 만들지 않음 (제보 2-3)
 * NEWS_FAILED 내 공시·제보의 뉴스 생성이 실패함 (제보 2-4)
 * LEAGUE_ENDED 리그가 종료됨 (결과 집계 전에 온다, 같은 리그에 여러 번 올 수 있다)
 * 그 밖의 값(DISCLOSURE·NEWS·LEAGUE)은 예약값이라 지금은 오지 않는다. 모르는 값도 문구는 보여 준다
 */
export type AlertType =
  | 'TRADE_EXECUTED'
  | 'ORDER_EXPIRED'
  | 'TRADING_DAY_CHANGED'
  | 'NEWS_PUBLISHED'
  | 'NEWS_SKIPPED'
  | 'NEWS_FAILED'
  | 'LEAGUE_ENDED';

export interface AlertResponse {
  alertType: AlertType | (string & {});
  /** 화면에 그대로 보여 주는 문구 (제보 내용 부족은 두 줄) */
  message: string;
  /** 확인하기를 누르면 갈 프론트 경로. null이면 확인하기 없음 (뉴스 알림은 늘 null) */
  url: string | null;
  /** 뉴스 알림의 원문 종류 (공시 DISCLOSURE, 제보 REPORT). 뉴스 알림이 아니면 null */
  newsType: NewsType | null;
  /** 뉴스 알림의 뉴스 ID. 뉴스 알림이 아니면 null */
  newsId: NewsId | null;
}
