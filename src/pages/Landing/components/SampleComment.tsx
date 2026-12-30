import { useLayoutEffect, useRef, useState } from 'react';
import CommentRow from '@/components/comment/CommentRow';
import { ChatIcon } from '@/components/ui/icons';
import { riseIn } from './sampleMotion';

interface SampleCommentButtonProps {
  label: string;
  commentId: string;
  isOpen: boolean;
  onToggle: () => void;
}

// 예시 카드의 댓글 수. 누르면 카드 아래 댓글을 열고 닫는다
export function SampleCommentButton({
  label,
  commentId,
  isOpen,
  onToggle,
}: SampleCommentButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={isOpen}
      aria-controls={commentId}
      className="flex items-center gap-1 py-0.5 pr-1 text-grey-4"
      onClick={onToggle}
    >
      <ChatIcon />
      <span className="text-body2">1</span>
    </button>
  );
}

interface SampleCommentRowProps {
  id: string;
  isOpen: boolean;
  authorName: string;
  content: string;
}

// 열 때마다 새로 그려, 연 순간을 "방금 전"으로 보여준다
function OpenedComment({ authorName, content }: { authorName: string; content: string }) {
  const [createdAt] = useState(() => new Date().toISOString());
  return <CommentRow authorName={authorName} createdAt={createdAt} content={content} />;
}

// 예시 카드 아래 댓글 한 줄 (앱 댓글과 같은 CommentRow, 문구는 기획 프로토타입)
export function SampleCommentRow({ id, isOpen, authorName, content }: SampleCommentRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const tween = riseIn(rowRef.current);
    return () => {
      tween?.revert();
    };
  }, [isOpen]);

  return (
    <div
      ref={rowRef}
      id={id}
      hidden={!isOpen}
      className="overflow-hidden rounded-b-xl border-t border-grey-1"
    >
      {isOpen && <OpenedComment authorName={authorName} content={content} />}
    </div>
  );
}
