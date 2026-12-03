import type { CollectionEntry } from 'astro:content';

export const SITE = {
  title: '咖飞',
  description: 'AI 知识分享，以及一些「古法编程」的旧笔记',
  author: '咖飞',
  repo: 'https://github.com/began-zhao/begun-blog',
};

/** 拼上 base（/begun-blog/），并保证以 / 结尾（trailingSlash: always） */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!clean) return base + '/';
  if (/\.[a-z0-9]+$/i.test(clean)) return `${base}/${clean}`; // 文件（rss.xml 等）
  return `${base}/${clean}/`;
}

export const AI_STAGE_META = {
  basics: { label: '基础', desc: '机器学习与深度学习的基本概念' },
  llm: { label: 'LLM', desc: '大语言模型的原理与使用' },
  rag: { label: 'RAG', desc: '检索增强生成：让模型用上你的数据' },
  agent: { label: 'Agent', desc: '工具调用、规划与多智能体' },
  engineering: { label: '工程化', desc: '评测、部署、成本与可观测性' },
} as const;

/** 「古法编程」下的一级栏目，顺序即书架顺序 */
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
