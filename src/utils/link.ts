// 글 속의 주소 찾기
// 주소에 쓰는 글자(공백이 아닌 ASCII)까지만 주소로 본다. "https://youtu.be/abc보세요"처럼 한글이 붙어도 주소만 잘라낸다
const URL_REGEX = /https?:\/\/[\x21-\x7e]+/g;
// 문장 끝의 마침표·괄호 등은 주소에서 뺀다
const TRAILING_PUNCTUATION_REGEX = /[.,!?:;'")\]}>]+$/;

// URL.canParse는 iOS 16 이하에 없다
const parseUrl = (value: string): URL | undefined => {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
};

export interface TextSegment {
  text: string;
  isLink: boolean;
}

/** 글을 일반 글자와 주소로 나눈다. 이어 붙이면 원래 글과 같다 */
export const splitLinks = (text: string): TextSegment[] => {
  const segments: TextSegment[] = [];
  let end = 0;
  for (const match of text.matchAll(URL_REGEX)) {
    const url = match[0].replace(TRAILING_PUNCTUATION_REGEX, '');
    if (!parseUrl(url)) continue;
    if (match.index > end) segments.push({ text: text.slice(end, match.index), isLink: false });
    segments.push({ text: url, isLink: true });
    end = match.index + url.length;
  }
  if (end < text.length) segments.push({ text: text.slice(end), isLink: false });
  return segments;
};

export interface YoutubeVideo {
  videoId: string;
  /** 재생을 시작할 위치(초). 공유할 때 시작 시간을 정한 주소에만 있다 */
  startSeconds: number;
  /** 세로 영상인지. youtu.be·watch 주소로 공유한 쇼츠는 주소만으로 알 수 없어 false */
  isShorts: boolean;
}

const VIDEO_ID_REGEX = /^[\w-]{11}$/;
const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'];

// t=90, t=90s, t=1h2m3s
const parseStartSeconds = (value: string | null): number => {
  const match = value?.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (!match) return 0;
  const [, hours = 0, minutes = 0, seconds = 0] = match;
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
};

const parseYoutubeUrl = (value: string): YoutubeVideo | undefined => {
  const url = parseUrl(value);
  if (!url) return undefined;
  const { hostname, pathname, searchParams } = url;
  const [first, second] = pathname.split('/').filter(Boolean);
  let videoId: string | null | undefined;
  if (hostname === 'youtu.be') videoId = first;
  else if (!YOUTUBE_HOSTS.includes(hostname)) return undefined;
  else if (first === 'watch') videoId = searchParams.get('v');
  else if (['shorts', 'live', 'embed'].includes(first)) videoId = second;
  if (!videoId || !VIDEO_ID_REGEX.test(videoId)) return undefined;
  return {
    videoId,
    startSeconds: parseStartSeconds(searchParams.get('t') ?? searchParams.get('start')),
    isShorts: hostname !== 'youtu.be' && first === 'shorts',
  };
};

/** 글에 처음 나오는 유튜브 영상. 없으면 undefined */
export const findYoutubeVideo = (text: string): YoutubeVideo | undefined => {
  for (const { text: url, isLink } of splitLinks(text)) {
    const video = isLink ? parseYoutubeUrl(url) : undefined;
    if (video) return video;
  }
  return undefined;
};
