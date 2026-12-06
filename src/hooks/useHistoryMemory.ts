import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { useLocation, useNavigationType } from 'react-router';

// 기록 한 칸마다 화면 상태를 기억한다. 뒤로 가기로 돌아오면 그 칸의 key가 같아서 되살릴 수 있다
const memory = new Map<string, unknown>();

const useEntryKey = (name: string) => {
  const { key } = useLocation();
  const [entryKey] = useState(`${key}:${name}`);
  return entryKey;
};

/** 뒤로 가기로 돌아오면 마지막 값으로 되살아나는 useState */
export const useRememberedState = <T>(name: string, initial: T) => {
  const entryKey = useEntryKey(name);
  const [value, setValue] = useState<T>(() =>
    memory.has(entryKey) ? (memory.get(entryKey) as T) : initial,
  );
  const update = (next: T) => {
    memory.set(entryKey, next);
    setValue(next);
  };
  return [value, update] as const;
};

// 스크롤을 레이아웃이 맡는 화면도 있어서, 화면 요소에서 위로 올라가며 스크롤 영역을 찾는다
const findScroller = (element: HTMLElement | null) => {
  for (let node = element; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === 'auto' || overflowY === 'scroll') return node;
  }
  return null;
};

/**
 * 뒤로 가기로 돌아오면 스크롤 위치를 되살린다
 * elementRef: 스크롤 영역이나 그 안의 화면 요소, isReady: 내용이 그려져 높이가 맞춰졌는지
 */
export const useScrollMemory = (elementRef: RefObject<HTMLElement | null>, isReady: boolean) => {
  const entryKey = useEntryKey('scroll');
  const navigationType = useNavigationType();
  const [isBack] = useState(navigationType === 'POP');
  const isRestoredRef = useRef(false);

  useLayoutEffect(() => {
    const scroller = findScroller(elementRef.current);
    if (!scroller) return;
    return () => {
      memory.set(entryKey, scroller.scrollTop);
    };
  }, [elementRef, entryKey]);

  useLayoutEffect(() => {
    if (!isBack || !isReady || isRestoredRef.current) return;
    isRestoredRef.current = true;
    const scroller = findScroller(elementRef.current);
    const saved = memory.get(entryKey);
    if (scroller && typeof saved === 'number') scroller.scrollTop = saved;
  }, [isBack, isReady, elementRef, entryKey]);
};
