import { useState } from 'react';

const read = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
};

/**
 * localStorage에 남겨 다시 들어와도 유지되는 화면 설정 (필터 선택 등)
 * 저장이 막혀 있거나 값이 깨져 있으면 기본값으로 동작한다
 */
export const useStoredState = <T>(key: string, defaultValue: T) => {
  const [value, setValue] = useState<T>(() => read(key, defaultValue));

  const update = (next: T) => {
    setValue(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // 저장이 막혀 있으면 이번 화면에서만 쓴다
    }
  };

  return [value, update] as const;
};
