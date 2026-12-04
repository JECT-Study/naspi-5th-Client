import { useRef, type ChangeEvent } from 'react';
import { CameraIcon, ImageIcon } from '@/components/ui/icons';

interface ImagePickerButtonsProps {
  /** 받을 수 있는 형식 (MIME) */
  accept: string[];
  onSelect: (event: ChangeEvent<HTMLInputElement>) => void;
}

// 글쓰기 화면 아래의 카메라·갤러리 버튼 (공시 쓰기, 뉴스 제보)
function ImagePickerButtons({ accept, onSelect }: ImagePickerButtonsProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  return (
    <footer className="flex shrink-0 items-center gap-1.5 px-4 pt-2 pb-4.75">
      <button type="button" aria-label="사진 찍기" onClick={() => cameraInputRef.current?.click()}>
        <CameraIcon className="text-grey-8" />
      </button>
      <button
        type="button"
        aria-label="사진 고르기"
        onClick={() => galleryInputRef.current?.click()}
      >
        <ImageIcon className="text-grey-8" />
      </button>
      <input
        ref={cameraInputRef}
        type="file"
        accept={accept.join(',')}
        capture="environment"
        hidden
        onChange={onSelect}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept={accept.join(',')}
        multiple
        hidden
        onChange={onSelect}
      />
    </footer>
  );
}

export default ImagePickerButtons;
