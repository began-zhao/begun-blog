<p align="center">
  <img src="public/logo.svg" width="72" alt="咖飞">
</p>

<h1 align="center">咖飞 · AI 学习笔记</h1>

<p align="center">
  一条能跟着走完的 AI 学习路线，外加一整本「古法编程」旧文。
  <br>
  <a href="https://began-zhao.github.io/begun-blog/"><b>began-zhao.github.io/begun-blog</b></a>
</p>

---

## 这里有什么

### AI 学习路线

写给有编程基础、想把 AI 学明白的开发者。不从公式讲起，而是从「它是什么、怎么用、边界在哪」讲起，按五个阶段组织：

| 阶段 | 内容 |
| --- | --- |
| 01 基础 | 机器学习、深度学习与神经网络的基本概念 |
| 02 LLM | 大语言模型怎么工作、怎么用好：Token、上下文、采样与 Prompt |
| 03 RAG | 检索增强生成：切块、向量检索与重排，让模型用上你的数据 |
| 04 Agent | 工具调用、规划与记忆，从单次函数调用走到多步自主任务 |
| 05 工程化 | 评测、部署、成本与可观测性，把 Demo 变成能上线的系统 |

文章持续更新中，可以通过 [RSS](https://began-zhao.github.io/begun-blog/rss.xml) 订阅。

### 古法编程

2019–2023 年写的 300 来篇旧文：Java 后端、数据库与中间件、分布式、计算机基础、Linux 运维、面试题整理和一些随笔。AI 时代之前一行一行手写代码的那些积累，原样保留在这里，旧链接会自动跳转到新地址。

## 本地开发

需要 Node.js ≥ 22.23.4 和 pnpm（版本见 `package.json` 的 `packageManager`）。

```bash
pnpm install
pnpm dev        # 本地预览：http://localhost:4321/begun-blog/
pnpm build      # 构建到 dist/
pnpm preview    # 预览构建结果
```

## 写一篇 AI 文章

在 `src/content/ai/<阶段>/` 下新建 `.md` 或 `.mdx` 文件，阶段目录是 `basics`、`llm`、`rag`、`agent`、`engineering` 之一：

```yaml
---
title: 文章标题
description: 一两句话的摘要，用于列表页和 SEO
date: 2026-12-05
updated: 2026-12-10      # 可选
stage: rag               # basics | llm | rag | agent | engineering
order: 2                 # 在同一阶段里的顺序，越小越靠前
tags: [RAG, 实践]        # Prompt / RAG / Agent / 原理 会出现在首页专题里
draft: true              # 草稿只在本地开发时显示
---
```

正文支持 GFM，另外：

- `> [!NOTE]`、`> [!TIP]`、`> [!IMPORTANT]`、`> [!WARNING]`、`> [!CAUTION]` 会渲染成提示框，第一行单独加粗可以作为标题
- 文章之间用相对路径链接 `.md` 文件即可，构建时会改写成正确的地址
- 代码块支持亮色 / 暗色双主题高亮

## 项目结构

```text
src/
├─ content/
│  ├─ ai/                  AI 学习路线的文章
│  └─ legacy/              古法编程旧文
├─ pages/                  首页、学习路线、古法编程、文章页、RSS
├─ layouts/                页面骨架与文章版式
├─ components/             Logo、图标、侧边栏、目录、搜索、评论等组件
├─ lib/
│  ├─ site.ts              站点信息、阶段与专题配置、搜索和评论配置
│  ├─ icons.ts             全站图标的路径数据
│  ├─ progress.ts          学习进度（存在浏览器 localStorage）
│  ├─ enhance.ts           代码复制、标题链接、图片放大等正文交互
│  └─ markdown/            Markdown 插件：提示框、链接改写、旧文标题处理、锚点兼容
├─ data/legacy-sidebar.json  古法编程的侧边栏
└─ styles/                 全局样式与主题变量
integrations/legacy-redirects.mjs   为旧的 .html 地址生成跳转页
docs/algolia-crawler.md             Algolia 搜索爬虫配置
```

## 技术栈

- [Astro](https://astro.build/) 7，内容集合 + remark / rehype 插件
- 搜索：[Algolia DocSearch](https://docsearch.algolia.com/)，按需加载
- 评论：[Waline](https://waline.js.org/)
- 部署：GitHub Actions 构建，发布到 `gh-pages` 分支（只有 `master` 分支会发布）

## 维护说明

这个博客 2019 年起用 VuePress（theme-hope）搭建，2026-12 迁到 Astro 并改成以 AI 为主。下面这些约定是为了兼容旧站，改动前请先看一眼。

### 不要破坏旧地址

- 古法编程的页面地址就是文件路径：`code/java/xxx.md` → `/code/java/xxx/`，`README.md` 作为目录首页（`src/lib/ids.ts`）。**改文件名或移动文件，旧链接、搜索结果和评论都会对不上**
- 旧站的 `xxx.html` 地址由 `integrations/legacy-redirects.mjs` 在构建时生成跳转页，跳转时保留 `#锚点`
- 文件名里的 `&` 等特殊字符会换成 `_`，和 VuePress 的规则一致，比如 `theorem&algorithm&protocol/` 的地址是 `theorem_algorithm_protocol/`
- 标题锚点沿用 VuePress 2 的生成规则（`src/lib/markdown/rehype-vuepress-slugs.ts`），旧的 `#锚点` 链接大多能直接对上

### 评论

- Waline 服务端在 `https://begun-blog-waline.vercel.app/`，评论按页面路径归属
- 古法编程沿用旧站的路径格式：文章是 `/code/java/xxx.html`，目录首页是 `/code/java/`；AI 文章是 `/ai/<阶段>/<文件名>/`。改这套规则会让已有评论和页面对不上
- 自动生成的目录页没有评论区

### 搜索

- Algolia DocSearch，配置在 `src/lib/site.ts`，前端只用 search-only key
- 网站结构变化后要在 Algolia 后台更新爬虫配置并重新爬取，配置和步骤见 [`docs/algolia-crawler.md`](docs/algolia-crawler.md)
- 前端会把旧索引里的 `xxx.html#锚点` 改写成新地址（`src/lib/docsearch.ts` 的 `rewriteHitUrl`），所以索引没更新时搜索也能用

### 古法编程旧文

- 旧文里 theme-hope 专属的语法（`::: tip` 容器、`==高亮==`、`<Badge>`）已经一次性转成标准 Markdown 和 GFM 提示块
- 侧边栏在 `src/data/legacy-sidebar.json`，分组和顺序沿用旧站，可以直接手改；上一篇 / 下一篇按侧边栏顺序。没有 README 的目录会自动生成目录页，标题在 `src/lib/legacy-nav.ts` 的 `DIR_TITLES`
- 旧文正文开头重复的 H1 会被去掉；把 `#` 当章节标题用的文章，标题会整体降一级（`rehype-legacy-headings.ts`）
- 外链图片约一半已经失效（主要是第三方 OSS 存储桶改成了私有）。图片加载失败时会自动换成「图片已失效」占位框（`src/layouts/Base.astro`），没有把图片下载到本地。CSDN、新浪等图床的防盗链靠 `referrerpolicy="no-referrer"` 绕过

### 样式

- 风格是「墨与朱」：米白纸色、墨黑文字，只有一个强调色朱砂红。设计变量都在 `src/styles/global.css`，亮色和暗色各一套。不要再给阶段、栏目加各自的颜色，阶段靠编号和图标区分
- 标题用宋体，正文用黑体，代码用等宽字体；只用系统字体，不加载网络字体（Google Fonts 在国内不稳定）
- 代码高亮配色是自定义的 Shiki 主题，在 `src/lib/markdown/shiki-themes.ts`
- 图标统一 24px 网格、1.75 线宽，路径在 `src/lib/icons.ts`，用 `<Icon name="…" />` 引用。Logo 是朱砂印章里的一杯咖啡，组件在 `src/components/Logo.astro`；`public/` 下的 favicon、apple-touch-icon、logo.png 是从 `logo.svg` 导出的，改了 Logo 要重新导出
- 学习进度只存在浏览器的 `localStorage`（键名 `begun:read`）：AI 文章读到文末自动记为已读，首页的「继续学习」、路线页和文章侧栏的已读标记都从这里算。页面里用 `data-route`、`data-post-id` 等属性声明要更新的元素，说明见 `src/lib/progress.ts`
- 标签的显示名在 `src/lib/site.ts` 的 `AI_TOPICS` 里配置

### 开发中的坑

- 只改了 `src/lib/markdown/` 下的插件、没改 `astro.config.mjs` 时，本地构建会复用旧的渲染缓存，要用 `pnpm astro build --force`。CI 每次都是全新环境，不受影响
- 在 AI 编程助手里运行 `pnpm dev` 时，Astro 会自动转到后台并在 30 秒后超时，可以加环境变量 `ASTRO_DEV_BACKGROUND=0` 在前台运行

## 关于

作者咖飞，Java 后端出身，正在把 AI 一点点学明白，也把学的过程写下来。文章有不对的地方，欢迎在文章下方留言或者提 Issue。

欢迎关注微信公众号 **【程序猴咖飞】**，新文章也会同步发在那里。

代码以 [MIT](LICENSE) 协议开源。
