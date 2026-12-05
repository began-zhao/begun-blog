// 旧 VuePress 站点的文章地址是 /xxx/yyy.html，新站是 /xxx/yyy/。
// 构建结束后为每篇旧文章写一个 yyy.html 跳转页，外链和搜索引擎收录不会断。
import { readdir, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

async function walk(dir) {
  const out = [];
  for (const d of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, d.name);
    if (d.isDirectory()) out.push(...(await walk(p)));
    else if (d.name.endsWith('.md')) out.push(p);
  }
  return out;
}

// 和 src/lib/ids.ts 的 sanitizePath 保持一致（VuePress 会把 & 等字符换成 _）
// eslint-disable-next-line no-control-regex
const sanitize = (p) => p.replace(/[\u0000-\u001F"#$&*+,:;<=>?[\]^`{|}\u007F]/g, '_');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export default function legacyRedirects({ contentDir }) {
  let base = '/';
  return {
    name: 'legacy-redirects',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = config.base.endsWith('/') ? config.base : config.base + '/';
      },
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const files = await walk(contentDir);
        let count = 0;
        for (const file of files) {
          const rel = sanitize(relative(contentDir, file).split(sep).join('/').replace(/\.md$/, ''));
          // 目录首页（README.md）新旧地址一样，都是 /dir/，不需要跳转
          if (/(^|\/)(readme|index)$/i.test(rel)) continue;
          const href = encodeURI(base + rel + '/');
          const stub = join(outDir, rel + '.html');
          await mkdir(dirname(stub), { recursive: true });
          await writeFile(
            stub,
            `<!doctype html><meta charset="utf-8"><title>页面已迁移</title>` +
              `<link rel="canonical" href="${esc(href)}"><meta name="robots" content="noindex">` +
              // 先用脚本跳转并带上 #锚点（meta refresh 会丢掉锚点），meta refresh 作为禁用 JS 时的后备
              `<script>location.replace(${JSON.stringify(href)} + location.hash)</script>` +
              `<meta http-equiv="refresh" content="0; url=${esc(href)}">` +
              `<p>页面已迁移到 <a href="${esc(href)}">${esc(href)}</a></p>`,
          );
          count++;
        }
        logger.info(`wrote ${count} legacy .html redirects`);
      },
    },
  };
}
