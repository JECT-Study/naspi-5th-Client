import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import { CaretDownIcon, CaretUpIcon } from './icons';

export interface SelectOption<T> {
  value: T;
  label: string;
}

interface SelectProps<T> {
  /** 접근성 이름 */
  label: string;
  options: SelectOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  className?: string;
}

// 하나를 고르는 드롭다운 (시안 DropDown 352:8456·352:8463, 목록 ContextMenu 352:8442)
// 고른 값 글자색과 목록 스크롤은 시안에 없어 정함 (FE_DECISIONS 디자인 7)
function Select<T extends string | number>({
  label,
  options,
  value,
  onChange,
  placeholder = '선택하기',
  className,
}: SelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (next: T) => {
    setIsOpen(false);
    onChange(next);
  };

  const CaretIcon = isOpen ? CaretUpIcon : CaretDownIcon;

  return (
    <div ref={rootRef} className={cn('relative w-40.5', className)}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        className="flex h-8 w-full items-center rounded-md border border-grey-4 bg-white pl-3 text-left"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-body2',
            selected ? 'text-grey-8' : 'text-grey-4',
          )}
        >
          {selected?.label ?? placeholder}
        </span>
        <span className="flex size-8 shrink-0 items-center justify-center">
          <CaretIcon className="size-4.5 text-grey-4" />
        </span>
      </button>
      {isOpen && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className="absolute top-full right-0 left-0 z-30 -mt-px flex max-h-64 flex-col divide-y divide-grey-4 overflow-y-auto rounded-md border border-grey-4 bg-white shadow-modal"
        >
          {options.map((option) => (
            <li key={option.value} role="option" aria-selected={option.value === value}>
              <button
                type="button"
                className="flex h-8 w-full items-center px-4 text-left text-body2 text-grey-6"
                onClick={() => handleSelect(option.value)}
              >
                <span className="truncate">{option.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Select;
