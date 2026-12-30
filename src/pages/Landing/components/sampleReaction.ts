import { createContext, useContext } from 'react';

export type SampleReaction = 'BULLISH' | 'BEARISH' | null;

interface SampleReactionValue {
  reaction: SampleReaction;
  setReaction: (reaction: SampleReaction) => void;
}

// 히어로 카드와 01 공시 카드는 같은 공시라 호재·악재를 같이 쓴다 (사용자 결정 12/30)
export const SampleReactionContext = createContext<SampleReactionValue | null>(null);

export const useSampleReaction = () => {
  const value = useContext(SampleReactionContext);
  if (!value) throw new Error('SampleReactionContext 안에서만 쓸 수 있어요.');
  return value;
};
