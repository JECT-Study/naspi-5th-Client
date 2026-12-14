import type { Format } from '@number-flow/react';

/** +7,336,400 / -166,600 (0이면 부호 없음) */
export const SIGNED_FORMAT: Format = { signDisplay: 'exceptZero' };
/** 소수 첫째 자리까지 (30.0) */
export const RATE_FORMAT: Format = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
