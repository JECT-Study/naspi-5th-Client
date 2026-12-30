import type { ReactNode } from 'react';

// 보유 주식이 없을 때 안내 상자 (종목 - 내 주식 1-1, 리그 - 내 자산 1-1)
function NoHoldingNotice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-md border border-grey-2 bg-grey-0 px-2 py-3 text-center text-title4-5 text-grey-8">
      {children}
    </p>
  );
}

export default NoHoldingNotice;
