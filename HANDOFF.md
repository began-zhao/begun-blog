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

### 第 1 步：搭骨架（已完成，2026-12-03，commit 26615358）

- 旧文章用 `git mv` 移到 `src/content/legacy/`，logo 和 favicon 移到 `public/`；VuePress 配置、`package.json` 和 lock 文件已删。旧的 sidebar、navbar 配置里有文章顺序，第 2 步可以从 master 上取：`git show master:src/.vuepress/sidebar/code.ts`
- 内容集合（`src/content.config.ts`）：`legacy` 的 schema 比较宽松；`ai` 有 `stage`（basics/llm/rag/agent/engineering）、`order`、`draft` 等字段
- 新地址保持旧路径，只把 `.html` 换成结尾的 `/`。entry id 就是原文件路径，`README.md`、`readme.md` 都当目录首页（见 `src/lib/ids.ts`）
- `integrations/legacy-redirects.mjs` 在构建时给 274 篇旧文章各生成一个 `xxx.html` 跳转页
- 页面：`/`（首页占位）、`/ai/`、`/ai/[...slug]`、`/gufa/`（古法编程书架）、`/[...slug]`（旧文章）、404。样式 token 在 `src/styles/global.css`
- Actions：所有分支都会构建，只有 master 部署到 `gh-pages` 分支；Node 26，pnpm 版本取自 `packageManager` 字段
- 构建通过：306 页，625 张图片转成 webp（动图保留了动画），带 base 的站内链接 4157 条，没有断的

### 第 2 步：迁旧文章（已完成，2026-12-03）

- **Markdown 处理器**：Astro 7 默认用 Sätteri，我们换成了 `@astrojs/markdown-remark` 的 `unified()`，配置在 `astro.config.mjs` 的 `markdown.processor`，MDX 也继承这套。`smartypants` 关掉了
- **源文件一次性转换**（54 个文件）：
  - `::: tip/info/note/warning/caution` → GitHub 风格提示块 `> [!TIP]`，自定义标题写成紧跟标记的一行 `**标题**`
  - `::: details` → `<details>`；`::: center` → `<div class="center">`；`::: v-pre` 去掉
  - `==高亮==` → `<mark>`；`<Badge>` → `<span class="badge">`
  - 改正 4 篇写错的 title（两篇 ZooKeeper、JDK 监控工具、Spring Cloud 入门），修了几处坏链接和图片路径
- **构建时的插件**（`src/lib/markdown/`）：
  - `remark-alerts`：渲染提示块
  - `remark-md-links`：把 `.md` 链接改写成新地址，源文件里的链接保持原样
  - `rehype-legacy-headings`：去掉正文开头重复的 H1，把 `#` 当章节标题用的文章整体降一级
  - `rehype-external-images`：外链图片加 `referrerpolicy="no-referrer"`，绕过 CSDN、新浪、掘金的防盗链
- **侧边栏**：从旧站的 sidebar 配置转换成 `src/data/legacy-sidebar.json`，分组和顺序都和旧站一样，可以直接手改。旧站没放进侧边栏的 30 篇文章归到各侧边栏末尾的「更多文章」分组。上一篇/下一篇按侧边栏顺序
- **目录页**：没有 README 的 40 个目录自动生成目录页，列出子目录和文章，标题见 `src/lib/legacy-nav.ts` 的 `DIR_TITLES`
- **验证**：构建出 346 页，站内链接没有断的，提示块 88 个（和原来的容器数量一致），每页只有一个 H1。截图检查了桌面和手机宽度，以及深色模式

### 第 3 步：UI（已完成，2026-12-03）

- 设计 token 在 `src/styles/global.css`：亮色是暖白纸色底，AI 部分主色靛蓝，「古法编程」用暖棕（`--legacy`）；五个阶段有各自的颜色 `--stage-*`，阶段色上的文字用 `--on-stage`。暗色模式支持跟随系统，也可以用顶栏按钮切换（存在 localStorage）
- 不用网络字体：Google Fonts 国内访问不稳定，所以只用系统字体；衬线字体在 Windows 上退回微软雅黑
- 首页：深色 Hero → 学习路线五站 → 专题和最新文章 → 古法编程书架（`Bookshelf.astro`）
- 文章页（`Article.astro`）：宽屏三栏（侧边栏、正文、目录），正文约 44rem，有阅读时长；`tone="legacy"` 时用暖棕色
- AI 学习路线页是竖向时间线；标签页在 `/ai/tags/<tag>/`；首页的专题在 `site.ts` 的 `AI_TOPICS` 里配置
- `src/content/ai/` 下有 5 篇示例草稿（`draft: true`），只在 dev 显示，第 5 步替换
- 开发服务器：Astro 7 检测到 AI 代理时会自动转后台、而且 30 秒就超时。启动时要加 `ASTRO_DEV_BACKGROUND=0` 前台运行。开发工具栏已关闭

### 第 4 步：搜索、评论、RSS、sitemap（已完成，2026-12-03）

- **搜索**：Algolia DocSearch v5，用的是纯关键词搜索入口 `@docsearch/js/docsearch`（gzip 后约 88KB）。第一次点击搜索按钮、或按 Ctrl/⌘+K、`/` 时才加载（`components/Search.astro`、`lib/docsearch.ts`）
  - 旧索引还能用：前端把 `xxx.html#锚点` 改写成新地址，旧的分组标题「Documentation」隐藏了
  - **需要用户操作**：在 Algolia 后台更新爬虫配置并重新爬取，新写的 AI 文章才搜得到。配置和步骤见 `docs/algolia-crawler.md`
- **地址和锚点与旧站一致**：
  - 标题 id 改用 VuePress 2 的 slugify 规则（`rehype-vuepress-slugs.ts`）。用 300 条搜索结果核对：332 条锚点能对上，19 条是已经去掉的文章标题锚点（会落在页首），1 条对不上
  - 文件名里的 `&` 换成 `_`（`ids.ts` 的 `sanitizePath`），和 VuePress 生成地址的规则一样；侧边栏数据里的 id 也同步改了
  - 跳转页先用脚本跳转并带上 `#锚点`，meta refresh 作为后备
- **评论**：Waline 客户端 3.16（`components/Comments.astro`、`lib/waline.ts`），滚动到评论区附近才加载，配色跟随站点。评论路径：古法编程沿用旧站的 `/xxx.html`（目录首页是 `/dir/`），AI 文章用 `/ai/<id>/`。自动生成的目录页没有评论
  - 评论库里一共只有 5 条（都是 2023-12-20 那天的），其中 4 条挂在旧路径 `/code/bigData/common/hadoop/hadoop-base.html` 下，在旧站上就已经对不上了，1 条在首页（新首页没有评论区）
- **RSS**：`/rss.xml`，只收 AI 文章（不含草稿），顶栏的 head 和页脚都有入口
- **sitemap**：345 个页面，排除了 404
- **坑**：只改了 Markdown 插件代码、没改 `astro.config.mjs` 时，本地构建会复用内容层缓存里的旧渲染结果，要用 `pnpm astro build --force`。CI 每次都是全新环境，不受影响

### 第 5 步：AI 入门文章和 README（已完成，待用户审改，2026-12-05）

- 5 篇示例草稿换成了正式文章，`draft: false`，等用户审改：
  - `basics/ai-ml-dl-llm.md`：AI、机器学习、深度学习、大模型之间的关系
  - `llm/how-llm-works.md`：Token、逐个预测、上下文窗口、采样、训练阶段、幻觉
  - `llm/prompt-basics.md`：Prompt 的 10 条实践
  - `rag/rag-intro.md`：RAG 链路、常见的坑、什么时候不需要 RAG
  - `agent/agent-intro.md`：工具调用、循环、规划、记忆、什么时候用 Agent、安全
- 示例代码都写成和厂商无关的伪代码（`llm.chat(...)`），不绑定具体 SDK；采样一节注明了新模型大多不再开放 temperature 等参数
- 「工程化」阶段暂时没有文章，页面上显示「这一站的文章还在写」
- README 按新定位重写：两个栏目、本地开发、写文章的 frontmatter、项目结构、技术栈。保留了公众号【程序猴咖飞】（放在「关于」里），去掉了 CSDN 等徽章和 begun.top 链接

### 失效的外链图片（已决定：只加占位提示）

- 外链图片一共 853 张，大约 420 张拿不到。主要是 JavaGuide 的两个阿里云 OSS 存储桶（367 张），已经改成私有（返回 bucket acl 403）；其余是零散图床的 404 或超时
- 受影响的文章有 87 篇、443 处引用，基本都在 `code/java` 下，最多的是 rocketmq-intro（27 处）
- Wayback Machine 抽查 12 张，只找到 1 张存档，基本找不回来
- 检查结果在 scratchpad：`imgcheck/result.txt`（会话结束可能被清掉，可以重新跑）
- **用户决定只加占位提示**，不把还能访问的外链图片下载到本地。做法：`Base.astro` 的 `<head>` 里在捕获阶段监听 error，正文图片加载失败时换成 `.img-missing` 占位框；alt 有意义时显示「图片已失效：alt」。以后再有外链失效也会自动生效

### 其他遗留

- 截图工具：Playwright 1.65.2 和 Chromium headless shell 装在 scratchpad 的 `shot/` 目录；中文字体（思源黑体、思源宋体）装在 `~/.local/share/fonts/noto-cjk`

## 环境说明

- Node v26.14.0（LTS）装在 `~/.local/lib/nodejs/current`，pnpm 12.25.1 用 `npm -g` 装的（npm prefix 是 `~/.local`），命令都在 `~/.local/bin`。Astro 7.4.14 要求 Node ≥ 22.23.4
- 没有 gh 命令行工具。推送用的 SSH key 由用户提供，需要推送时找用户要
- 本地 `master` 已经和 `origin/master`（commit 26973a96）同步。改版在 `redesign/astro` 分支上做，不要直接改 master。
