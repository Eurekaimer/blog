# 文章目录与格式规范

本目录存放博客文章。这里的 `README.md` 不是文章，不会进入 `posts` 集合。

## 目录结构与格式变化

文章按语言拆分为独立目录，同一篇文章的中英文文件同名：

```text
content/posts/
  summary_zh/2025-year-in-review.md
  summary_en/2025-year-in-review.md
  travel_zh/gap-tour.md
  travel_en/gap-tour.md
  acg_zh/anime-rank.md
  acg_en/anime-rank.md
  workflow_zh/workflow-v5.md
  workflow_en/workflow-v5.md
```

- 中文原文放在 `content/posts/<category>_zh/`，英文翻译放在 `content/posts/<category>_en/`。
- 中英文文件使用相同的文件名，英文文件不再使用 `.en.md` 后缀。
- 文章内图片等附带资源放在对应的 `*_zh/` 目录中。
- `src/content.config.ts` 的 posts loader 只匹配 `*_zh` 目录，并通过 `generateId` 去掉 `_zh` 后缀，因此公开路由保持为 `/posts/<category>/<slug>/`，英文页仍为 `/posts/<category>/<slug>/en/`。
- 英文翻译必须在 [`config/content-languages.toml`](../../config/content-languages.toml) 的 `[[posts]]` 中登记 `zh` 与 `en` 的精确仓库相对路径；未登记的英文文件不会生成路由。
- 本次格式变化：原先的 `content/posts/<category>/foo.md` 与 `content/posts/<category>/foo.en.md` 已迁移为 `content/posts/<category>_zh/foo.md` 与 `content/posts/<category>_en/foo.md`。原文内容、公开 URL、中文 frontmatter 字段与翻译规则均保持不变。

新建文章可使用 `pnpm new-post summary_zh/example-post`，脚本会在 `content/posts/` 下创建对应路径和基础 frontmatter。

## Frontmatter

中文原文由 `src/content.config.ts` 的 `posts` schema 校验：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `title` | string | 是 | 文章标题，同时用于列表、页面标题与分享卡片 |
| `published` | date | 是 | 发布日期，使用 `YYYY-MM-DD` |
| `updated` | date | 否 | 修改日期；只有晚于 `published` 时才在列表时间线旁显示 |
| `pinned` | boolean | 否 | 置顶，默认 `false` |
| `description` | string | 否 | 摘要，默认空字符串 |
| `image` | string | 否 | 封面图：`/assets/images/covers/...`、`https://...`，或相对于文章文件的本地图片路径 |
| `tags` | string[] | 否 | 标签列表，默认 `[]` |
| `category` | string | 否 | 分类名，默认空字符串 |
| `draft` | boolean | 否 | 草稿，默认 `false` |
| `lang` | string | 否 | 可选的页面语言覆盖，通常留空并使用站点默认语言 |
| `author`、`sourceLink` | string | 否 | 作者与来源链接，默认空字符串 |
| `licenseName`、`licenseUrl` | string | 否 | 许可信息，默认空字符串 |
| `comment` | boolean | 否 | 是否显示评论，默认 `true` |
| `password`、`passwordHint` | string | 否 | 可选的文章加密设置，默认空字符串 |

中文原文示例：

```yaml
---
title: 2026 年末的一封信
published: 2026-12-21
pinned: false
description: 2026 年度总结，一封以旁人视角写给自己的信
image: /assets/images/covers/winter-gift.webp
tags: [年度总结, 数学, 科研]
category: 总结
draft: false
---
```

英文翻译的 frontmatter 使用严格 schema，只允许 `title` 和 `description` 两个非空字符串字段；发布日期、封面、标签、分类、草稿与密码均由中文原文控制：

```yaml
---
title: 2026 Year-End Letter
description: A year-end letter for 2026
---
```

列表卡片的阅读时长不是 frontmatter 字段。`remarkReadingTime` 会按正文自动估算字数和分钟数（最少 1 分钟），文章详情页与列表卡片预览都直接读取该估算值。

## 封面与图片

- 本地封面图放在 `public/assets/images/covers/`，在 frontmatter 中写 `/assets/images/covers/<name>.webp`。
- 远程图片使用 `https://img.eurekaimer.icu/...`。
- 未引用的封面库素材也应保留，方便后续文章选用。
- 正文图片、代码、数学公式、链接、HTML 标签和 URL 由渲染器原样处理，不要手动改写其中的符号或内容。

## 中文排版规范

正文遵循以下规则（与 `AGENTS.md` 和 Obsidian Linter 保持一致）：

1. 中文字符与拉丁字母或数字之间使用一个空格，例如 `使用 Python 处理 3 个文件`。
2. 行内 Markdown 链接与相邻中文之间使用一个空格，例如 `参考 [文章](https://example.com) 阅读`。
3. 中文语句使用全角标点 `，。；：？！（）`；英文或纯数字上下文使用半角标点 `,;:?!()`。
4. 数字之间的标点保持半角，例如 `12:30`、`1,000`。
5. 成对括号内包含中文时使用全角括号 `（...）`，只包含英文或数字时保持半角 `(...)`。
6. 不改变代码块、行内代码、数学公式、图片、链接地址、URL、HTML 标签与实体、YAML frontmatter。
7. 文件保持 LF 换行并以一个换行结尾。

## 自动格式化

`scripts/format-posts.mjs` 会自动修正正文中的中英文间距与半角/全角标点：

```sh
pnpm format:posts   # 格式化 content/posts 下的 Markdown
pnpm check:posts    # 只检查，不写回；需要格式化时以非零状态退出
pnpm test:format    # 运行格式化器单元测试
```

规则细节：

- `*_zh/` 文件按中文行处理：中文行内的半角 `,;:?!` 转为全角，数字之间保持半角，中文括号转为全角。
- `*_en/` 文件按英文行处理：不把半角标点改成全角，只修正中英文间距与必要的全角标点回退。
- 行内代码、数学公式、Markdown 图片/链接、HTML 标签与实体、URL 以及 frontmatter 在格式化时先被保护，格式化后原样还原。
- Obsidian callout 标记（如 `[!note]`）和 Markdown 任务列表标记不会被改写。
- 格式化是幂等的，重复运行不会继续产生改动。
