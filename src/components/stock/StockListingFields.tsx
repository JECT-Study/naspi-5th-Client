import type { ListStockRequest } from '@/apis/domains/stock/stock.types';
import type { StockFormErrors } from '@/apis/domains/stock/stock.validation';
import {
  STOCK_DESCRIPTION_MAX_LENGTH,
  STOCK_NAME_MAX_LENGTH,
  normalizeStockName,
} from '@/apis/domains/stock/stock.validation';
import { cn } from '@/utils/cn';
import StockAvatar from './StockAvatar';
import TextArea from '@/components/ui/TextArea';
import TextField from '@/components/ui/TextField';

interface StockListingFieldsProps {
  value: ListStockRequest;
  onChange: (value: ListStockRequest) => void;
  errors?: StockFormErrors;
}

// 상장 직후 모든 종목의 시초가 (서비스 정책 4.2)
const INITIAL_PRICE_LABEL = '10,000원';

// "나의 종목을 상장해 주세요." 미리보기 카드 + 종목 이름·소개 입력 (새 리그의 방장 상장, 종목 상장)
function StockListingFields({ value, onChange, errors = {} }: StockListingFieldsProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* 시안 '종목 미리보기 영역': 테두리 상자(여백 12·8) 안의 카드(좌우 4)를 한 겹으로 합쳐 좌우 여백 12(8 + 4) */}
      <div
        aria-label="상장 미리보기"
        className="box-content flex h-13.5 items-center gap-2 rounded-md border border-grey-3 bg-white px-3 py-3"
      >
        <StockAvatar name={value.name} tone="preview" />
        {/* 입력 전에는 연하게, 입력하면 진하게 */}
        <div className="flex min-w-0 flex-1 flex-col gap-0.75">
          <p className={cn('truncate text-title4', value.name ? 'text-grey-8' : 'text-grey-5')}>
            {value.name || '종목 이름'}
          </p>
          <p
            className={cn('truncate text-body3', value.description ? 'text-grey-6' : 'text-grey-4')}
          >
            {value.description || '종목 소개'}
          </p>
        </div>
        <div className="flex min-w-15 shrink-0 flex-col items-end gap-1">
          <span className="text-title2-5 text-grey-8">{INITIAL_PRICE_LABEL}</span>
          <span className="text-body2-5 text-grey-6">0.0%</span>
        </div>
      </div>
      <TextField
        label="종목 이름"
        placeholder="종목 이름을 입력해 주세요."
        value={value.name}
        maxLength={STOCK_NAME_MAX_LENGTH}
        blockEmoji
        error={errors.name}
        onChange={(event) => onChange({ ...value, name: normalizeStockName(event.target.value) })}
      />
      <TextArea
        label="종목 소개"
        placeholder="종목 소개를 입력해 주세요."
        value={value.description}
        maxLength={STOCK_DESCRIPTION_MAX_LENGTH}
        error={errors.description}
        onChange={(event) => onChange({ ...value, description: event.target.value })}
      />
    </div>
  );
}

export default StockListingFields;
