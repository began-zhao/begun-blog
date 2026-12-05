<p align="center">
  <img src="public/logo.svg" width="72" alt="咖飞">
</p>

<h1 align="center">咖飞 · AI 学习笔记</h1>

<p align="center">
  一条能跟着走完的 AI 学习路线，外加一书架「古法编程」旧文。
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

> 只改了 `src/lib/markdown/` 下的插件代码时，本地构建可能复用旧的渲染缓存，用 `pnpm astro build --force` 重新渲染。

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
├─ components/             书架、侧边栏、目录、搜索、评论等组件
├─ lib/
│  ├─ site.ts              站点信息、阶段与专题配置、搜索和评论配置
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

## 关于

作者咖飞，Java 后端出身，正在把 AI 一点点学明白，也把学的过程写下来。文章有不对的地方，欢迎在文章下方留言或者提 Issue。

欢迎关注微信公众号 **【程序猴咖飞】**，新文章也会同步发在那里。

代码以 [MIT](LICENSE) 协议开源。
