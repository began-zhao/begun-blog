// 学习进度：记在浏览器本地（localStorage），不需要登录，也不会同步到别的设备。
// 存的是 AI 文章的 id 列表，比如 ["basics/ai-ml-dl-llm", "llm/how-llm-works"]。
const KEY = 'begun:read';

export function getRead(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(list) ? list.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export function markRead(id: string): boolean {
  const read = getRead();
  if (read.has(id)) return false;
  read.add(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...read]));
  } catch {
    return false;
  }
  return true;
}

export type PathPost = { id: string; href: string; title: string; stage: string };

/** 学习路线上第一篇还没读的文章；全读完了返回 null */
export function nextUnread(posts: PathPost[], read = getRead()): PathPost | null {
  return posts.find((p) => !read.has(p.id)) ?? null;
}

/**
 * 把本地进度画到页面上。页面里用这些 data 属性声明要更新的元素：
 * - <script type="application/json" data-route>：学习路线上的全部文章（PathPost[]，按路线顺序）
 * - [data-post-id]：已读时加上 .is-read
 * - [data-read-count]：已读篇数；[data-read-bar]：进度条宽度
 * - [data-stage="rag"]：按阶段加 .done / .now，里面的 [data-stage-status] 换成「n/n 已读」「正在读」
 * - a[data-continue]：指向下一篇没读的文章，里面的 [data-continue-title] 换成它的标题；
 *   [data-when-started] / [data-when-new] 分别只在读过 / 没读过时显示
 */
export function applyRouteState() {
  const read = getRead();
  document.querySelectorAll<HTMLElement>('[data-post-id]').forEach((el) =>
    el.classList.toggle('is-read', read.has(el.dataset.postId!)),
  );
  const dataEl = document.querySelector('script[data-route]');
  if (!dataEl) return;
  let posts: PathPost[] = [];
  try {
    posts = JSON.parse(dataEl.textContent || '[]');
  } catch {
    return;
  }
  const done = posts.filter((p) => read.has(p.id)).length;
  const next = nextUnread(posts, read);
  document.querySelectorAll<HTMLElement>('[data-read-count]').forEach((el) => (el.textContent = String(done)));
  document.querySelectorAll<HTMLElement>('[data-read-bar]').forEach((el) => (el.style.width = posts.length ? `${(done / posts.length) * 100}%` : '0'));
  document.querySelectorAll<HTMLElement>('[data-when-started]').forEach((el) => (el.hidden = done === 0));
  document.querySelectorAll<HTMLElement>('[data-when-new]').forEach((el) => (el.hidden = done > 0));
  document.querySelectorAll<HTMLElement>('[data-stage]').forEach((el) => {
    const list = posts.filter((p) => p.stage === el.dataset.stage);
    const n = list.filter((p) => read.has(p.id)).length;
    const isDone = list.length > 0 && n === list.length;
    const isNow = done > 0 && !!next && next.stage === el.dataset.stage;
    el.classList.toggle('done', isDone);
    el.classList.toggle('now', isNow);
    const status = el.querySelector<HTMLElement>('[data-stage-status]');
    if (status && list.length > 0) {
      status.textContent = isDone ? `${n}/${list.length} 已读` : isNow ? (n > 0 ? `正在读 · ${n}/${list.length}` : '下一站') : n > 0 ? `${n}/${list.length} 已读` : `${list.length} 篇`;
    }
  });
  if (done > 0 && next) {
    document.querySelectorAll<HTMLAnchorElement>('a[data-continue]').forEach((a) => {
      a.href = next.href;
      const t = a.querySelector<HTMLElement>('[data-continue-title]');
      if (t) t.textContent = next.title;
    });
  } else if (done > 0 && !next) {
    document.querySelectorAll<HTMLAnchorElement>('a[data-continue]').forEach((a) => {
      const t = a.querySelector<HTMLElement>('[data-continue-title]');
      if (t) t.textContent = '全部读完了，回顾路线';
      a.href = a.dataset.continueDone || a.href;
    });
  }
}
