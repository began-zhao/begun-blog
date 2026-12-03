// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';
import legacyRedirects from './integrations/legacy-redirects.mjs';

export default defineConfig({
  site: 'https://began-zhao.github.io',
  base: '/begun-blog/',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap(),
    legacyRedirects({ contentDir: fileURLToPath(new URL('./src/content/legacy', import.meta.url)) }),
  ],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
