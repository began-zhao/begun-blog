// 给正文的 h2–h4 加一个「复制本节链接」按钮（样式见 global.css 的 .heading-anchor，
// 点击行为见 lib/enhance.ts）。放在 rehype-vuepress-slugs 之后，id 已经生成。
import { walk, type UnistNode } from './walk';
import { ICONS } from '../icons';

const TAGS = new Set(['h2', 'h3', 'h4']);

export default function rehypeHeadingAnchors() {
  return (tree: UnistNode) => {
    walk(tree, (node) => {
      if (node.type !== 'element' || !TAGS.has(node.tagName as string)) return;
      const id = (node.properties as Record<string, unknown> | undefined)?.id;
      if (typeof id !== 'string' || !id) return;
      (node.children ??= []).push({
        type: 'element',
        tagName: 'a',
        properties: { className: ['heading-anchor'], href: `#${id}`, ariaLabel: '复制本节链接', title: '复制本节链接' },
        children: [
          {
            type: 'element',
            tagName: 'svg',
            properties: { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', ariaHidden: 'true' },
            children: [{ type: 'element', tagName: 'path', properties: { d: ICONS.link }, children: [] }],
          },
        ],
      });
    });
  };
}
