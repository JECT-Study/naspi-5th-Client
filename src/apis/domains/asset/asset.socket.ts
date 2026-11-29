import type { RoomId } from '@/apis/domains/room/room.types';
import { subscribeTopic } from '@/apis/socket';
import { isMockServerEnabled } from '@/libs/mockServer';
import { toMyAssets } from './asset.mapper';
import type { AssetTopicPayload, MyAssets } from './asset.types';

const noop = () => {};

/**
 * 내 자산 (docs/ws/assets.md). 구독 해제 함수를 반환한다
 * playerId는 이 리그의 내 플레이어 ID (내 자산 REST 응답의 playerId). 회원 ID를 넣으면 서버가 연결 전체를 끊는다
 * 그 시점의 전체 상태라 asOf(계산 시각)가 이미 반영한 것보다 이른 메시지는 버린다
 * 가짜 서버(?msw)는 자산 스트림이 없다 (체결 알림을 받으면 REST로 다시 받는다)
 */
export const subscribeMyAssets = (
  roomId: RoomId,
  playerId: number,
  onAssets: (assets: MyAssets) => void,
): (() => void) => {
  if (isMockServerEnabled()) return noop;
  return subscribeTopic<AssetTopicPayload>(
    `/topic/leagues/${roomId}/players/${playerId}/assets`,
    (payload) => onAssets(toMyAssets(payload)),
    { latestKey: (payload) => payload.asOf },
  );
};
