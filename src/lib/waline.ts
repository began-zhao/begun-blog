// 按需加载的 Waline 初始化（见 components/Comments.astro）
import { init } from '@waline/client';
import '@waline/client/style';
import '../styles/waline.css';

export function mountWaline(el: HTMLElement, serverURL: string, path: string) {
  el.replaceChildren();
  return init({
    el,
    serverURL,
    path,
    lang: 'zh-CN',
    // 颜色由 styles/waline.css 跟随站点 token，不用它自带的暗色
    dark: false,
    pageview: false,
    comment: false,
  });
}
