import { getCollection } from 'astro:content';
import { LEGACY_SECTIONS, legacyTitle } from './site';
import { DIR_TITLES } from './legacy-nav';

/**
 * 「古法编程」目录：各栏目、栏目下的二级目录及文章数。
 * 栏目下没有子目录时（比如「直击面试」），列出栏目里的文章。
 */
export async function getLegacyBooks() {
  const entries = await getCollection('legacy');
  const byId = new Map(entries.map((e) => [e.id, e]));
  const titleOf = (dir: string) => DIR_TITLES[dir] ?? (byId.has(dir) ? legacyTitle(byId.get(dir)!) : dir.split('/').pop()!);
  const inside = (dir: string) => entries.filter((e) => e.id === dir || e.id.startsWith(dir + '/'));

  const books = LEGACY_SECTIONS.map((s) => {
    const list = inside(s.id);
    const subdirs = [...new Set(list.filter((e) => e.id.split('/').length > 2).map((e) => e.id.split('/').slice(0, 2).join('/')))].sort();
    const children = subdirs.length
      ? subdirs.map((d) => ({ id: d, label: titleOf(d), count: inside(d).length })).sort((a, b) => b.count - a.count)
      : list.filter((e) => e.id !== s.id).map((e) => ({ id: e.id, label: legacyTitle(e), count: 0 }));
    return { ...s, count: list.length, children };
  });
  return { books, total: entries.length, entries };
}
