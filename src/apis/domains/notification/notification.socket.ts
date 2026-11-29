import type { RoomId } from '@/apis/domains/room/room.types';
import { subscribeTopic } from '@/apis/socket';
import { isMockServerEnabled } from '@/libs/mockServer';
import { mockAccountServer } from '@/mocks/account.mock';
import type { AlertResponse } from './notification.types';

/**
 * 내 알림 (docs/ws/alerts.md). 구독 해제 함수를 반환한다
 * playerId는 이 리그의 내 플레이어 ID (내 자산 REST 응답의 playerId). 회원 ID를 넣으면 서버가 연결 전체를 끊는다
 * 알림은 상태가 아니라 사건이라, 늦게 도착해도 버리지 않는다 (버리면 알림이 사라진다)
 * 가짜 서버(?msw)는 mock 계좌가 대기 주문 체결 때 같은 모양으로 보낸다
 */
export const subscribeMyAlerts = (
  roomId: RoomId,
  playerId: number,
  onAlert: (alert: AlertResponse) => void,
): (() => void) => {
  if (isMockServerEnabled()) return mockAccountServer.subscribeNotifications(roomId, onAlert);
  return subscribeTopic<AlertResponse>(
    `/topic/leagues/${roomId}/players/${playerId}/alerts`,
    onAlert,
  );
};
