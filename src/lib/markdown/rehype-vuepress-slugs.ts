/**
 * 标题 id 沿用 VuePress 2 的 slugify 规则，旧站的锚点链接（搜索索引、外链、搜索引擎收录）继续有效。
 * 例：「3. 哨兵模式（Redis Sentinel）」→ `_3-哨兵模式-redis-sentinel`
 * 重名时和 markdown-it-anchor 一样依次加 -1、-2。
 * Astro 收集目录（headings）时会沿用已有的 id。
 */
import { walk, type UnistNode } from './walk';

const rControl = /[\u0000-\u001f]/g;
const rSpecial = /[\s~`!@#$%^&*()\-_+=[\]{}|\;:"'“”‘’<>,.?/]+/g;
const rCombining = /[̀-ͯ]/g;

export function vuepressSlugify(str: string): string {
  return str
    .normalize('NFKD')
    .replace(rCombining, '')
    .replace(rControl, '')
    .replace(rSpecial, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase();
}

function textOf(node: UnistNode): string {
  if (node.type === 'text') return String(node.value ?? '');
  return (node.children ?? []).map(textOf).join('');
}

export default function rehypeVuepressSlugs() {
  return (tree: UnistNode) => {
    const seen = new Map<string, number>();
    walk(tree, (node) => {
      if (node.type !== 'element' || !/^h[1-6]$/.test(node.tagName as string)) return;
      const props = (node.properties ??= {}) as Record<string, unknown>;
      let slug = vuepressSlugify(textOf(node)) || 'section';
      if (seen.has(slug)) {
        let i = seen.get(slug)!;
        while (seen.has(`${slug}-${i}`)) i++;
        seen.set(slug, i + 1);
        slug = `${slug}-${i}`;
      }
      seen.set(slug, seen.get(slug) ?? 1);
      props.id = slug;
      return false;
    });
  };
}
