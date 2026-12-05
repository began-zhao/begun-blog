// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { fileURLToPath } from 'node:url';
import legacyRedirects from './integrations/legacy-redirects.mjs';
import remarkMdLinks from './src/lib/markdown/remark-md-links.ts';
import remarkAlerts from './src/lib/markdown/remark-alerts.ts';
import rehypeLegacyHeadings from './src/lib/markdown/rehype-legacy-headings.ts';
import rehypeExternalImages from './src/lib/markdown/rehype-external-images.ts';
import rehypeVuepressSlugs from './src/lib/markdown/rehype-vuepress-slugs.ts';
import { inkLight, inkDark } from './src/lib/markdown/shiki-themes.ts';
import rehypeHeadingAnchors from './src/lib/markdown/rehype-heading-anchors.ts';

const BASE = '/begun-blog/';
const LEGACY_DIR = fileURLToPath(new URL('./src/content/legacy', import.meta.url));
const AI_DIR = fileURLToPath(new URL('./src/content/ai', import.meta.url));

export default defineConfig({
  site: 'https://began-zhao.github.io',
  base: BASE,
  trailingSlash: 'always',
  // 开发工具栏会挡住截图检查，用不上，关掉
  devToolbar: { enabled: false },
  // 鼠标移到站内链接上就预取页面，点开更快
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [
    mdx(),
    sitemap({ filter: (page) => !/\/404\/?$/.test(page) }),
    legacyRedirects({ contentDir: LEGACY_DIR }),
  ],
  markdown: {
    // Astro 7 默认用 Sätteri 处理 Markdown；我们的插件是 remark/rehype 插件，所以换成 unified。
    // MDX 会继承这个处理器。smartypants 关掉，避免改动原文里的引号和 --。
    processor: unified({
      smartypants: false,
      remarkPlugins: [
        remarkAlerts,
        [
          remarkMdLinks,
          {
            base: BASE,
            absoluteRoot: LEGACY_DIR,
            roots: [
              { dir: LEGACY_DIR, prefix: '' },
              { dir: AI_DIR, prefix: 'ai/' },
            ],
          },
        ],
      ],
      rehypePlugins: [[rehypeLegacyHeadings, { dir: LEGACY_DIR }], rehypeVuepressSlugs, rehypeHeadingAnchors, rehypeExternalImages],
    }),
    shikiConfig: {
      themes: { light: inkLight, dark: inkDark },
    },
  },
});
