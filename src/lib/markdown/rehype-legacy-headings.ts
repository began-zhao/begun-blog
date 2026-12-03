/**
 * 旧文章的标题层级整理（只作用于「古法编程」目录下的文件）：
 * - 页面标题已经由布局用 frontmatter 的 title 渲染成 <h1>；
 * - 正文开头如果只有一个 <h1>（一般就是标题本身），去掉它，避免重复；
 * - 其余正文里还有 <h1> 的（把 # 当章节用的文章），所有标题整体降一级。
 */
import { walk, filePathOf, type UnistNode } from './walk';

export default function rehypeLegacyHeadings({ dir }: { dir: string }) {
  const prefix = dir.endsWith('/') ? dir : dir + '/';
  return (tree: UnistNode, file: { path?: string; history?: string[] }) => {
    const from = filePathOf(file);
    if (!from || !from.startsWith(prefix)) return;

    const headings: UnistNode[] = [];
    walk(tree, (n) => {
      if (n.type === 'element' && /^h[1-6]$/.test(n.tagName as string)) headings.push(n);
    });
    const h1s = headings.filter((h) => h.tagName === 'h1');
    if (h1s.length === 0) return;

    const firstElement = tree.children?.find((c) => c.type === 'element');
    if (h1s.length === 1 && firstElement === h1s[0]) {
      tree.children!.splice(tree.children!.indexOf(firstElement), 1);
      return;
    }
    for (const h of headings) {
      const level = Number((h.tagName as string)[1]);
      h.tagName = `h${Math.min(level + 1, 6)}`;
    }
  };
}
