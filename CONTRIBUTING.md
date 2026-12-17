# 贡献指南 · Contributing to HackRadar

欢迎向 **赛脉 · HackRadar** 提交新赛事、改进采集器或优化交互体验！无论你是补充一场高含金量的大厂挑战赛 / 顶会 Workshop，还是扩展新的数据源采集器，本指南都会帮你以最小摩擦完成贡献。

---

## 1. 收录准则（收录什么 / 排除什么）

**欢迎收录：**
- **企业与开发者生态挑战赛**：大厂生态创新赛（鸿蒙/云原生/AI 大模型/终端 OS/硬件 IoT）、全球黑客松（Devpost、ETHGlobal、Solana、Lablab 等）、开源社区激励赛。
- **硕博与顶会科研 Workshop 挑战赛**：CVPR、ICCV、ECCV、ICRA、IROS、CoRL、NeurIPS、ICML、ICLR、MICCAI、SIGGRAPH、ACM MM、ACL 等学术顶会关联的官方 Workshop Challenge / Benchmark。
- **开放参赛资格**：面向社会开发者、工程师、创业者、科研人员或高校实验室开放（欢迎学生参与的开放赛事完全 OK）。

**严格排除：**
- 纯本科/中小学应试学科竞赛（如互联网+、挑战杯、蓝桥杯、全国大学生数学建模、电子设计竞赛、计算机设计大赛等）。
- 仅限全日制在校生 / 高中生 / 单个校园社团内部参赛的封闭活动。
- 缺少有效官网链接、无明确交付物或虚假/营销引流页面。

---

## 2. 本地开发环境

需要 **Node.js >= 20** 和 **npm**。

```bash
git clone https://github.com/Retamonaurora/contest-list.git
cd contest-list
npm install
npm run sync
npm run dev
```

如需测试可选的 LLM 辅助 URL 解析，可复制 `.env.example` 为 `.env` 并填入你自己的兼容 API Key（切勿将 `.env` 或任何真实密钥提交到 Git）。

---

## 3. 提交新赛事的 3 种方式

### 方式 A：GitHub Issue 贴 URL（最快捷，支持手机端）
1. 打开 [新建赛事投稿 Issue](https://github.com/Retamonaurora/contest-list/issues/new?template=submit-contest.yml)。
2. 填入完整 `https://` 赛事官网链接（可选填赛道分类与备注）。
3. 维护者贴标或发起后，工作流会自动运行 `npm run add-url` 与 `npm test` 并创建 PR。

### 方式 B：本地命令行一键导入
```bash
# 先预览解析结果（不写入文件）
npm run add-url -- https://example.com/hackathon --dry-run

# 确认无误后正式写入并同步全量数据
npm run add-url -- https://example.com/hackathon --category=ai-llm
```

### 方式 C：直接编辑种子数据提 PR
- 企业/社区挑战赛：`data/seed-contests.json`
- 顶会 Workshop 科研挑战赛：`data/seed-research.json`（需包含 `boardType: "research"`、`venue`、`ccfTier`、`researchArea`、`paperOpportunity`、`datasetBenchmark`、`computeTier` 与 `repoUrl`）

修改后请运行 `npm run sync`，自动校验 Schema 并同步生成 `data/contests.json` 和 `public/data/contests.json`。

---

## 4. 新增数据源采集器

所有采集器位于 `scripts/collectors/`，实现统一的 `CollectorResult` 接口：

1. 在 `scripts/collectors/` 下新建采集模块（或扩展 `domestic.ts`），使用带 `AbortController` 超时的公开 HTTP/JSON 接口。
2. 对抓取到的每条记录调用 `src/shared/schema.ts` 中的 `isStudentOnlyContest(...)` 过滤纯高校/学生专属赛事，并准确统计 `fetchedCount` / `acceptedCount` / `filteredOutCount`。
3. 网络超时或目标接口变更时必须优雅降级返回 `{ status: 'fallback', items: [], note }`，不得导致整条 `npm run sync` 崩溃。
4. 在 `scripts/sync.ts` 中注册新采集器，并在 `scripts/__tests__/pipeline.test.ts` 中补充离线确定性单元测试。

---

## 5. 提交规范与 PR 必检项

推荐使用 Conventional Commits 风格：
- `feat(ui): ...` / `feat(pipeline): ...`
- `fix(schema): ...`
- `chore(data): ...`
- `docs: ...`
- `test: ...`

提交 PR 前，请务必在本地确认以下 3 条命令全部通过（零报错）：

```bash
npm run typecheck
npm test
npm run build
```

若修改了种子数据或采集脚本，请一并执行：

```bash
npm run sync
```
