/**
 * 外链图片不发送 Referer。
 * 旧文章里大量图片放在 CSDN、新浪、掘金等图床上，它们会按 Referer 防盗链（带 github.io 的 Referer 返回 403）。
 * 只作用于 <img>，不影响普通链接的来源统计。
 */
import { walk, type UnistNode } from './walk';

export default function rehypeExternalImages() {
  return (tree: UnistNode) => {
    walk(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'img') return;
      const props = (node.properties ??= {}) as Record<string, unknown>;
      if (typeof props.src === 'string' && /^(https?:)?\/\//i.test(props.src)) {
        props.referrerPolicy = 'no-referrer';
      }
    });
  };
}
