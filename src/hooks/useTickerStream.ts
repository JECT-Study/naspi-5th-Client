import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { RoomId } from '@/apis/domains/room/room.types';
import { applyStockQuoteToDetail, applyStockQuotes } from '@/apis/domains/stock/stock.mapper';
import { stockQueries } from '@/apis/domains/stock/stock.queries';
import { subscribeStockQuotes } from '@/apis/domains/stock/stock.socket';

/**
 * 리그 시세 토픽을 종목 목록과, 조회해 둔 종목 상세에 덮어쓴다 (docs/ws/stocks.md)
 * 리그가 진행 중인 동안만 구독한다 (enabled). 시장 탭, 종목 헤더, 주문 시트 현재가가 바뀐다
 */
export const useTickerStream = (roomId: RoomId, enabled: boolean) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;
    return subscribeStockQuotes(roomId, (quotes) => {
      // 아직 조회하지 않은 캐시(prev 없음)는 건드리지 않는다. 처음 값은 REST로 받는다
      queryClient.setQueryData(stockQueries.list(roomId).queryKey, (prev) =>
        prev ? applyStockQuotes(prev, quotes) : prev,
      );
      quotes.forEach((quote) => {
        queryClient.setQueryData(stockQueries.detail(roomId, quote.stockId).queryKey, (prev) =>
          prev ? applyStockQuoteToDetail(prev, quote) : prev,
        );
      });
    });
  }, [queryClient, roomId, enabled]);
};
