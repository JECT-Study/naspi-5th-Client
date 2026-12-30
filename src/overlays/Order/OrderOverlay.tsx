import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { assetKeys, assetQueries } from '@/apis/domains/asset/asset.queries';
import type { MyAssets } from '@/apis/domains/asset/asset.types';
import { orderKeys } from '@/apis/domains/order/order.queries';
import { createOrder } from '@/apis/domains/order/order.service';
import {
  ORDER_ERROR_CODE,
  type CreateOrderRequest,
  type OrderSide,
} from '@/apis/domains/order/order.types';
import {
  SIDE_LABEL,
  getMaxBuyQuantity,
  getOrderExecutedMessage,
} from '@/apis/domains/order/order.utils';
import { ORDER_MESSAGES } from '@/apis/domains/order/order.validation';
import type { RoomId } from '@/apis/domains/room/room.types';
import { stockQueries } from '@/apis/domains/stock/stock.queries';
import type { StockDetail, StockId } from '@/apis/domains/stock/stock.types';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';
import LoadError from '@/components/status/LoadError';
import TaskHeader from '@/components/header/TaskHeader';
import { getPriceColorClass } from '@/components/stock/priceColor';
import { useCloseOverlay } from '@/hooks/useOverlay';
import { getApiErrorCode } from '@/libs/apiError';
import { notify, TOAST_ANCHOR_PROPS } from '@/libs/notify';
import { cn } from '@/utils/cn';
import { formatNumber, formatRate, formatSignedNumber } from '@/utils/format';
import NumberField from './components/NumberField';
import NumericKeypad from './components/NumericKeypad';
import PriceChangeHelp from './components/PriceChangeHelp';
import { applyKeypadKey, type KeypadKey } from './components/keypad';

interface OrderOverlayProps {
  roomId: RoomId;
  stockId: StockId;
  side: OrderSide;
}

// 주문 사이에 주가가 바뀌어 서버가 거절한 경우도 수량 칸에 안내한다
const SHORTAGE_ERROR_CODES: readonly string[] = [
  ORDER_ERROR_CODE.INSUFFICIENT_CASH,
  ORDER_ERROR_CODE.INSUFFICIENT_SHARES,
];

const getOrderTitle = (stockName: string, side: OrderSide) =>
  `${stockName} ${SIDE_LABEL[side]} 주문`;

interface OrderFormProps {
  roomId: RoomId;
  side: OrderSide;
  stock: StockDetail;
  assets: MyAssets;
}

// 수량 칸밖에 없어서 주문 버튼을 누를 때를 칸을 벗어나는 때로 보고 검사한다 (FE_DECISIONS)
// 오류가 떠 있으면 버튼을 끄고, 수량을 고치면 오류를 지운다 (주문 3, 4)
function OrderForm({ roomId, side, stock, assets }: OrderFormProps) {
  const queryClient = useQueryClient();
  const closeOverlay = useCloseOverlay();
  const { stockId } = stock;
  const [quantity, setQuantity] = useState(0);
  const [error, setError] = useState<string>();
  // 오버레이를 열 때 만든다. 응답을 못 받고 다시 누르면 같은 값을 보내 서버가 두 번 체결하지 않는다
  const [requestId] = useState(() => crypto.randomUUID());

  const holding = assets.holdings.find((item) => item.stockId === stockId);
  const maxQuantity =
    side === 'BUY' ? getMaxBuyQuantity(stock.price, assets.cash) : (holding?.quantity ?? 0);
  const shortageMessage =
    side === 'BUY' ? ORDER_MESSAGES.cashShortage : ORDER_MESSAGES.sharesShortage;

  const { mutate, isPending } = useMutation({
    mutationFn: (request: CreateOrderRequest) => createOrder(roomId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assetKeys.room(roomId) });
      queryClient.invalidateQueries({ queryKey: orderKeys.room(roomId) });
      notify.success(getOrderExecutedMessage(stock.name, side), {
        link: { label: '확인하기', to: `/leagues/${roomId}/stocks/${stockId}/mine` },
      });
      closeOverlay();
    },
    meta: { action: '주문 접수', handledErrors: SHORTAGE_ERROR_CODES },
    onError: (mutationError) => {
      const code = getApiErrorCode(mutationError);
      if (code === ORDER_ERROR_CODE.INSUFFICIENT_CASH) setError(ORDER_MESSAGES.cashShortage);
      if (code === ORDER_ERROR_CODE.INSUFFICIENT_SHARES) setError(ORDER_MESSAGES.sharesShortage);
    },
  });

  const changeQuantity = (next: number) => {
    setQuantity(next);
    setError(undefined);
  };

  const handleKeypadPress = (key: KeypadKey) => changeQuantity(applyKeypadKey(quantity, key));

  const handleSubmit = () => {
    if (quantity > maxQuantity) {
      setError(shortageMessage);
      return;
    }
    mutate({ stockId, side, quantity, requestId });
  };

  return (
    <>
      <TaskHeader title={getOrderTitle(stock.name, side)} />
      <main className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto py-2">
        <section className="flex flex-col gap-1 px-6 py-0.5">
          <p className="text-title3 text-grey-8">현재가</p>
          <p className="text-heading1 text-grey-8">{formatNumber(stock.price)}원</p>
          <p className={cn('text-body1-5', getPriceColorClass(stock.change))}>
            {formatSignedNumber(stock.change)}원 ({formatRate(stock.changeRate)})
          </p>
        </section>

        <div className="flex flex-col gap-2 px-6">
          <PriceChangeHelp />
          <NumberField
            label="수량"
            unit="주"
            value={quantity}
            error={error}
            onActivate={() => {}}
            isActive
            onChange={changeQuantity}
            hint={`예상 ${formatNumber(stock.price * quantity)}원`}
          />
          <p className="flex gap-2 text-body3">
            {side === 'BUY' ? (
              <>
                <span className="text-grey-5">사용 가능한 현금</span>
                <span className="text-grey-8">{formatNumber(assets.cash)}원</span>
              </>
            ) : (
              <>
                <span className="text-grey-5">판매 가능한 주식</span>
                <span className="text-grey-8">{formatNumber(holding?.quantity ?? 0)}주</span>
              </>
            )}
          </p>
        </div>
      </main>
      {/* 키패드와 주문 버튼은 화면 아래에 늘 붙어 있다 */}
      <footer {...TOAST_ANCHOR_PROPS} className="flex shrink-0 flex-col bg-white">
        <NumericKeypad onPress={handleKeypadPress} />
        <div className="px-4.5 pt-7.5 pb-6.75">
          <Button
            className={cn(
              'w-full',
              side === 'BUY'
                ? '[--button-color:var(--color-ns-buy)]'
                : '[--button-color:var(--color-ns-sell)]',
            )}
            disabled={quantity <= 0 || error !== undefined}
            isPending={isPending}
            onClick={handleSubmit}
          >
            {SIDE_LABEL[side]} 주문하기
          </Button>
        </div>
      </footer>
    </>
  );
}

// 매수 주문·매도 주문 (오버레이, 종목 화면의 사기/팔기). 현재가로만 주문한다
function OrderOverlay({ roomId, stockId, side }: OrderOverlayProps) {
  const stock = useQuery(stockQueries.detail(roomId, stockId));
  const assets = useQuery(assetQueries.mine(roomId));

  if (stock.data && assets.data) {
    return <OrderForm roomId={roomId} side={side} stock={stock.data} assets={assets.data} />;
  }

  const title = getOrderTitle(stock.data?.name ?? '', side);
  return (
    <>
      <TaskHeader title={title} />
      {stock.isError || assets.isError ? (
        <LoadError
          onRetry={() => {
            if (stock.isError) stock.refetch();
            if (assets.isError) assets.refetch();
          }}
        />
      ) : (
        // 시안 없음: 현재가와 입력칸 자리만 스켈레톤으로
        <div className="flex flex-col gap-2 px-6 pt-3">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-6 h-16 rounded-md bg-grey-1" />
        </div>
      )}
    </>
  );
}

export default OrderOverlay;
