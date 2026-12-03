/**
 * 把正文里指向 .md / .mdx 文件的链接改写成新站地址。
 * 源文件保持 `[xx](../foo/bar.md)` 这种写法，在 GitHub 上也能点；构建时换成 /begun-blog/foo/bar/。
 * 以 / 开头的绝对路径按旧 VuePress 的习惯，视为相对于「古法编程」根目录。
 */
import path from 'node:path';
import { pathToId } from '../ids';
import { walk, filePathOf, type UnistNode } from './walk';

interface Root {
  /** 内容集合的目录（绝对路径） */
  dir: string;
  /** 该集合在站点上的 URL 前缀，比如 '' 或 'ai/' */
  prefix: string;
}

export interface Options {
  base: string;
  roots: Root[];
  /** 以 / 开头的链接相对于哪个目录解析 */
  absoluteRoot: string;
}

export default function remarkMdLinks(options: Options) {
  const base = options.base.endsWith('/') ? options.base : options.base + '/';
  return (tree: UnistNode, file: { path?: string; history?: string[] }) => {
    const from = filePathOf(file);
    if (!from) return;
    walk(tree, (node) => {
      if (node.type !== 'link' && node.type !== 'definition') return;
      const url = node.url as string | undefined;
      if (!url) return;
      const m = url.match(/^([^?#]+\.mdx?)([?#].*)?$/i);
      if (!m || /^[a-z][a-z0-9+.-]*:/i.test(m[1]) || m[1].startsWith('//')) return;
      let rel: string;
      try {
        rel = decodeURI(m[1]);
      } catch {
        rel = m[1];
      }
      const target = rel.startsWith('/')
        ? path.join(options.absoluteRoot, rel)
        : path.resolve(path.dirname(from), rel);
      for (const root of options.roots) {
        const relToRoot = path.relative(root.dir, target);
        if (relToRoot.startsWith('..') || path.isAbsolute(relToRoot)) continue;
        const id = pathToId(relToRoot.split(path.sep).join('/'));
        const pagePath = root.prefix + id;
        node.url = encodeURI(base + (pagePath ? pagePath.replace(/\/$/, '') + '/' : '')) + (m[2] ?? '');
        return;
      }
    });
  };
}
