import { getCollection, type CollectionEntry } from 'astro:content';
import { AI_STAGES } from '../content.config';

export type AiPost = CollectionEntry<'ai'>;

/** 开发时显示草稿，正式构建不发布草稿 */
export async function getAiPosts(): Promise<AiPost[]> {
  const posts = await getCollection('ai', (e) => import.meta.env.DEV || !e.data.draft);
  return posts.sort(byRoute);
}

/** 学习路线顺序：先按阶段，再按 order，再按日期 */
export function byRoute(a: AiPost, b: AiPost): number {
  return (
    AI_STAGES.indexOf(a.data.stage) - AI_STAGES.indexOf(b.data.stage) ||
    a.data.order - b.data.order ||
    a.data.date.valueOf() - b.data.date.valueOf()
  );
}

export function byNewest(a: AiPost, b: AiPost): number {
  return (b.data.updated ?? b.data.date).valueOf() - (a.data.updated ?? a.data.date).valueOf();
}

export function allTags(posts: AiPost[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of posts) for (const t of p.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/** 学习路线数据，给前端算进度用（见 lib/progress.ts 的 applyRouteState） */
export function routeData(posts: AiPost[], url: (p: string) => string) {
  return posts.map((p) => ({ id: p.id, href: url(`ai/${p.id}`), title: p.data.title, stage: p.data.stage }));
}
