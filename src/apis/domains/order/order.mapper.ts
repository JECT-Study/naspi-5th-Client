import { withKstOffset } from '@/utils/date';
import type { CompletedOrder, TradeHistoryItem } from './order.types';

// 서버(매매) → 화면 모양. 일시는 KST에 시간대를 붙여 둔다 (utils/date withKstOffset)

export const toCompletedOrder = (trade: TradeHistoryItem): CompletedOrder => ({
  tradeId: trade.tradeId,
  stockId: trade.stockId,
  stockName: trade.stockName,
  stockColor: trade.stockColor,
  side: trade.side,
  price: trade.price,
  quantity: trade.quantity,
  executedAt: withKstOffset(trade.executedAt),
});
