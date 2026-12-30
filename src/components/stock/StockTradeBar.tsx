import type { OrderSide } from '@/apis/domains/order/order.types';
import type { RoomId } from '@/apis/domains/room/room.types';
import type { StockId } from '@/apis/domains/stock/stock.types';
import { useOpenOverlay } from '@/hooks/useOverlay';
import { TOAST_ANCHOR_PROPS } from '@/libs/notify';

interface StockTradeBarProps {
  roomId: RoomId;
  stockId: StockId;
  /** 이 종목을 갖고 있을 때만 팔기. 없으면 사기만 꽉 차게 (시안 '종목/사기') */
  canSell: boolean;
}

// 종목 화면 하단 팔기/사기 (차트, 내 주식). 종목 화면은 바깥 틀이 스크롤해서 sticky로 붙인다
// 주문은 오버레이로 열어서, 닫으면 보던 탭이 그대로 이어진다. 시안 선은 크기 안쪽이라 inset 그림자로 그린다
function StockTradeBar({ roomId, stockId, canSell }: StockTradeBarProps) {
  const openOverlay = useOpenOverlay();
  const openOrder = (side: OrderSide) => openOverlay({ type: 'order', roomId, stockId, side });

  return (
    <div
      {...TOAST_ANCHOR_PROPS}
      className="sticky bottom-0 z-20 mt-auto flex shrink-0 gap-2 bg-white px-3 pt-2 pb-3 shadow-[inset_0_1px_0_var(--color-grey-2)]"
    >
      {canSell && (
        <button
          type="button"
          className="flex h-12 flex-1 items-center justify-center rounded-md bg-ns-sell text-button2 text-white"
          onClick={() => openOrder('SELL')}
        >
          팔기
        </button>
      )}
      <button
        type="button"
        className="flex h-12 flex-1 items-center justify-center rounded-md bg-ns-buy text-button2 text-white"
        onClick={() => openOrder('BUY')}
      >
        사기
      </button>
    </div>
  );
}

export default StockTradeBar;
