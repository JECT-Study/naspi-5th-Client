import { useState, type ChangeEvent } from 'react';
import { notify } from '@/libs/notify';

interface ImageRules {
  maxCount: number;
  types: string[];
  maxMb: number;
}

/**
 * 글쓰기 화면의 사진 첨부 (공시 쓰기, 뉴스 제보)
 * 개수 초과·형식 오류는 고른 사진을 하나도 올리지 않고, 용량 초과는 그 사진만 뺀다 (설계서 규칙)
 */
export const useImageAttachments = ({ maxCount, types, maxMb }: ImageRules) => {
  const [images, setImages] = useState<File[]>([]);

  const add = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    // 같은 파일을 다시 고를 수 있게 비운다
    event.target.value = '';
    if (files.length === 0) return;

    if (images.length + files.length > maxCount) {
      notify.error(`최대 ${maxCount}장의 사진까지 업로드할 수 있어요.`);
      return;
    }
    if (!files.every((file) => types.includes(file.type))) {
      notify.error('이미지를 업로드하지 못했어요.');
      return;
    }
    const allowedFiles = files.filter((file) => file.size <= maxMb * 1024 * 1024);
    if (allowedFiles.length < files.length) {
      notify.error(`${maxMb}MB 이하의 사진만 업로드할 수 있어요.`);
    }
    if (allowedFiles.length > 0) setImages((prev) => [...prev, ...allowedFiles]);
  };

  const remove = (index: number) => setImages((prev) => prev.filter((_, i) => i !== index));

  return { images, add, remove };
};
