/**
 * GitHub 风格的提示块：
 *
 *   > [!TIP]
 *   > **可选标题**
 *   >
 *   > 正文
 *
 * 渲染成 <aside class="callout callout-tip">，标题是紧跟标记的那段加粗文字；没写就用类型的中文名。
 * 旧文章里 theme-hope 的 ::: tip 容器已经在迁移时转成了这种写法。
 */
import { walk, type UnistNode } from './walk';

const LABELS: Record<string, string> = {
  NOTE: '说明',
  TIP: '提示',
  IMPORTANT: '重要',
  WARNING: '注意',
  CAUTION: '警告',
};

const MARKER = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\r?\n|$)/i;

export default function remarkAlerts() {
  return (tree: UnistNode) => {
    walk(tree, (node) => {
      if (node.type !== 'blockquote' || !node.children?.length) return;
      const first = node.children[0];
      if (first.type !== 'paragraph' || !first.children?.length) return;
      const lead = first.children[0];
      if (lead.type !== 'text') return;
      const m = (lead.value as string).match(MARKER);
      if (!m) return;
      const kind = m[1].toUpperCase();

      lead.value = (lead.value as string).slice(m[0].length);
      if (lead.value === '') first.children.shift();

      // 标记后面紧跟的那段如果只有一个加粗节点，就把它当标题
      let title: UnistNode[] | null = null;
      const rest = first.children;
      const meaningful = rest.filter((c) => !(c.type === 'text' && !(c.value as string).trim()) && c.type !== 'break');
      if (meaningful.length === 1 && meaningful[0].type === 'strong') {
        title = meaningful[0].children ?? [];
        node.children.shift();
      } else if (rest.length && rest[0].type === 'strong') {
        // 标题和正文在同一段里（中间是软换行）
        const strong = rest[0];
        const after = rest[1];
        if (after && after.type === 'text' && /^\s*\n/.test(after.value as string)) {
          title = strong.children ?? [];
          rest.shift();
          after.value = (after.value as string).replace(/^\s*\n/, '');
        }
      }
      if (first.children?.length === 0 && node.children[0] === first) node.children.shift();

      const titleNode: UnistNode = {
        type: 'paragraph',
        data: { hProperties: { className: ['callout-title'] } },
        children: title ?? [{ type: 'text', value: LABELS[kind] }],
      };
      node.children.unshift(titleNode);
      node.data = {
        ...(node.data as object),
        hName: 'aside',
        hProperties: { className: ['callout', `callout-${kind.toLowerCase()}`], role: 'note' },
      };
      return false;
    });
  };
}
