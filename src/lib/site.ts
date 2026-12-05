import type { CollectionEntry } from 'astro:content';

export const SITE = {
  title: '咖飞',
  tagline: 'AI 学习笔记',
  description: '从模型原理到 RAG、Agent 与工程落地的 AI 学习路线，以及 2019–2024 年的「古法编程」旧笔记。',
  author: '咖飞',
  repo: 'https://github.com/began-zhao/begun-blog',
};

/** Algolia DocSearch（search-only key，可以公开） */
export const DOCSEARCH = {
  appId: 'JUMI1R306J',
  apiKey: '74333c15f686403d2037832db7f836bd',
  indexName: 'begun',
};

/** Waline 评论服务 */
export const WALINE_SERVER = 'https://begun-blog-waline.vercel.app/';

/** 拼上 base（/begun-blog/），并保证以 / 结尾（trailingSlash: always） */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!clean) return base + '/';
  if (/\.[a-z0-9]+$/i.test(clean)) return `${base}/${clean}`; // 文件（rss.xml 等）
  return `${base}/${clean}/`;
}

export const AI_STAGE_META = {
  basics: { label: '基础', en: 'Foundations', desc: '机器学习、深度学习与神经网络的基本概念，读懂后面内容的底子' },
  llm: { label: 'LLM', en: 'Language Models', desc: '大语言模型怎么工作、怎么用好：Token、上下文、采样与 Prompt' },
  rag: { label: 'RAG', en: 'Retrieval', desc: '检索增强生成：向量检索、切块与重排，让模型用上你的数据' },
  agent: { label: 'Agent', en: 'Agents', desc: '工具调用、规划与记忆，从单个函数调用走到多步自主任务' },
  engineering: { label: '工程化', en: 'Engineering', desc: '评测、部署、成本与可观测性，把 Demo 变成能上线的系统' },
} as const;

/** 首页「专题」：按标签聚合的文章合集 */
export const AI_TOPICS = [
  { tag: 'Prompt', label: 'Prompt 工程', desc: '把需求写成模型听得懂的话' },
  { tag: 'RAG', label: '检索增强', desc: '向量库、切块、召回与重排' },
  { tag: 'Agent', label: 'Agent 设计', desc: '工具、规划、记忆与多智能体' },
  { tag: '原理', label: '模型原理', desc: 'Transformer、注意力与训练' },
] as const;

/** 「古法编程」下的一级栏目，顺序即目录里章节的顺序 */
export const LEGACY_SECTIONS = [
  { id: 'code', label: '代码笔记', desc: 'Java、计算机基础、大数据与工具' },
  { id: 'design', label: '产品设计', desc: '交互、导航与图标设计' },
  { id: 'linux', label: '后端运维', desc: 'Linux 命令、Bash 与 Ubuntu' },
  { id: 'interview', label: '直击面试', desc: '常见面试考点' },
  { id: 'note', label: '随笔', desc: '调试记录与生活杂记' },
  { id: 'about', label: '关于', desc: '作者与开源项目精选' },
] as const;

/** 旧文章有 8 篇没写 title：依次退回到正文第一个 # 标题、文件名 */
export function legacyTitle(entry: CollectionEntry<'legacy'>): string {
  if (entry.data.title) return entry.data.title;
  const h1 = entry.body?.match(/^#\s+(.+?)\s*#*\s*$/m);
  if (h1) return h1[1];
  return entry.id.split('/').pop() || entry.id;
}

export function formatDate(d?: Date): string {
  if (!d) return '';
  return d.toISOString().slice(0, 10);
}

/** 估算阅读时长：中文按每分钟 400 字，英文按每分钟 200 词 */
export function readingMinutes(body = ''): number {
  const text = body.replace(/```[\s\S]*?```/g, ' ').replace(/<[^>]+>/g, ' ');
  const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
  const words = (text.match(/[A-Za-z0-9_]+/g) || []).length;
  return Math.max(1, Math.round(cjk / 400 + words / 200));
}
