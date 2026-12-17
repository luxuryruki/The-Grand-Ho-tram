import "server-only";

/**
 * 가이드 글의 조회수·추천수에 매주 조금씩 더해 보여 주는 값.
 * 실제 기록(DB의 viewCount, likeCount)은 바꾸지 않고 화면에 보일 때만 더합니다.
 * 글 id와 몇 번째 주인지로 정하므로 새로고침해도 같고, 예약 작업 없이 공개 후 7일마다 오릅니다.
 */
const WEEKLY_VIEWS = { min: 1, max: 5 };
const WEEKLY_LIKES = { min: 0, max: 2 };

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** 같은 문자열이면 항상 같은 값을 주는 해시(FNV-1a + 섞기) */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

const pick = (seed: string, { min, max }: { min: number; max: number }) => min + (hash(seed) % (max - min + 1));

type BoostSource = { id: string; publishedAt: Date | null };

export function guideBoost({ id, publishedAt }: BoostSource, now = new Date()) {
  const weeks = publishedAt ? Math.max(0, Math.floor((now.getTime() - publishedAt.getTime()) / WEEK_MS)) : 0;
  let views = 0;
  let likes = 0;
  for (let week = 1; week <= weeks; week++) {
    const weekViews = pick(`${id}:${week}:views`, WEEKLY_VIEWS);
    views += weekViews;
    // 추천이 조회보다 많이 늘지 않게 합니다.
    likes += Math.min(pick(`${id}:${week}:likes`, WEEKLY_LIKES), weekViews);
  }
  return { views, likes };
}

/** 방문자에게 보여 줄 조회수·추천수로 바꾼 글 */
export function withBoost<T extends BoostSource & { viewCount: number; likeCount: number }>(post: T): T {
  const { views, likes } = guideBoost(post);
  return { ...post, viewCount: post.viewCount + views, likeCount: post.likeCount + likes };
}
