/**
 * Entry ids double as URL paths, so they keep the original file path
 * (case, CJK characters and all) instead of Astro's default slugified id.
 * `foo/README.md` / `foo/readme.md` / `foo/index.md` become the directory index `foo`.
 */
export function pathToId(entry: string): string {
  const withoutExt = entry.replace(/\.(md|mdx)$/i, '');
  // 只有整段文件名是 readme / index 才算目录首页（mysql-index.md 不算）
  const dirIndex = withoutExt.match(/^(?:(.*)\/)?(?:readme|index)$/i);
  if (dirIndex) return dirIndex[1] ?? '';
  return withoutExt;
}
