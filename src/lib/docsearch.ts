// 按需加载的 DocSearch 初始化（见 components/Search.astro）
import docsearch from '@docsearch/js/docsearch'; // 纯关键词搜索版，不带 Ask AI，体积约为默认入口的一半
import '@docsearch/css';
import '../styles/docsearch.css';

/**
 * 旧索引里是 VuePress 时期的地址：https://began-zhao.github.io/begun-blog/code/xxx.html#锚点
 * 改写成新地址 /begun-blog/code/xxx/#锚点。重新爬取索引之后这一步就是空操作。
 */
export function rewriteHitUrl(url: string): string {
  let u = url.replace(/^https?:\/\/began-zhao\.github\.io/, '');
  u = u.replace(/\/(index|readme)\.html(?=#|$)/i, '/');
  u = u.replace(/\.html(?=#|$)/, '/');
  return u;
}

/** 旧爬虫配置把所有结果都归在 lvl0「Documentation」下，按地址换成栏目名 */
function rewriteHit<T extends { url: string; hierarchy: Record<string, string | null> }>(item: T): T {
  const url = rewriteHitUrl(item.url);
  const lvl0 = item.hierarchy.lvl0;
  const section = /\/begun-blog\/ai\//.test(url) ? 'AI 学习路线' : '古法编程';
  return {
    ...item,
    url,
    hierarchy: { ...item.hierarchy, lvl0: !lvl0 || lvl0 === 'Documentation' ? section : lvl0 },
  };
}

export function createSearch(container: HTMLElement, cfg: { appId: string; apiKey: string; indexName: string }) {
  return new Promise<{ open(): void }>((resolve) => {
    const instance = docsearch({
      container,
      appId: cfg.appId,
      apiKey: cfg.apiKey,
      indices: [cfg.indexName],
      placeholder: '搜索文章',
      transformItems: (items) => items.map(rewriteHit),
      translations: {
        button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
        modal: {
          searchBox: {
            clearButtonTitle: '清除',
            clearButtonAriaLabel: '清除查询',
            closeButtonText: '关闭',
            closeButtonAriaLabel: '关闭',
            placeholderText: '搜索文章',
            searchInputLabel: '搜索',
          },
          startScreen: {
            recentSearchesTitle: '搜索历史',
            noRecentSearchesText: '没有搜索历史',
            saveRecentSearchButtonTitle: '保存到搜索历史',
            removeRecentSearchButtonTitle: '从搜索历史中移除',
            favoriteSearchesTitle: '收藏',
            removeFavoriteSearchButtonTitle: '从收藏中移除',
          },
          errorScreen: { titleText: '无法获取结果', helpText: '请检查网络连接' },
          noResultsScreen: {
            noResultsText: '没有找到相关结果',
            suggestedQueryText: '试试搜索',
            reportMissingResultsText: '觉得应该有结果？',
            reportMissingResultsLinkText: '反馈给我',
          },
          footer: {
            selectText: '打开',
            navigateText: '切换',
            closeText: '关闭',
            poweredByText: '搜索服务由',
          },
        },
      },
      // onReady 可能在 docsearch() 返回前同步触发，此时 instance 还没赋值
      onReady: () => queueMicrotask(() => resolve(instance)),
    });
    if (instance.isReady) resolve(instance);
  });
}
