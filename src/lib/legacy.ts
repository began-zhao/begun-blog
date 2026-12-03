import { getCollection } from 'astro:content';
import { LEGACY_SECTIONS } from './site';

/** 「古法编程」各栏目及文章数（书架用） */
export async function getLegacyBooks() {
  const entries = await getCollection('legacy');
  const books = LEGACY_SECTIONS.map((s) => ({
    ...s,
    count: entries.filter((e) => e.id === s.id || e.id.startsWith(s.id + '/')).length,
  }));
  return { books, total: entries.length, entries };
}
