import type { YoutubeVideo } from '@/utils/link';

// 유튜브가 주는 플레이어를 그대로 띄운다
function YoutubePlayer({ video }: { video: YoutubeVideo }) {
  // playsinline: 아이폰에서 재생해도 전체 화면으로 바뀌지 않게 한다
  const params = new URLSearchParams({ playsinline: '1' });
  if (video.startSeconds > 0) params.set('start', String(video.startSeconds));

  return (
    <iframe
      src={`https://www.youtube.com/embed/${video.videoId}?${params}`}
      title="유튜브 영상"
      className="aspect-video w-full rounded-md bg-grey-1"
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      // 앱 주소를 알려주지 않으면 유튜브가 재생을 막는다 (오류 153)
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
}

export default YoutubePlayer;
