// API layer type
// 웹소켓 내 알림 토픽 (/topic/leagues/{leagueId}/players/{playerId}/alerts, docs/ws/alerts.md)
// 내가 요청하지 않았는데 내 주문 상태가 바뀐 경우만 온다. 메시지 하나가 토스트 하나

/**
 * TRADE_EXECUTED 대기 중이던 내 주문이 체결됨 (대기 주문 1건당 1회)
 * ORDER_EXPIRED 새 거래일이 시작돼 대기 중이던 내 주문이 만료됨 (설계서 공통 5-2)
 * TRADING_DAY_CHANGED 새 거래일이 시작됨, 만료된 내 주문 없음 (설계서 공통 5-3)
 * 그 밖의 값(DISCLOSURE·NEWS·LEAGUE)은 예약값이라 지금은 오지 않는다. 모르는 값도 문구는 보여 준다
 */
export type AlertType = 'TRADE_EXECUTED' | 'ORDER_EXPIRED' | 'TRADING_DAY_CHANGED';

export interface AlertResponse {
  alertType: AlertType | (string & {});
  /** 화면에 그대로 보여 주는 문구 */
  message: string;
  /** 확인하기를 누르면 갈 프론트 경로. null이면 확인하기 없음 */
  url: string | null;
}
