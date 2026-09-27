# 郑睿恒个人主页维护说明

本站使用 Astro 构建静态网页。当前包含英文、简体中文、繁体中文三个版本，使用现有 profile.jpg 头像并以圆形显示。所有修改仅在本地，未创建 commit、未 push。

## 页面结构与设计理由

- 根路径 / 自动跳到 /en/；查询参数和已有的主页锚点会保留。
- 每种语言的主页依次为：个人介绍 → Education 与学术背景（含 CMO 金牌）→ Internship → Publication → Projects。
- About 导航按钮与正文标题已删除。Publication 导航指向 /语言/#publications，从项目页点击也会回到对应语言主页并滚动到论文区。教育区使用 #education 锚点。
- 项目仍有独立列表及详情页：/语言/projects/。详情目前只有论文链接和日后补充说明的承诺。
- 右上角语言框切换 /en/、/zh-CN/、/zh-TW/，保留当前项目路径、查询参数与锚点。
- 旧的独立 About、researches、未使用的博客和教学路由已移除，避免出现另一套未翻译的公开页面。
- 沿用模板原有的克制配色、明暗模式、移动端菜单；增大桌面导航字号，格言使用英文衬线斜体、中文楷体回退字体。

## 以后主要修改哪些文件

| 内容 | 文件 |
| --- | --- |
| 英文个人资料、教育/实习、项目名称与界面文案 | src/data/locales/en.json |
| 简体中文对应内容 | src/data/locales/zh-CN.json |
| 繁体中文对应内容 | src/data/locales/zh-TW.json |
| 邮箱、GitHub、机构和导师网址 | src/data/profile.ts |
| 所有语言共享的英文论文信息和完整摘要 | src/data/publications.bib |
| 两个项目的状态、排序和论文链接等共同元数据 | src/content/projects/effective-learning-rate.md、learning-rate-schedules.md |
| 头像 | public/profile.jpg |
| 主页各节的布局 | src/pages/[lang]/index.astro |
| 导航、页脚、主题、通用样式 | src/layouts/Layout.astro |
| 语言路径和导航规则 | src/lib/i18n.ts |
| Publication 显示方式 | src/components/PublicationList.astro |

三个 JSON 文件使用相同的键。新增或改动个人信息时，请同步三个版本；年龄、年级、预计毕业时间不会自动推算，需要手动更新。繁体版本的姓名按你的要求仍为简体“郑睿恒”。

## 本次个人资料调整

- 主标题：英文 Ruiheng Zheng (郑睿恒)，中文及繁体 郑睿恒 (Ruiheng Zheng)。
- 邮箱改为 ruihengzheng@stu.pku.edu.cn。
- 明确本科大四、19 岁、男性，以及高一提前进入大学学习。
- 研究介绍集中于预训练优化理论、Scaling Law、优化动态、超参数和优化器设计，不再用 weight decay 概括研究方向。
- 导师、北京大学、数学科学学院和蚂蚁百灵的机构名称使用真实链接。
- 个人介绍中简短提及目前在 Ant Ling 实习。独立 Internship 栏与 Education 同级，采用相同方框卡片，包含机构、角色、2026 年 8 月至今及“进行优化相关研究”。英文仅 Ant Ling，中文不混写 Ant Ling；英文链接 https://www.ant-ling.com/en/，简繁中文链接 https://www.ant-ling.com/。
- 本科专业改为 Computational Mathematics；新增并列的 PhD. / 博士卡片，只有北京大学和 Sep 2027 (expected) –，无额外导师或方向信息。
- Academic background 仅 Mathematics Talent Class，英文附简短培养计划说明；中文仅“北京大学数学科学学院 · 数学英才班”。
- 奖项仅保留 CMO 金牌。删除 Tools。
- 联系方式右侧显示 Open to research conversations；简繁中文使用“欢迎交流研究想法”及对应繁体。窄屏自然换行。
- 格言：“我承认我很年轻，但我勇于探索。”英文为 “Young I may be, yet I dare to explore.”

## Publication 与作者标记

栏目及分类统一为 Publication。它作为展示栏目，不代表所有论文均已被会议接收：ELR 论文显示 arXiv preprint / 2026，另一篇保留 Conference on Learning Theory (COLT) / 2026。移除每篇重复的 Publication 徽标。

所有语言的论文标题、作者及 Abstract 均共享 publications.bib 中的英文内容。Abstract 在主页内展开，不跳转新页面。移除 Cite 与 PDF 按钮，标题和论文按钮均指向 arxiv.org/abs 页面。

2026-09-25 核对的来源：

- ELR：[arXiv 2608.24814](https://arxiv.org/abs/2608.24814)，当前 v1。
- COLT：[arXiv 2602.06797](https://arxiv.org/abs/2602.06797)，当前 v3。
- ELR 作者注释：[论文 HTML](https://arxiv.org/html/2608.24814v1)，明确 Zihan Liu 与 Ruiheng Zheng 同等贡献，并以掷硬币决定排序。

两篇 abstract 使用这些最新版本的完整摘要，不再使用自行概述的 summary。数学表达转为可读 Unicode；没有改写论文主张。arXiv 将来更新时需手动同步摘要，页面不会联网自动更新。

ELR 的 randomized 字段写为：

```bibtex
randomized = {Liu, Zihan and Zheng, Ruiheng}
```

只有这两位作者名后加上标 ⓡ；紧接作者行下方说明 “Equal contribution; randomly ordered.”，中文说明为“同等贡献；组内随机排序。”说明下一行再显示论文类型与年份。COLT 作者顺序与署名不变。不要把 randomized 字段加到其他作者，除非论文确有对应说明。

## Projects

只保留：

1. Effective learning rate & pretraining dynamics：Active。
2. When should the learning rate decay?：Past。

删除三个旧课程项目。两个保留项目仅放对应论文链接和未来补充说明；不再展示旧项目图片、代码或编造的实现内容。项目标题与占位说明目前在语言 JSON 中维护，Markdown 保留状态、排序及链接等共同元数据。

## 开发、检查与部署

在此仓库目录打开终端：

```powershell
pnpm.cmd dev
pnpm.cmd verify
```

dev 用于本地实时预览，verify 运行测试、Astro 类型检查、构建及内容变体检查。Windows 若 PowerShell 对 pnpm.ps1 报执行策略错误，使用 pnpm.cmd，无需降低系统执行策略。

另有：

```powershell
pnpm.cmd build
pnpm.cmd preview
pnpm.cmd test:browser
```

preview 查看已构建页面；改动后需重新 build。test:browser 在隔离副本中构建真实内容，运行 Chromium、Firefox、WebKit 回归测试；需要本机已有相应 Playwright 浏览器。

本次新增/更新检查覆盖三语路径、名称例外、锚点、链接有效性、相同英文摘要、作者标记、实习位置、语言切换以及嵌套项目/草稿/空内容。更新 .template-sync.json 以保护定制页面与内容，避免模板更新恢复已删除路由或示例项目。

本次实际验证：pnpm verify 通过（57 项测试、Astro 检查、13 页构建、静态链接及内容变体检查）。应用内浏览器检查了三语、桌面和 320/390 像素移动端、锚点跳转、语言切换、摘要展开和主题切换。本机未安装 Playwright 的三个测试浏览器，因此 test:browser 仅用 --list 验证构建和 18 个测试的收集，没有宣称三引擎测试全部执行通过。

已取消独立页面的地址不作为新导航入口。部署后如需兼容早期外部链接，可以另行增加明确的重定向；当前公开入口使用新的语言路径。
