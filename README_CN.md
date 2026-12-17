<div align="center">

<img src="docs/assets/banner.svg" alt="赛脉 HackRadar 横幅" width="100%" />

[English](README.md) · **简体中文**

面向开发者与科研人群的高密度静态情报终端——覆盖**企业挑战赛、全球黑客松与顶会 Workshop 科研赛**，彻底过滤纯高校应试学科赛噪音，让你无需点开五个外部网页就能快速做出参赛决策。

[**在线体验 Live Demo**](https://contest-list.vercel.app) · [**提交新赛事**](https://github.com/Retamonaurora/contest-list/issues/new?template=submit-contest.yml) · [**反馈缺陷**](https://github.com/Retamonaurora/contest-list/issues/new?template=bug_report.yml) · [**更新日志**](CHANGELOG.md)

<br />

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FRetamonaurora%2Fcontest-list)

[![CI](https://img.shields.io/github/actions/workflow/status/Retamonaurora/contest-list/ci.yml?label=CI&style=flat-square)](https://github.com/Retamonaurora/contest-list/actions/workflows/ci.yml)
[![Daily Sync](https://img.shields.io/github/actions/workflow/status/Retamonaurora/contest-list/sync-contests.yml?label=Daily%20Sync&style=flat-square)](https://github.com/Retamonaurora/contest-list/actions/workflows/sync-contests.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-38BDF8?style=flat-square)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7%20Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](vite.config.ts)

</div>

---

## 界面一览 · Showcase

<p align="center">
  <img src="docs/assets/preview-hall.png" alt="赛脉 HackRadar 赛事大厅" width="100%" />
  <br />
  <sub><b>赛事大厅（Contest Hall）</b> — 45° 切角极光毛玻璃 HUD、3–4 列高密度卡片、智能 <code>NEW</code> 到达标记与一键<code>隐藏已结束</code>筛选。</sub>
</p>

<table>
  <tr>
    <td align="center" width="33.3%">
      <img src="docs/assets/preview-research.png" alt="顶会 Workshop 科研挑战赛" width="100%" />
      <br />
      <sub><b>顶会 Workshop 科研板</b> — 覆盖 CVPR / ICCV / ECCV / ICRA / NeurIPS / MICCAI，直显论文机会与算力门槛。</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="docs/assets/preview-detail.png" alt="预处理情报详情层" width="100%" />
      <br />
      <sub><b>预处理情报详情层</b> — 本地持久化交付 Checklist、键盘 <code>←/→</code> 翻阅、基线仓库直达与 <code>.ics</code> 导出。</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="docs/assets/preview-compare.png" alt="多赛事横向 PK 对比矩阵" width="100%" />
      <br />
      <sub><b>2–4 场横向 PK 矩阵</b> — 自动高亮最高奖金、最高热度与最轻交付负荷，辅助极速决策。</sub>
    </td>
  </tr>
</table>

---

## 传统汇总站 vs. 赛脉 HackRadar

| 对比维度 | 传统竞赛汇总站 | 赛脉 · HackRadar |
| :--- | :--- | :--- |
| **信息信噪比** | 充斥互联网+ / 挑战杯 / 蓝桥杯 / 数模与校内社团活动 | 中英文 `isStudentOnlyContest` 规则引擎全链路拦截纯高校学科赛，仅留开放企业赛与顶会科研赛 |
| **决策效率** | 只有标题与裸链，必须点开五六个官网逐页翻找 | 卡片直显奖金池、倒计时、核心亮点、参赛门槛、交付物与算力/Token 福利，一眼即判 |
| **科研赛支持** | 几乎缺失或与工程赛混杂在一起 | 独立 **顶会 Workshop** 板块，直显 CCF 分级、论文发表机会、Benchmark 与基线 `repoUrl` |
| **备赛闭环** | 仅支持收藏网址，缺乏行动工具 | 内置可勾选交付 Checklist、2–4 场 PK 对比、RFC 5545 `.ics`（提前 3 天提醒）与跨端 JSON 备份 |
| **维护成本** | 依赖手工表格或付费后端数据库 | 100% 纯静态 Vite SPA + 零噪音每日幂等同步 + 每周死链巡检 + GitHub Issue 手机端自动提 PR |

---

## 适合谁用？

- **企业生态与黑客松开发者** — 一屏追踪华为鸿蒙、阿里云/魔搭、腾讯、字节火山引擎、百度、Google、AWS、NVIDIA、Cloudflare 与 Devpost 开放赛事，快速锁定高额奖池与白嫖 GPU 算力 / API Token 福利。
- **硕博研究生与视觉/AI 科研团队** — 专注追踪 CVPR、ICCV、ECCV、ICRA、IROS、CoRL、NeurIPS、ICLR、SIGGRAPH、MICCAI 顶会 Workshop 挑战赛，直接评估论文机会、基准数据集、单卡/多卡算力需求并跳转官方基线仓库。
- **零运维开源维护者** — 一键 Fork 并部署到 Vercel 或 GitHub Pages，手机端提 Issue 即可自动解析生成 PR，全程零数据库、零服务器费用。

---

## 7 大核心板块

| 板块 | 线上直达 | 核心能力 |
| :--- | :--- | :--- |
| **赛事大厅** | [`?tab=contests`](https://contest-list.vercel.app/?tab=contests) | 情报卡/对比表双视图、6 大赛道、快捷预设、生态品牌筛选、`隐藏已结束`、智能 `NEW` 标记与全条件 URL 同步。 |
| **顶会 Workshop** | [`?tab=research`](https://contest-list.vercel.app/?tab=research) | 硕博顶会科研赛专属看板（3D 视觉/SLAM、通用视觉、具身机器人、多模态大模型、图形学 3D 生成、医学科学计算）与基线 `repoUrl` 直达。 |
| **热度动态** | [`?tab=pulse`](https://contest-list.vercel.app/?tab=pulse) | 活跃社区动态流、热门技术赛道风向标、7 天冲刺雷达与数据源采集/过滤健康监控。 |
| **社区榜单** | [`?tab=rankings`](https://contest-list.vercel.app/?tab=rankings) | 综合热度 Top 15、企业与社区实力榜、高额奖金 Top 10、6 大赛道密度矩阵与单人低门槛黑马 Top 5。 |
| **赛程雷达** | [`?tab=timeline`](https://contest-list.vercel.app/?tab=timeline) | 月度截稿密度热力条 + 4 列并排纵向冲刺泳道（本周/本月/长期/即将开赛）+ 一键批量导出 `.ics` 日程。 |
| **福利资源池** | [`?tab=perks`](https://contest-list.vercel.app/?tab=perks) | 自动按 6 大开发者福利桶聚合高性价比赛事：GPU/算力券、大模型 Token/API、硬件/真机、内推/指导、孵化/曝光、认证/证书。 |
| **我的工作台** | [`?tab=workspace`](https://contest-list.vercel.app/?tab=workspace) | 本地 3 列看板（`关注中` / `准备参加` / `已报名`）、横向 PK 对比台、个人赛程 `.ics` 导出与跨设备 JSON 配置迁移。 |

---

## 工程亮点

- **120fps 渲染管线优化** — 将全屏 GPU `backdrop-filter` 合成层从 `75+` 张滚动卡片收敛至仅 `2` 处（吸顶栏与弹窗），配合 `content-visibility: auto`、`contain: layout style paint`、`React.memo` 与 `useDeferredValue` 搜索防卡顿。
- **按需代码分割** — 通过 `React.lazy` + `Suspense` 将 6 个次级板块与 2 个弹窗拆分为 11 个独立异步 chunk，首屏入口 JS 体积控制在 **74.89 kB gzip**。
- **双语学生赛过滤引擎** — 纯 TypeScript 编写的 `isStudentOnlyContest` 严格拦截纯本科应试学科赛与“仅限在校生”赛事，同时精准放行“不限身份/欢迎学生与在职开发者”的企业赛及顶会科研 Workshop。
- **SHA256 零噪音幂等同步** — 每日同步脚本写入前自动比对规范化后的 `contests` 内容，无实际变动时保留原 `generatedAt` 时间戳，彻底杜绝无意义的空提交刷屏。
- **零后端跨端便携能力** — 纯浏览器端生成符合 RFC 5545 规范（UTF-8 安全 75 字节折行 + `-P3D` `VALARM` 提前 3 天提醒）的 `.ics` 日历文件，并提供带严格校验的 `hackradar-profile-v1` JSON 配置导出/导入。

---

## 系统架构 · Architecture

```mermaid
flowchart LR
  S1["精选种子库 (企业赛 + 顶会科研赛)"] --> P["严格 Schema 校验 & 学生赛过滤"]
  S2["线上公开采集器 (Devpost / ModelScope / DataFountain)"] --> P
  S3["GitHub Issue 自动 PR & CLI URL 导入器"] --> S1
  P --> Y["幂等同步 (SHA256 零噪音时间戳保护)"]
  Y --> D["静态数据集 (data/ & public/data/contests.json)"]
  D --> UI["代码分割切角极光 HUD SPA (Vercel / GH Pages)"]
  D --> L["每周链接健康巡检 (check-links)"]
```

---

## 快速开始 & CLI 命令

需要 **Node.js >= 20** 与 **npm**。

```bash
git clone https://github.com/Retamonaurora/contest-list.git
cd contest-list
npm install
npm run sync && npm run dev
```

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动 Vite 本地开发服务器（`http://localhost:5173`） |
| `npm run sync` | 合并种子库与多源公开 API，过滤去重校验并幂等生成静态数据集 |
| `npm run add-url -- <url>` | 从任意赛事 URL 启发式解析结构化字段（支持 `--dry-run`、`--category=...`、`--force`） |
| `npm run check-links` | 并发巡检赛事官网与基线仓库链接健康状态（支持 `--markdown <file>`、`--strict`） |
| `npm run typecheck` | 执行覆盖 `src/` 与 `scripts/` 的 TypeScript 严格类型检查 |
| `npm test` | 运行 Vitest 全部单元测试（Schema、管道、预处理、`.ics`、福利分类、筛选器） |
| `npm run build` | 类型检查并构建代码分割生产静态包至 `dist/` |

<details>
<summary><b>可选：为 <code>npm run add-url</code> 开启 LLM 增强解析</b></summary>

`npm run add-url` 默认**零 API Key** 即可基于 `cheerio` + OpenGraph + JSON-LD + 正则启发式解析网页。如需对结构复杂的页面使用任意 OpenAI 兼容模型精炼中文摘要与亮点，可参考 [`.env.example`](.env.example) 配置环境变量（未配置或调用失败时自动无缝回退本地解析）：

```powershell
# PowerShell 示例
$env:OPENAI_API_KEY="your-api-key"
$env:OPENAI_BASE_URL="https://api.openai.com/v1"
$env:OPENAI_MODEL="gpt-4o-mini"

npm run add-url -- https://example.com/hackathon --dry-run
```

</details>

---

## 赛事 JSON Schema 示例

<details>
<summary><b>查看标准条目结构（<code>src/shared/schema.ts</code>）</b></summary>

`data/seed-contests.json`（默认 `boardType: "industry"`）与 `data/seed-research.json`（`boardType: "research"`）中的每一条记录均通过 [`src/shared/schema.ts`](src/shared/schema.ts) 的 `validateContest` 严格校验：

```json
{
  "id": "cvpr-autonomous-grand-challenge-2027",
  "title": "CVPR 2027 Autonomous Grand Challenge",
  "organizer": "OpenDriveLab",
  "platform": "OpenDriveLab / Hugging Face",
  "url": "https://opendrivelab.com/challenge2027/",
  "repoUrl": "https://github.com/OpenDriveLab/DriveLM",
  "category": "ai-llm",
  "region": "global",
  "mode": "hybrid",
  "location": "线上 / CVPR 现场 Workshop",
  "status": "open",
  "boardType": "research",
  "venue": "CVPR 2027",
  "ccfTier": "CCF-A",
  "researchArea": "3d-slam",
  "summary": "CVPR 自动驾驶端到端规划与 3D 占据栅格预测顶会旗舰挑战赛。",
  "highlights": [
    "涵盖端到端自动驾驶、世界模型与多视角 3D Occupancy 赛道",
    "开源完整基线代码库与公开评测服务器"
  ],
  "paperOpportunity": "Top 团队受邀发表 CVPR Workshop Paper + Oral",
  "datasetBenchmark": "nuScenes / OpenScene / NAVSIM",
  "computeTier": "单卡 24GB 可跑基线 · 冲榜建议多卡",
  "prizeHeadline": "$60,000 USD + Workshop Oral",
  "prizeValueUsd": 60000,
  "perks": ["官方基线仓库", "顶会 Oral 报告", "云算力支持"],
  "eligibility": "面向全球科研人员、高校实验室与工业界工程师开放",
  "teamSize": "1-6人",
  "deliverables": "榜单提交 + 技术报告 + 可复现代码",
  "submissionDeadline": "2027-04-30",
  "tags": ["3D Vision", "Autonomous Driving", "Occupancy"],
  "origin": "curated",
  "updatedAt": "2026-12-17"
}
```

</details>

---

## 3 种零摩擦方式投稿新赛事

1. **GitHub Issue 贴链接自动提 PR（支持手机端）** — 打开 [提交新赛事 URL 模板](https://github.com/Retamonaurora/contest-list/issues/new?template=submit-contest.yml) 粘贴 `https://` 链接，维护者触发后由 [`issue-add-url.yml`](.github/workflows/issue-add-url.yml) 自动运行 `npm run add-url` 与 `npm test` 并创建 PR。
2. **本地一行命令导入** — 运行 `npm run add-url -- <url> [--category=ai-llm]`，自动解析、校验、写入 `data/seed-contests.json` 并刷新静态数据集。
3. **直接 PR 种子库** — 编辑 `data/seed-contests.json` 或 `data/seed-research.json`，运行 `npm run sync && npm test` 后提交 PR。完整规范见 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

## 常见问题 · FAQ

<details>
<summary><b>为什么排除蓝桥杯、互联网+、数模等本科高校学科竞赛？</b></summary>

这类赛事在高校教务系统与传统学科竞赛站已有充分覆盖，且偏重应试体系。赛脉 HackRadar 专注服务希望产出真实工程作品、AI 原型、开源贡献或顶会论文的开发者与科研人群，确保首屏信息高纯度、零噪音。

</details>

<details>
<summary><b>部署运行需要数据库、后端服务器或付费 API Key 吗？</b></summary>

完全不需要。整站是纯静态 Vite SPA，直接读取 `data/contests.json`，由 GitHub Actions 定时更新并配合 [`vercel.json`](vercel.json) 边缘短缓存生效。个人收藏、Checklist、PK 列表与主题保存在浏览器 `localStorage`，支持随时导出/导入 JSON 跨端同步。

</details>

<details>
<summary><b>如何部署到 GitHub Pages 子路径？</b></summary>

前端数据请求已适配 `${import.meta.env.BASE_URL}data/contests.json`。只需在 [`vite.config.ts`](vite.config.ts) 中设置 `base: '/<repo-name>/'`，运行 `npm run build` 并发布 `dist/` 目录即可。

</details>

<details>
<summary><b>为什么 <code>npm run check-links</code> 中部分链接显示为 <code>protected</code>？</b></summary>

部分受 Cloudflare 或反爬策略保护的站点（如 Devpost HTML 页面）会对自动探针返回 HTTP `403` / `429`，但真实浏览器可正常访问。巡检器会将其单独归类为 `protected`，避免误报为 `broken` 死链。

</details>

---

## Roadmap

- [x] 企业/社区挑战赛与顶会 Workshop 科研挑战赛双轨情报库
- [x] 45° 切角极光毛玻璃 HUD（深/浅双主题）、120fps 渲染优化与 11 块按需代码分割
- [x] 预处理交付 Checklist、2–4 场横向 PK 对比、RFC 5545 `.ics` 导出与跨端 JSON 备份
- [x] 幂等每日同步、每周链接健康巡检与 GitHub Issue 自动导入 PR 工作流
- [ ] 扩展 Kaggle / CodaBench / EvalAI 公开科研基准接口自动采集器
- [ ] 生成 RSS / Atom 订阅源（`public/feed.xml`），支持飞书 / Slack / Discord 每周精选推送

---

## 开源协议与致谢

本项目基于 [MIT License](LICENSE) 开源 · Copyright © 2026 [Retamonaurora](https://github.com/Retamonaurora)。

感谢 [React](https://react.dev)、[TypeScript](https://www.typescriptlang.org)、[Vite](https://vite.dev)、[Tailwind CSS](https://tailwindcss.com)、[Vitest](https://vitest.dev)、[Lucide](https://lucide.dev) 与 [Cheerio](https://cheerio.js.org) 开源生态。
