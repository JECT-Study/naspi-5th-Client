import type { Comment, CommentResponse } from '@/apis/domains/comment/comment.types';
import type { NewsFeedItem } from '@/apis/domains/feed/feed.types';
import { withKstOffset } from '@/utils/date';
import type { NewsDetail, NewsDetailResponse, NewsSentiment, Sentiment } from './news.types';

// 서버(뉴스) → 화면 모양. 일시는 KST에 시간대를 붙여 둔다 (utils/date withKstOffset)
// 다른 도메인 함수는 가져오지 않는 규칙(docs/ARCHITECTURE)이라 댓글 바꾸기는 comment.mapper와 같은 내용을 둔다

const WITHDRAWN_NAME = '탈퇴한 사용자';

const SENTIMENT_FROM_SERVER: Record<NewsSentiment, Sentiment> = {
  POSITIVE: 'BULLISH',
  NEGATIVE: 'BEARISH',
};

export const toSentiment = (sentiment: NewsSentiment): Sentiment =>
  SENTIMENT_FROM_SERVER[sentiment];

const toComment = (comment: CommentResponse): Comment => ({
  commentId: comment.commentId,
  authorName: comment.authorName ?? WITHDRAWN_NAME,
  isMine: comment.mine,
  content: comment.content,
  createdAt: withKstOffset(comment.createdAt),
});

export const toNewsDetail = (news: NewsDetailResponse): NewsDetail => ({
  newsId: news.newsId,
  stockId: news.stockId,
  stockName: news.stockName,
  isAiBriefing: news.newsType === 'DISCLOSURE',
  sentiment: toSentiment(news.sentiment),
  title: news.title,
  content: news.body,
  commentCount: news.commentCount,
  comments: news.comments.map(toComment),
  sourceDisclosure: news.disclosure && {
    disclosureId: news.disclosure.disclosureId,
    title: news.disclosure.title,
  },
  // 공시 기반 뉴스인데 원본 공시가 없으면 삭제된 것이다. 제보 뉴스는 원래 원본 공시가 없다
  isSourceDeleted: news.newsType === 'DISCLOSURE' && news.disclosure === null,
  createdAt: withKstOffset(news.publishedAt),
});

/**
 * 목록 항목으로 만든 상세 (상세 응답 전에 먼저 그리는 placeholder)
 * 댓글·관련 공시는 목록에 없어서 비워 둔다. 화면은 응답이 올 때까지 그 자리를 스켈레톤으로 둔다
 */
export const toNewsPlaceholder = (item: NewsFeedItem): NewsDetail => ({
  newsId: item.newsId,
  stockId: item.stockId,
  stockName: item.stockName,
  isAiBriefing: item.isAiBriefing,
  sentiment: item.sentiment,
  title: item.title,
  content: item.content,
  commentCount: item.commentCount,
  comments: [],
  sourceDisclosure: null,
  isSourceDeleted: false,
  createdAt: item.createdAt,
});
