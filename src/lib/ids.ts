/**
 * Entry ids double as URL paths, so they keep the original file path
 * (case, CJK characters and all) instead of Astro's default slugified id.
 * `foo/README.md` / `foo/readme.md` / `foo/index.md` become the directory index `foo`.
 */
export function pathToId(entry: string): string {
  const withoutExt = sanitizePath(entry.replace(/\.(md|mdx)$/i, ''));
  // 只有整段文件名是 readme / index 才算目录首页（mysql-index.md 不算）
  const dirIndex = withoutExt.match(/^(?:(.*)\/)?(?:readme|index)$/i);
  if (dirIndex) return dirIndex[1] ?? '';
  return withoutExt;
}

/**
 * 和 VuePress 2 生成页面地址时的规则一致：文件名 / 目录名里的特殊字符换成 _。
 * 例：theorem&algorithm&protocol/cap&base-theorem → theorem_algorithm_protocol/cap_base-theorem
 * 这样旧站的地址、搜索索引和 Waline 评论路径都能对上。中文和《》等保持不变。
 */
export function sanitizePath(path: string): string {
  // eslint-disable-next-line no-control-regex
  return path.replace(/[\u0000-\u001F"#$&*+,:;<=>?[\]^`{|}\u007F]/g, '_');
}
