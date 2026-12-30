import { formatNumber } from '@/utils/format';
import type { CompletedOrder, OrderSide } from './order.types';

export const SIDE_LABEL: Record<OrderSide, string> = { BUY: '매수', SELL: '매도' };

/** 완료된 주문 카드의 아랫줄. 예: "20주 매수" */
export const getOrderSummary = ({ quantity, side }: Pick<CompletedOrder, 'quantity' | 'side'>) =>
  `${formatNumber(quantity)}주 ${SIDE_LABEL[side]}`;

/** 주문 체결 토스트 문구 (공통 5-5) */
export const getOrderExecutedMessage = (stockName: string, side: OrderSide) =>
  `${stockName} ${SIDE_LABEL[side]} 주문이 체결됐어요.`;

/** 지금 현재가로 살 수 있는 최대 수량 */
export const getMaxBuyQuantity = (price: number, cash: number): number =>
  price > 0 ? Math.floor(cash / price) : 0;
