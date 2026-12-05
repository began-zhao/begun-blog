// RSS：只收 AI 文章（古法编程不再更新）
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, AI_STAGE_META } from '../lib/site';
import { getAiPosts, byNewest } from '../lib/ai';

export async function GET(context: APIContext) {
  const posts = (await getAiPosts()).filter((p) => !p.data.draft).sort(byNewest);
  return rss({
    title: `${SITE.title} · AI 学习笔记`,
    description: SITE.description,
    site: new URL(import.meta.env.BASE_URL, context.site),
    trailingSlash: true,
    customData: '<language>zh-CN</language>',
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.updated ?? p.data.date,
      link: `ai/${p.id}/`,
      categories: [AI_STAGE_META[p.data.stage].label, ...p.data.tags],
    })),
  });
}
