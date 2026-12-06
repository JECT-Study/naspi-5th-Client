import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { assetKeys, assetQueries } from '@/apis/domains/asset/asset.queries';
import { subscribeMyAssets } from '@/apis/domains/asset/asset.socket';
import { disclosureKeys } from '@/apis/domains/disclosure/disclosure.queries';
import { feedKeys } from '@/apis/domains/feed/feed.queries';
import { subscribeMyAlerts } from '@/apis/domains/notification/notification.socket';
import type { AlertResponse } from '@/apis/domains/notification/notification.types';
import { orderKeys } from '@/apis/domains/order/order.queries';
import { roomKeys } from '@/apis/domains/room/room.queries';
import type { RoomId } from '@/apis/domains/room/room.types';
import { reportLeagueEnded } from '@/libs/leagueEnded';
import { notify } from '@/libs/notify';

const NEWS_FAILED_MESSAGE = '뉴스 생성에 실패했어요. 다시 시도해 주세요.';

/**
 * 리그가 진행 중인 동안 내 자산·내 알림 토픽을 구독한다 (docs/ws/assets.md, alerts.md)
 * - 구독 경로의 playerId는 내 자산 REST 응답에서 얻는다 (회원 ID가 아님)
 * - 내 자산: 받은 값으로 내 자산 캐시를 통째로 덮어쓴다 (내 자산, 주문 시트의 사용 가능 현금·판매 가능 수량)
 * - 내 알림: 서버 문구 그대로 토스트를 띄우고, 바뀐 주문·리그·피드 정보를 다시 받는다
 */
export const useMyAccountStream = (roomId: RoomId, enabled: boolean) => {
  const queryClient = useQueryClient();
  // 리그 시작 전에는 자산이 없어 조회가 실패하므로 진행 중일 때만 받는다
  const { data: playerId } = useQuery({
    ...assetQueries.mine(roomId),
    enabled,
    select: (assets) => assets.playerId,
  });

  useEffect(() => {
    if (!enabled || playerId === undefined) return;

    const handleAlert = ({ alertType, message: serverMessage, url, newsType }: AlertResponse) => {
      // 토스트는 2줄까지라 서버 문구의 줄바꿈 대신 이어서 보여 준다 (제보 내용 부족 문구가 3줄로 넘쳐 잘림)
      const message = serverMessage.replace(/\n/g, ' ');
      // 확인하기는 서버가 준 경로로. null이면 확인하기 없음 (거래일 전환)
      const link = url ? { label: '확인하기', to: url } : undefined;
      switch (alertType) {
        // 대기 중이던 내 주문이 체결됨 (설계서 공통 5-5): 대기 주문·주문 내역을 다시 받는다
        // 자산은 내 자산 토픽으로 오지만, 가짜 서버는 자산 스트림이 없어 같이 다시 받는다
        case 'TRADE_EXECUTED':
          notify.success(message, { link });
          queryClient.invalidateQueries({ queryKey: orderKeys.room(roomId) });
          queryClient.invalidateQueries({ queryKey: assetKeys.room(roomId) });
          return;
        // 새 거래일 (설계서 공통 5-2 주문 만료, 5-3 만료 없음)
        // 거래일 번호, 새 기준가·상하한가(시세 토픽은 첫 체결 전까지 안 온다), 만료된 주문, 자산을 다시 받는다
        case 'ORDER_EXPIRED':
        case 'TRADING_DAY_CHANGED':
          notify.announce(message, { link });
          queryClient.invalidateQueries({ queryKey: roomKeys.room(roomId) });
          return;
        // 내 공시·제보의 뉴스 생성 결과: 게시되면 피드·종목별 뉴스 목록에 새 뉴스가 생기고,
        // 실패하면 공시 상세에 다시 생성 버튼이 생기므로 피드·공시를 다시 받는다 (내용 부족은 화면이 바뀌지 않는다)
        case 'NEWS_PUBLISHED':
          notify.success(message);
          queryClient.invalidateQueries({ queryKey: feedKeys.room(roomId) });
          queryClient.invalidateQueries({ queryKey: disclosureKeys.room(roomId) });
          return;
        // 공시 내용 부족은 띄우지 않는다 (기획 요청)
        case 'NEWS_SKIPPED':
          if (newsType !== 'DISCLOSURE') notify.error(message);
          return;
        // 서버 문구 대신 시안 문구 (FE_DECISIONS 기획 19)
        case 'NEWS_FAILED':
          notify.error(NEWS_FAILED_MESSAGE);
          queryClient.invalidateQueries({ queryKey: disclosureKeys.room(roomId) });
          return;
        // 토스트 없이 결과 화면으로 간다 (RoomLayout)
        case 'LEAGUE_ENDED':
          reportLeagueEnded();
          return;
        // 모르는 종류(예약값 DISCLOSURE·NEWS·LEAGUE 등)는 문구만 기본 모양으로 보여 준다
        default:
          notify.announce(message, { link });
      }
    };

    const stopAssets = subscribeMyAssets(roomId, playerId, (assets) => {
      queryClient.setQueryData(assetQueries.mine(roomId).queryKey, assets);
    });
    const stopAlerts = subscribeMyAlerts(roomId, playerId, handleAlert);
    return () => {
      stopAssets();
      stopAlerts();
    };
  }, [queryClient, roomId, playerId, enabled]);
};
