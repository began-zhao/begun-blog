# Algolia DocSearch 爬虫配置

新站（Astro）的 HTML 结构和旧的 VuePress 站点不一样，上线后需要在 Algolia 后台更新爬虫配置并重新爬取一次。

## 为什么要重新爬

- 现在索引里的地址都是旧站的 `xxx.html#锚点`。前端已经做了兼容（`src/lib/docsearch.ts` 的 `rewriteHitUrl` 把地址改写成新地址，跳转页也会保留锚点），所以旧索引照样能用
- 但新写的 AI 文章不在索引里，要重新爬取才搜得到
- 旧爬虫把所有结果都归到「Documentation」分组下，新配置会按「AI 学习路线 / 古法编程」分组

## 操作步骤

1. 登录 [Algolia Crawler](https://crawler.algolia.com/)，打开 `begun` 这个爬虫
2. 进入 **Editor**，把配置换成下面这份（`appId`、`apiKey` 保留后台原来的值，**不要**换成网站里的 search-only key）
3. 保存后点 **Restart crawling**
4. 爬完以后可以删掉 `src/styles/docsearch.css` 里隐藏 `.DocSearch-Hit-source` 的那条规则

```js
new Crawler({
  appId: 'JUMI1R306J',
  apiKey: '<保留后台原来的 crawler API key>',
  rateLimit: 8,
  maxDepth: 10,
  startUrls: ['https://began-zhao.github.io/begun-blog/'],
  sitemaps: ['https://began-zhao.github.io/begun-blog/sitemap-index.xml'],
  discoveryPatterns: ['https://began-zhao.github.io/begun-blog/**'],
  // 以 .html 结尾的都是旧地址的跳转页，不用索引
  exclusionPatterns: ['https://began-zhao.github.io/begun-blog/**.html'],
  ignoreCanonicalTo: false,
  actions: [
    {
      indexName: 'begun',
      pathsToMatch: ['https://began-zhao.github.io/begun-blog/**'],
      recordExtractor: ({ $, helpers }) => {
        // 只索引文章页（首页、列表页没有 article.main）
        if ($('article.main').length === 0) return [];
        return helpers.docsearch({
          recordProps: {
            // 面包屑第一项：「AI 学习路线」或「古法编程」
            lvl0: { selectors: 'article.main .crumbs a:first-of-type', defaultValue: '文章' },
            lvl1: 'article.main h1',
            lvl2: 'article.main .prose h2',
            lvl3: 'article.main .prose h3',
            lvl4: 'article.main .prose h4',
            lvl5: 'article.main .prose h5',
            content: 'article.main .prose p, article.main .prose li, article.main .prose td, article.main .prose blockquote',
          },
          indexHeadings: true,
          aggregateContent: true,
        });
      },
    },
  ],
  initialIndexSettings: {
    begun: {
      attributesForFaceting: ['type', 'lang'],
      attributesToRetrieve: ['hierarchy', 'content', 'anchor', 'url', 'url_without_anchor', 'type'],
      attributesToHighlight: ['hierarchy', 'content'],
      attributesToSnippet: ['content:10'],
      camelCaseAttributes: ['hierarchy', 'content'],
      searchableAttributes: [
        'unordered(hierarchy.lvl0)',
        'unordered(hierarchy.lvl1)',
        'unordered(hierarchy.lvl2)',
        'unordered(hierarchy.lvl3)',
        'unordered(hierarchy.lvl4)',
        'unordered(hierarchy.lvl5)',
        'content',
      ],
      distinct: true,
      attributeForDistinct: 'url',
      customRanking: ['desc(weight.pageRank)', 'desc(weight.level)', 'asc(weight.position)'],
      ranking: ['words', 'filters', 'typo', 'attribute', 'proximity', 'exact', 'custom'],
      highlightPreTag: '<span class="algolia-docsearch-suggestion--highlight">',
      highlightPostTag: '</span>',
      minWordSizefor1Typo: 3,
      minWordSizefor2Typos: 7,
      allowTyposOnNumericTokens: false,
      minProximity: 1,
      ignorePlurals: true,
      advancedSyntax: true,
      attributeCriteriaComputedByMinProximity: true,
      removeWordsIfNoResults: 'allOptional',
    },
  },
});
```

## 锚点和地址的兼容

- 标题 id 沿用 VuePress 2 的 slugify 规则（`src/lib/markdown/rehype-vuepress-slugs.ts`），旧锚点基本都能对上
- 文件名里的 `&` 等字符和 VuePress 一样换成 `_`（`src/lib/ids.ts` 的 `sanitizePath`），所以 `theorem&algorithm&protocol/` 目录的地址还是 `theorem_algorithm_protocol/`
