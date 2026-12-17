<div align="center">

<img src="docs/assets/logo.svg" alt="赛脉 HackRadar Logo" width="64" height="64" />

# 赛脉 · HackRadar

**面向开发者与科研人群的高密度企业挑战赛、全球黑客松与顶会 Workshop 情报终端**

*Developer & Research Challenge Intelligence Radar — Zero Undergrad-Exam Noise, Decision-Ready at a Glance*

[**🌐 在线体验 Live Demo**](https://contest-list.vercel.app) · [**📮 提交新赛事**](https://github.com/Retamonaurora/contest-list/issues/new?template=submit-contest.yml) · [**🐛 缺陷反馈**](https://github.com/Retamonaurora/contest-list/issues/new?template=bug_report.yml) · [**📖 更新日志**](CHANGELOG.md)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-contest--list.vercel.app-0F172A?style=flat-square&logo=vercel)](https://contest-list.vercel.app)
[![CI](https://img.shields.io/github/actions/workflow/status/Retamonaurora/contest-list/ci.yml?label=CI&style=flat-square)](https://github.com/Retamonaurora/contest-list/actions/workflows/ci.yml)
[![Daily Sync](https://img.shields.io/github/actions/workflow/status/Retamonaurora/contest-list/sync-contests.yml?label=Daily%20Sync&style=flat-square)](https://github.com/Retamonaurora/contest-list/actions/workflows/sync-contests.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-38BDF8?style=flat-square)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7%20Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](vite.config.ts)
[![Contests](https://img.shields.io/badge/Curated%20%2B%20Synced-97%2B%20Contests-10B981?style=flat-square)](public/data/contests.json)
[![Tests](https://img.shields.io/badge/Vitest-51%20Passing-22C55E?style=flat-square)](vitest.config.ts)

</div>

---

## 界面一览 · Showcase

<p align="center">
  <img src="docs/assets/preview-hall.png" alt="赛脉 HackRadar 赛事大厅" width="100%" />
  <br />
  <sub><b>赛事大厅（Contest Hall）</b> — 45° 切角极光毛玻璃 HUD、3–4 列高密度卡片、智能 NEW 到达标记与隐藏已结束一键筛选</sub>
</p>

| 顶会 Workshop 科研板 (`?tab=research`) | 预处理情报详情层 + 基线仓库直达 (`?contest=`) |
| :---: | :---: |
| <img src="docs/assets/preview-research.png" alt="顶会 Workshop 科研挑战赛" width="100%" /> | <img src="docs/assets/preview-detail.png" alt="预处理情报详情层" width="100%" /> |
| <sub>覆盖 CVPR / ICCV / ECCV / ICRA / NeurIPS / MICCAI 等 24 场顶会赛，首屏直显论文机会、Benchmark 与算力门槛</sub> | <sub>内置可勾选交付 Checklist、键盘 `←/→` 连续浏览、基线代码/榜单直达与单场 `.ics` 日程导出</sub> |

<p align="center">
  <img src="docs/assets/preview-compare.png" alt="多赛事横向 PK 对比矩阵" width="100%" />
  <br />
  <sub><b>多赛事横向 PK 对比（2–4 场同屏）</b> — 自动标出最高奖金、最高热度与最轻交付负荷，辅助快速决策</sub>
</p>

---

## 为什么做 HackRadar？

市面上的竞赛汇总站大多充斥“互联网+ / 挑战杯 / 蓝桥杯 / 数学建模”等本科应试学科赛，且只给一个标题和外链，点进五六个官网依然搞不清“要交什么、值不值得打、个人能不能报”。**赛脉 · HackRadar** 专注解决三个核心痛点：

1. **拒绝纯高校学科赛噪音**：内置中英文 `isStudentOnlyContest` 严格规则引擎，从采集到入库全链路拦截纯本科应试学科赛与“仅限在校生”封闭赛事，同时精准放行面向全社会开发者的企业赛与硕博顶会学术 Workshop。
2. **不点击即可看懂 + 中间预处理情报层**：主看板直接呈现**奖金池、倒计时、核心概要、亮点、门槛、交付物与白嫖算力/Token 福利**；点开中间预处理详情层，还能直接勾选交付 Checklist、查看备赛节奏评估与基线代码仓库，再决定是否跳转官网报名。
3. **企业挑战赛与顶会科研 Workshop 双轨独立覆盖**：将 **73 场大厂生态/开源/全球黑客松** 与 **24 场 CVPR / ICRA / NeurIPS / MICCAI 顶会科研挑战赛** 清晰分栏，同时共享 PK 对比、工作台看板、赛程雷达与 `.ics` 日历导出能力。

---

## 7 大核心板块

| 板块 | 路由参数 | 核心能力 |
| :--- | :--- | :--- |
| **赛事大厅** | `?tab=contests` | 73 场企业与社区挑战赛；情报卡/对比表双视图、6 大赛道、快捷预设（高额/7天冲刺/大厂旗舰/全球黑客松）、生态筛选、`隐藏已结束`、智能 `NEW` 标记与全条件 URL 同步 |
| **顶会 Workshop** | `?tab=research` | 24 场硕博顶会科研挑战赛（3D 视觉/SLAM、通用视觉、具身机器人、多模态大模型、图形学 3D 生成、医学科学计算）；直显 CCF 分级、论文发表机会、数据集 Benchmark、算力门槛与 `repoUrl` 基线仓库 |
| **热度动态** | `?tab=pulse` | 活跃生态社区动态流 + 热门技术赛道风向标 + 7 天冲刺倒计时雷达 + 数据源采集与学生赛过滤健康监控 |
| **社区榜单** | `?tab=rankings` | 综合热度 Top 15 赛事榜、企业与社区实力榜、高额奖金 Top 10、6 大赛道热度与奖金密度矩阵、单人低门槛黑马 Top 5 |
| **赛程雷达** | `?tab=timeline` | 月度截稿密度热力条 + 4 列并排纵向冲刺泳道（本周冲刺 / 本月窗口 / 长期开放 / 即将开赛）+ 一键批量导出 `.ics`（内置截稿前 3 天提醒） |
| **福利资源池** | `?tab=perks` | 自动按 6 大开发者福利桶聚合高性价比赛事：`GPU/算力券`、`大模型 Token/API`、`硬件/真机`、`内推/指导`、`孵化/曝光`、`认证/证书` |
| **我的工作台** | `?tab=workspace` | 本地持久化 3 列看板（`关注中` / `准备参加` / `已报名`）、2–4 场多赛事横向 **PK 对比**、个人赛程 `.ics` 导出，以及跨设备 **JSON 配置一键导出/导入** |

---

## 系统架构 · Architecture

```mermaid
flowchart LR
  S1["Curated Seeds (Industry 50 + Research 24)"] --> P["Strict Schema & Student-Contest Filter"]
  S2["Live API Collectors (Devpost / ModelScope / DataFountain)"] --> P
  S3["GitHub Issue Auto-PR & CLI URL Importer"] --> S1
  P --> Y["Idempotent Sync (SHA256 Zero-Churn generatedAt)"]
  Y --> D["Static Dataset (data/ & public/data/contests.json)"]
  D --> UI["Code-Split Chamfered Aurora HUD SPA (Vercel / GH Pages)"]
  D --> L["Weekly Link Health Inspector (check-links)"]
```

---

## 快速开始 & CLI 命令

需要 **Node.js >= 20** 与 **npm**。

```bash
git clone https://github.com/Retamonaurora/contest-list.git
cd contest-list
npm install
npm run sync
npm run dev
```

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动 Vite 本地开发服务器（默认 `http://localhost:5173`） |
| `npm run sync` | 合并精选库与多源公开 API，去重校验并幂等生成 `data/contests.json` 与 `public/data/contests.json` |
| `npm run add-url -- <url>` | 从任意赛事网页零门槛提取结构化字段（支持 `--dry-run`、`--category=...`、`--force`） |
| `npm run check-links` | 并发巡检所有赛事官网与 `repoUrl` 链接健康状态（支持 `--markdown link-report.md`、`--strict`） |
| `npm run typecheck` | 执行 TypeScript 严格模式类型检查（覆盖 `src/` 与 `scripts/`） |
| `npm test` | 运行 Vitest 全部 6 组 51 项单元测试（Schema、管道、预处理、`.ics`、福利分类、筛选器） |
| `npm run build` | 类型检查并构建生产代码分割静态包至 `dist/` |
| `npm run preview` | 本地预览 `dist/` 生产构建产物 |

### 可选：为 `add-url` 启用 LLM 增强解析

默认零 API Key 即可通过内置的 `cheerio` + OpenGraph + JSON-LD + 正则启发式解析任意网页。如需对结构复杂的页面启用大模型精炼摘要，可参考 [`.env.example`](.env.example) 配置环境变量（未配置或请求失败时自动回退到本地确定性解析）：

```powershell
# PowerShell 示例
$env:OPENAI_API_KEY="your-api-key"
$env:OPENAI_BASE_URL="https://api.openai.com/v1"
$env:OPENAI_MODEL="gpt-4o-mini"

npm run add-url -- https://example.com/hackathon --dry-run
```

---

## 3 种零摩擦方式投稿新赛事

1. **GitHub Issue 贴链接自动提 PR（支持手机端）**：使用 [提交新赛事 URL 模板](https://github.com/Retamonaurora/contest-list/issues/new?template=submit-contest.yml) 粘贴 `https://` 链接，维护者触发后由 [issue-add-url.yml](.github/workflows/issue-add-url.yml) 自动解析、跑测试并创建 PR。
2. **本地一键导入**：运行 `npm run add-url -- <url> [--category=ai-llm]`，自动写入种子库并刷新全量静态数据。
3. **直接 PR 种子库**：编辑 `data/seed-contests.json`（企业/社区赛）或 `data/seed-research.json`（顶会科研 Workshop），运行 `npm run sync && npm test` 后提交 PR。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

## 静态部署

### Vercel（推荐，开箱即用）

仓库已内置 [`vercel.json`](vercel.json)（Vite 构建预设 + `/data/contests.json` 边缘短缓存 `max-age=300, stale-while-revalidate=600`，确保每日自动同步后 5 分钟内生效）：

1. 在 [Vercel](https://vercel.com) 导入 `Retamonaurora/contest-list`。
2. 保持默认配置（Build Command: `npm run build`，Output Directory: `dist`），一键部署。

### GitHub Pages

1. 前端数据请求已使用 `${import.meta.env.BASE_URL}data/contests.json`，原生兼容根域名与子路径部署。
2. 若发布到 `https://<user>.github.io/<repo>/`，在 `vite.config.ts` 中添加 `base: '/<repo>/'`，运行 `npm run build` 发布 `dist/` 即可。

---

## 项目结构

```text
contest-list/
├── .github/
│   ├── ISSUE_TEMPLATE/          # 新赛事投稿表单、Bug 反馈表单与模板配置
│   └── workflows/               # ci.yml / sync-contests.yml / check-links.yml / issue-add-url.yml
├── data/
│   ├── seed-contests.json       # 精选企业与社区挑战赛种子库（50+）
│   ├── seed-research.json       # 精选硕博顶会 Workshop 科研挑战赛库（24）
│   └── contests.json            # 全量合并校验后的静态数据集
├── docs/assets/                 # 品牌 Logo 与 README 预览截图
├── public/data/contests.json    # 前端运行时读取的同步副本
├── scripts/
│   ├── collectors/              # Devpost / ModelScope / DataFountain 采集器与公共工具
│   ├── sync.ts                  # 幂等多源同步与热度/品牌丰富脚本
│   ├── add-url.ts               # 任意赛事 URL 启发式 + 可选 LLM 导入器
│   ├── check-links.ts           # 并发死链与过期赛事巡检器
│   └── __tests__/               # 数据管道离线单元测试
├── src/
│   ├── shared/                  # 前后端共享 Schema、学生赛过滤、品牌推断与单元测试
│   ├── components/              # 7 大板块视图、切角极光卡片、详情层、PK 对比与视觉图标
│   ├── hooks/                   # 数据加载、URL 筛选同步、收藏、PK 与主题持久化 Hooks
│   └── utils/                   # 筛选、预处理、RFC 5545 .ics 导出、福利分类、配置备份与测试
├── vercel.json                  # Vercel 生产构建与数据缓存策略
└── package.json
```

---

## Roadmap

- [x] 企业/社区挑战赛与顶会 Workshop 双轨情报库（97+ 赛事）
- [x] 45° 切角极光毛玻璃 HUD（Dark / Light 双主题）与 120fps 性能优化
- [x] 7 大板块、预处理交付 Checklist、多赛事 PK 对比与 RFC 5545 `.ics` 日程导出
- [x] 每日幂等自动同步、每周链接健康巡检与 GitHub Issue 自动导入 PR
- [ ] 扩展更多开源社区与国际科研基准源（Kaggle / CodaBench / EvalAI 公开接口自动采集）
- [ ] RSS / Atom 订阅源生成（`public/feed.xml`），支持飞书/Slack/邮件每周精选推送

---

## License

本项目基于 [MIT License](LICENSE) 开源 · Copyright © 2026 [Retamonaurora](https://github.com/Retamonaurora)。
