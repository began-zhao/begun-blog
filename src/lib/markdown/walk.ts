/** 极简的 unist 树遍历，避免为几个插件引入额外依赖。返回 false 时不再深入该节点。 */
export interface UnistNode {
  type: string;
  children?: UnistNode[];
  [key: string]: unknown;
}

export function walk(
  node: UnistNode,
  visit: (node: UnistNode, parent: UnistNode | null, index: number) => void | false,
  parent: UnistNode | null = null,
  index = 0,
): void {
  if (visit(node, parent, index) === false) return;
  const children = node.children;
  if (!children) return;
  for (let i = 0; i < children.length; i++) walk(children[i], visit, node, i);
}

export function filePathOf(file: { path?: string; history?: string[] }): string | undefined {
  return file.path || file.history?.[0];
}
