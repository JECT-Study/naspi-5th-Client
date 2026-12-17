import type { YoutubeVideo } from '@/utils/link';
import { cn } from '@/utils/cn';

// 유튜브가 주는 플레이어를 그대로 띄운다
function YoutubePlayer({ video }: { video: YoutubeVideo }) {
  // playsinline: 아이폰에서 재생해도 전체 화면으로 바뀌지 않게 한다
  const params = new URLSearchParams({ playsinline: '1' });
  if (video.startSeconds > 0) params.set('start', String(video.startSeconds));

  return (
    <iframe
      src={`https://www.youtube.com/embed/${video.videoId}?${params}`}
      title="유튜브 영상"
      className={cn(
        'rounded-md bg-grey-1',
        // 쇼츠는 폭을 다 채우면 화면 높이를 거의 다 차지해 240px로 줄인다
        video.isShorts ? 'aspect-9/16 w-60' : 'aspect-video w-full',
      )}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      // 앱 주소를 알려주지 않으면 유튜브가 재생을 막는다 (오류 153)
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
}

export default YoutubePlayer;
