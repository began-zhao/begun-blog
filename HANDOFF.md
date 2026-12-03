# 博客改版交接文档

> 2026-12-03 在另一个会话里做的调研和决策记录。新会话请先读这份文档，再接着往下做。
> 改版完成后，这份文档可以删掉，或者把内容并入 README。

## 背景

- 博客源码最早在 `began-zhao/studydraw` 仓库的 `gh-pages` 分支里，构建产物在 `gh-pages-deploy` 分支。2022 年后停更，而且误提交了 `node_modules`，一共约 8.9 万个文件。
- 2023-12 拆成了独立仓库 `began-zhao/begun-blog`，也就是本仓库。之后的改版都以本仓库为准，studydraw 那边不再动。

## 本仓库现状

- VuePress `2.0.0-rc.0` + vuepress-theme-hope `2.0.0-rc.5`，源码在 `src/`，用 pnpm 管理依赖
- GitHub Actions（`.github/workflows/deploy-docs.yml`）会自动部署到 `gh-pages` 分支，`base: "/begun-blog/"`
- 已接入 Algolia DocSearch 搜索和 Waline 评论（`https://begun-blog-waline.vercel.app/`）
- 内容约 303 篇 md，方向是 Java 后端：`code/`（java、basic、bigData、github、windows）、`design/`、`interview/`、`linux/`、`note/`、`about/`
- UI 基本是 theme-hope 默认样式：首页是 BlogHome 布局，`palette.scss` 和 `index.scss` 都是空的
- 用到主题专属语法的文章：`::: tip` 等容器 35 篇，`==高亮==` 13 篇，`<Badge>` 1 篇，其余都是标准 Markdown

## 已确定

1. **以本仓库为基础改造**，保留 git 历史和 Actions 部署
2. **博客改成以 AI 知识分享为主**
3. **旧文章保留成一个单独栏目，名称叫「古法编程」**
4. **README 要重写**，介绍新的项目定位
5. **UI 和布局要改一版**，用户希望我推荐更好的框架和风格
6. **技术栈：迁到 Astro 7.x**（预计 7–10 天）。Algolia 搜索和 Waline 评论要重新接；`::: 容器` 和 `==高亮==` 用 remark 插件兼容，或者批量替换
7. **风格：组合方案**。首页主体是③知识地图（学习路线 基础 → LLM → RAG → Agent → 工程化，旁边放专题卡片和最新文章，「古法编程」做成书架），Hero 区借用②暗色实验室的深色渐变，文章页用①极简杂志的阅读排版（暖白底、衬线标题、窄栏）
8. **AI 栏目初始内容：搭好结构，再写 3–5 篇入门文章**（由 Claude 起草，用户审改）
9. **域名：继续用 `began-zhao.github.io/begun-blog/`**，`base` 保持 `/begun-blog/`

> 第 6–9 条是 2026-12-03 第二个会话里确认的，之前的待定事项已经全部定完。

## 进度

### 第 1 步：搭骨架（已完成，2026-12-03，未提交）

- 旧文章用 `git mv` 移到 `src/content/legacy/`，logo 和 favicon 移到 `public/`；VuePress 配置、`package.json` 和 lock 文件已删。旧的 sidebar、navbar 配置里有文章顺序，第 2 步可以从 master 上取：`git show master:src/.vuepress/sidebar/code.ts`
- 内容集合（`src/content.config.ts`）：`legacy` 的 schema 比较宽松；`ai` 有 `stage`（basics/llm/rag/agent/engineering）、`order`、`draft` 等字段
- 新地址保持旧路径，只把 `.html` 换成结尾的 `/`。entry id 就是原文件路径，`README.md`、`readme.md` 都当目录首页（见 `src/lib/ids.ts`）
- `integrations/legacy-redirects.mjs` 在构建时给 274 篇旧文章各生成一个 `xxx.html` 跳转页
- 页面：`/`（首页占位）、`/ai/`、`/ai/[...slug]`、`/gufa/`（古法编程书架）、`/[...slug]`（旧文章）、404。样式 token 在 `src/styles/global.css`
- Actions：所有分支都会构建，只有 master 部署到 `gh-pages` 分支；Node 26，pnpm 版本取自 `packageManager` 字段
- 构建通过：306 页，625 张图片转成 webp（动图保留了动画），带 base 的站内链接 4157 条，没有断的

### 第 2 步要处理的已知问题

- 157 个链到 `.md` 文件的相对链接要改写成新地址，比如 `life/README.md` → `life/`
- 没有 README 的目录（比如 `/code/java/`）现在是 404，要自动生成目录页
- `::: 容器`、`==高亮==`、`<Badge>` 还没处理，现在按原文显示
- 正文开头的 `# 标题` 和页面标题重复了
- 图片路径带空格的：`gossip.md` 那条要用 `<>` 包起来
- 缺协议的外链：`www.webfx.com/...`，在 `github-tips.md` 里；还有 `efficient-book-publishing-and-practice-guide` 里有一条相对链接是断的
- `ai` 集合现在是空的，构建会出一条 warning，第 5 步写文章后自然消失
- 机器上没有浏览器。第 3 步做 UI 前要装 Playwright 和 Chromium 用来截图

## 环境说明

- Node v26.14.0（LTS）装在 `~/.local/lib/nodejs/current`，pnpm 12.25.1 用 `npm -g` 装的（npm prefix 是 `~/.local`），命令都在 `~/.local/bin`。Astro 7.4.14 要求 Node ≥ 22.23.4
- 没有 gh 命令行工具。推送用的 SSH key 由用户提供，需要推送时找用户要
- 本地 `master` 已经和 `origin/master`（commit 26973a96）同步。改版在 `redesign/astro` 分支上做，不要直接改 master。
