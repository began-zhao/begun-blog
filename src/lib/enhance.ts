// 正文的小交互，所有页面共用：代码块复制、标题链接复制、图片放大、轻提示。
import { ICONS } from './icons';
import { applyRouteState } from './progress';

// 学习进度（已读标记、继续学习按钮等）
applyRouteState();
document.addEventListener('begun:read', applyRouteState);
// 从别的标签页读完回来，或浏览器后退缓存恢复时，重新画一遍
addEventListener('pageshow', (e) => { if (e.persisted) applyRouteState(); });
addEventListener('storage', (e) => { if (e.key === 'begun:read') applyRouteState(); });

const svg = (name: keyof typeof ICONS) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

// ---------- 轻提示 ----------
let toastEl: HTMLElement | null = null;
let toastTimer = 0;
export function toast(text: string) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    document.body.append(toastEl);
  }
  toastEl.innerHTML = svg('check') + '<span></span>';
  toastEl.querySelector('svg')!.setAttribute('width', '16');
  toastEl.querySelector('span')!.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl?.classList.remove('show'), 1800);
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 非 https 或权限被拒时的退路
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

// ---------- 代码块：语言标签 + 复制按钮 ----------
const LANG: Record<string, string> = { plaintext: '', text: '', txt: '', sh: 'shell', bash: 'shell', zsh: 'shell', js: 'javascript', ts: 'typescript', yml: 'yaml', md: 'markdown' };
for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre')) {
  if (pre.parentElement?.classList.contains('code-block')) continue;
  const raw = (pre.dataset.language || '').toLowerCase();
  const lang = raw in LANG ? LANG[raw] : raw;
  const box = document.createElement('div');
  box.className = 'code-block';
  const head = document.createElement('div');
  head.className = 'code-head';
  head.innerHTML = `<span>${lang}</span><button type="button" class="code-copy" aria-label="复制代码">${svg('copy')}<span>复制</span></button>`;
  pre.replaceWith(box);
  box.append(head, pre);
  const btn = head.querySelector<HTMLButtonElement>('.code-copy')!;
  btn.addEventListener('click', async () => {
    const ok = await copyText((pre.querySelector('code') ?? pre).innerText.replace(/\n$/, ''));
    if (!ok) return;
    btn.classList.add('done');
    btn.innerHTML = `${svg('check')}<span>已复制</span>`;
    setTimeout(() => {
      btn.classList.remove('done');
      btn.innerHTML = `${svg('copy')}<span>复制</span>`;
    }, 1600);
  });
}

// ---------- 标题链接：点击复制本节地址 ----------
document.addEventListener('click', async (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a.heading-anchor');
  if (!a) return;
  e.preventDefault();
  const href = location.href.split('#')[0] + a.hash;
  history.replaceState(null, '', a.hash);
  a.parentElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (await copyText(href)) toast('已复制本节链接');
});

// ---------- 图片放大 ----------
let dialog: HTMLDialogElement | null = null;
function openZoom(img: HTMLImageElement) {
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'zoom';
    dialog.setAttribute('aria-label', '查看大图');
    dialog.innerHTML = `<button type="button" class="zoom-close" aria-label="关闭">${svg('close')}</button><div class="zoom-inner"><img alt=""></div>`;
    dialog.addEventListener('click', () => dialog!.close());
    document.body.append(dialog);
  }
  const big = dialog.querySelector('img')!;
  big.src = img.currentSrc || img.src;
  big.alt = img.alt;
  big.referrerPolicy = img.referrerPolicy;
  dialog.showModal();
}
function markZoomable(img: HTMLImageElement) {
  // 已经在链接里的图片保持原样；太小的图标、徽章不放大
  if (img.closest('a') || img.naturalWidth < 120) return;
  img.classList.add('zoomable');
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  img.setAttribute('aria-label', (img.alt ? img.alt + '，' : '') + '点击查看大图');
}
for (const img of document.querySelectorAll<HTMLImageElement>('.prose img')) {
  if (img.complete) markZoomable(img);
  else img.addEventListener('load', () => markZoomable(img), { once: true });
}
document.addEventListener('click', (e) => {
  const img = (e.target as Element).closest<HTMLImageElement>('.prose img.zoomable');
  if (img) openZoom(img);
});
document.addEventListener('keydown', (e) => {
  const img = (e.target as Element).closest?.<HTMLImageElement>('.prose img.zoomable');
  if (img && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    openZoom(img);
  }
});
