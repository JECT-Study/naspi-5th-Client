import { findYoutubeVideo, splitLinks } from '@/utils/link';
import YoutubePlayer from './YoutubePlayer';

interface DisclosureContentProps {
  content: string;
  /** 본문의 유튜브 영상을 플레이어로 띄울지 (공시 상세만). 피드 카드는 링크만 보여준다 */
  hasPlayer?: boolean;
}

// 공시 본문: 주소는 새 탭으로 여는 링크로. 상세에서는 유튜브 주소가 있으면 본문 아래에 첫 번째 영상 하나
function DisclosureContent({ content, hasPlayer = false }: DisclosureContentProps) {
  const video = hasPlayer ? findYoutubeVideo(content) : undefined;
  return (
    <>
      {/* 띄어쓰기 없는 긴 영문·주소도 줄을 넘겨 화면이 가로로 밀리지 않게 한다 */}
      <p className="text-body1 wrap-break-word whitespace-pre-line text-grey-8">
        {splitLinks(content).map(({ text, isLink }, index) =>
          isLink ? (
            <a
              key={index}
              href={text}
              target="_blank"
              rel="noopener noreferrer"
              // 피드 카드에서는 카드 전체 링크 위로 올려 먼저 눌리게 한다
              className="relative z-10 text-ns-blue underline"
            >
              {text}
            </a>
          ) : (
            text
          ),
        )}
      </p>
      {video && <YoutubePlayer video={video} />}
    </>
  );
}

export default DisclosureContent;
