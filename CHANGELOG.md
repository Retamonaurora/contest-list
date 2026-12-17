# Changelog

All notable changes to **赛脉 · HackRadar** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-17

### Added
- **Dual-Track Contest Intelligence (97+ Curated & Live-Synced Entries)**:
  - **赛事大厅 (73 entries)**: Enterprise & open-community challenges across 6 tracks (`黑客松`, `鸿蒙/生态`, `AI/大模型`, `云与开源`, `硬件/物联网`, `安全/Web3`) with strict pure-undergraduate discipline-exam exclusion (`isStudentOnlyContest`).
  - **顶会 Workshop 科研板 (24 entries)**: Dedicated graduate/PhD top-conference challenges (CVPR / ICCV / ECCV / ICRA / IROS / CoRL / NeurIPS / ICLR / MICCAI / SIGGRAPH / ACM MM / ACL) featuring venue & CCF tier tags, paper publication opportunities, datasets/benchmarks, compute requirements, and verified `repoUrl` baseline/leaderboard links.
- **7 Integrated Command Modules**:
  - `赛事大厅`, `顶会 Workshop`, `热度动态` (community pulse + collector health monitor), `社区榜单` (heat rankings + track density matrix + solo-friendly dark horses), `赛程雷达` (monthly deadline heatmap + 4 vertical sprint lanes), `福利资源池` (6 developer perk buckets: GPU/算力券, Token/API, 硬件/真机, 内推/指导, 孵化/曝光, 认证/证书), and `我的工作台` (3-column Kanban + cross-device JSON profile backup/restore).
- **Preprocessed Intel Detail Layer & Multi-Contest PK Compare**:
  - Intermediate detail modal (`?contest=<id>`) with keyboard `← / →` navigation, `localStorage`-persisted deliverable checklists, fit/pace recommendations, milestone timeline, and shareable text briefs.
  - Side-by-side 2–4 contest PK Compare tray & modal auto-highlighting highest prize, top heat, and lightest deliverable friction.
- **RFC 5545 `.ics` Calendar Export**:
  - Single-contest, sprint-lane batch, and personal workspace `.ics` export with built-in 3-day (`-P3D`) `VALARM` deadline reminders.
- **Architectural Chamfered Aurora HUD & 120fps Performance**:
  - 45° chamfered frosted-glass geometry paired with Dark/Light Aurora themes, `#01 棱镜脉波 (Prism Pulse)` monochrome brand identity, `content-visibility: auto`, `React.memo`, `useDeferredValue`, and 11 code-split lazy JS chunks.
- **Automated Data Pipeline, Link Health & CI/CD**:
  - Idempotent daily sync (`npm run sync`) preserving `generatedAt` when content is unchanged, zero-API-key URL importer (`npm run add-url`) with optional OpenAI-compatible enhancement, concurrent link health inspector (`npm run check-links`), Vercel deployment config (`vercel.json`), and GitHub Actions (`ci.yml`, `sync-contests.yml`, `check-links.yml`, `issue-add-url.yml`).
- **Verification**: 51 unit tests across 6 suites (`schema`, `pipeline`, `preprocess`, `ics`, `perks`, `filter`) with strict TypeScript checking.
