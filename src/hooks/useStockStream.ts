import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { marketQueries } from '@/apis/domains/market/market.queries';
import { subscribeBars } from '@/apis/domains/market/market.socket';
import { BAR_INTERVALS, applyBarPair } from '@/apis/domains/market/market.utils';
import type { RoomId } from '@/apis/domains/room/room.types';
import { toOrderbook } from '@/apis/domains/stock/stock.mapper';
import { stockQueries } from '@/apis/domains/stock/stock.queries';
import { subscribeOrderbook } from '@/apis/domains/stock/stock.socket';
import type { StockId } from '@/apis/domains/stock/stock.types';

/**
 * 종목 차트 화면에 있는 동안: 호가 토픽을 종목 상세의 호가에, 봉을 간격별 봉 목록에 반영한다
 * 리그가 진행 중일 때만 구독한다 (enabled. 진행 중이 아닐 때 호가를 구독하면 서버가 연결 전체를 끊는다)
 * 현재가는 리그 시세 토픽(useTickerStream)이 맡는다
 */
export const useStockStream = (roomId: RoomId, stockId: StockId, enabled: boolean) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;
    const stopOrderbook = subscribeOrderbook(roomId, stockId, (payload) => {
      // 스냅숏(REST)이 오기 전(prev 없음)에 온 메시지는 무시한다
      queryClient.setQueryData(stockQueries.detail(roomId, stockId).queryKey, (prev) =>
        prev ? { ...prev, orderbook: toOrderbook(payload) } : prev,
      );
    });
    const stopBars = subscribeBars(roomId, stockId, (bars) => {
      // 과거 봉(REST)을 아직 안 받은 간격(prev 없음)이나 메시지에 없는 간격은 건너뛴다
      BAR_INTERVALS.forEach((interval) => {
        const pair = bars[interval];
        if (!pair) return;
        queryClient.setQueryData(marketQueries.bars(roomId, stockId, interval).queryKey, (prev) =>
          prev ? applyBarPair(prev, pair) : prev,
        );
      });
    });
    return () => {
      stopOrderbook();
      stopBars();
    };
  }, [queryClient, roomId, stockId, enabled]);
};
