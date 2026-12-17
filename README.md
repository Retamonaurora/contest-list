<div align="center">

<img src="docs/assets/banner.svg" alt="HackRadar 赛脉 Banner" width="100%" />

**English** · [简体中文](README_CN.md)

A high-density, static intelligence terminal for **enterprise challenges, global hackathons, and top-conference research workshops** — engineered to eliminate undergraduate exam noise and make every event decision-ready without clicking through five external tabs.

[**Live Demo**](https://contest-list.vercel.app) · [**Submit a Contest**](https://github.com/Retamonaurora/contest-list/issues/new?template=submit-contest.yml) · [**Report Bug**](https://github.com/Retamonaurora/contest-list/issues/new?template=bug_report.yml) · [**Changelog**](CHANGELOG.md)

<br />

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FRetamonaurora%2Fcontest-list)

[![CI](https://img.shields.io/github/actions/workflow/status/Retamonaurora/contest-list/ci.yml?label=CI&style=flat-square)](https://github.com/Retamonaurora/contest-list/actions/workflows/ci.yml)
[![Daily Sync](https://img.shields.io/github/actions/workflow/status/Retamonaurora/contest-list/sync-contests.yml?label=Daily%20Sync&style=flat-square)](https://github.com/Retamonaurora/contest-list/actions/workflows/sync-contests.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-38BDF8?style=flat-square)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7%20Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](vite.config.ts)

</div>

---

## Visual Showcase

<p align="center">
  <img src="docs/assets/preview-hall.png" alt="HackRadar Contest Hall" width="100%" />
  <br />
  <sub><b>Contest Hall</b> — 45° chamfered Aurora HUD, 3–4 column density, smart <code>NEW</code> arrivals, and one-click <code>Hide Ended</code> filtering.</sub>
</p>

<table>
  <tr>
    <td align="center" width="33.3%">
      <img src="docs/assets/preview-research.png" alt="Top-Conf Workshop Research Board" width="100%" />
      <br />
      <sub><b>Top-Conf Workshops</b> — CVPR, ICCV, ECCV, ICRA, NeurIPS &amp; MICCAI tracks with paper ops &amp; compute tier.</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="docs/assets/preview-detail.png" alt="Preprocessed Contest Intel Modal" width="100%" />
      <br />
      <sub><b>Preprocessed Intel Layer</b> — Persistent deliverable checklist, <code>←/→</code> browsing, baseline repo link &amp; <code>.ics</code> export.</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="docs/assets/preview-compare.png" alt="Side-by-Side PK Compare Matrix" width="100%" />
      <br />
      <sub><b>2–4 Contest PK Matrix</b> — Auto-highlights top cash prize, peak heat score &amp; lowest deliverable friction.</sub>
    </td>
  </tr>
</table>

---

## Traditional Aggregators vs. HackRadar

| Dimension | Traditional Contest Lists | HackRadar (`赛脉`) |
| :--- | :--- | :--- |
| **Signal-to-Noise** | Flooded with undergrad exam competitions & campus-only club flyers | Strict bilingual `isStudentOnlyContest` filter keeps only open enterprise, community & grad/PhD research events |
| **Decision Speed** | Title + bare link; forces opening 5+ heavy external sites | Prize pool, countdown, perks, eligibility, deliverables & summary visible directly on every card |
| **Research Coverage** | Mixed randomly or completely absent | Dedicated **Top-Conf Workshops** board surfacing CCF tier, paper tracks, datasets, compute tier & `repoUrl` |
| **Actionability** | Static bookmarks that go stale | Interactive deliverable checklists, 2–4 contest PK matrix, RFC 5545 `.ics` (`-P3D` alarm) & JSON profile sync |
| **Maintenance Ops** | Fragile manual spreadsheets or paid SaaS backends | 100% static Vite SPA + zero-churn daily GitHub Actions sync + weekly link health audit + Issue-to-PR import |

---

## Built For

- **Enterprise & Hackathon Builders** — Scan open big-tech ecosystem challenges (Huawei HarmonyOS, ModelScope, Tencent, ByteDance, Google, AWS, NVIDIA, Cloudflare, Devpost) and spot free GPU credits, API tokens, or high-prize sprints in seconds.
- **Master's & PhD Vision / AI Researchers** — Track CVPR, ICCV, ECCV, ICRA, IROS, CoRL, NeurIPS, ICLR, SIGGRAPH, and MICCAI workshop challenges with explicit paper publication paths, benchmarks, compute requirements, and official starter repos.
- **Zero-Ops Open-Source Maintainers** — Fork, deploy to Vercel or GitHub Pages in one click, add contests from your phone via GitHub Issues, and let automated workflows keep the dataset fresh with zero database or server cost.

---

## 7 Core Modules

| Module | Live Deep Link | What It Does |
| :--- | :--- | :--- |
| **Contest Hall** | [`?tab=contests`](https://contest-list.vercel.app/?tab=contests) | Dual Card/Table views, 6 tracks, quick presets, brand filter, `Hide Ended`, smart `NEW` tags & full URL query sync. |
| **Top-Conf Workshops** | [`?tab=research`](https://contest-list.vercel.app/?tab=research) | Dedicated grad/PhD board covering 3D/SLAM, CV, Embodied Robotics, Multimodal LLM, Graphics & Medical tracks with `repoUrl` CTAs. |
| **Community Pulse** | [`?tab=pulse`](https://contest-list.vercel.app/?tab=pulse) | Active ecosystem feed, hot tech tag velocity bars, 7-day sprint radar & live collector/filter health telemetry. |
| **Rankings** | [`?tab=rankings`](https://contest-list.vercel.app/?tab=rankings) | Top 15 heat leaderboard, organizer power rankings, top cash prizes, 6-track density matrix & solo-friendly dark horses. |
| **Sprint Timeline** | [`?tab=timeline`](https://contest-list.vercel.app/?tab=timeline) | Interactive monthly deadline heatmap + 4 parallel vertical sprint lanes + one-click batch `.ics` calendar export. |
| **Perks Resource Pool** | [`?tab=perks`](https://contest-list.vercel.app/?tab=perks) | Aggregates developer perks across 6 buckets: GPU/Compute, LLM Tokens/API, Hardware/DevKits, Career/Mentorship, Incubation & Certs. |
| **Personal Workspace** | [`?tab=workspace`](https://contest-list.vercel.app/?tab=workspace) | Local 3-column Kanban (`Watching` / `Planning` / `Registered`), PK Compare tray, `.ics` export & cross-device JSON backup/restore. |

---

## Engineering Highlights

- **120fps Compositor Discipline** — Eliminated per-card GPU backdrop-blur thrashing (`75+` composited layers → `2` active glass overlays on header/modals), paired with `content-visibility: auto`, `contain: layout style paint`, `React.memo`, and `useDeferredValue` search.
- **Aggressive Code-Splitting** — Lazy-loaded all 6 secondary tabs and both modals via `React.lazy` + `Suspense` into 11 chunks, keeping the initial entry JS lean at **74.89 kB gzip**.
- **Bilingual Student-Contest Filter Engine** — Pure-TypeScript `isStudentOnlyContest` rule engine excludes undergraduate discipline exams and student-only gates while safeguarding open developer events that welcome students and top-conference research workshops.
- **SHA256 Zero-Churn Idempotent Sync** — Daily sync compares normalized `contests` payloads before writing and preserves `generatedAt` when content is unchanged, eliminating noisy empty-diff commits.
- **Zero-Backend Portability** — Browser-native RFC 5545 `.ics` generator (UTF-8-safe 75-octet line folding + `-P3D` `VALARM` reminders) and validated `hackradar-profile-v1` JSON export/import keep personal bookmarks, checklists, PK lists, and theme portable across devices.

---

## Architecture

```mermaid
flowchart LR
  S1["Curated Seeds (Industry + Research)"] --> P["Schema Validation & Student-Contest Filter"]
  S2["Live Collectors (Devpost / ModelScope / DataFountain)"] --> P
  S3["GitHub Issue Auto-PR & CLI URL Importer"] --> S1
  P --> Y["Idempotent Sync (SHA256 Zero-Churn)"]
  Y --> D["Static Dataset (data/ & public/data/contests.json)"]
  D --> UI["Code-Split Chamfered Aurora HUD SPA (Vercel / GH Pages)"]
  D --> L["Weekly Link Health Inspector (check-links)"]
```

---

## Quick Start & CLI

Requires **Node.js >= 20** and **npm**.

```bash
git clone https://github.com/Retamonaurora/contest-list.git
cd contest-list
npm install
npm run sync && npm run dev
```

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server at `http://localhost:5173` |
| `npm run sync` | Merge seeds + live collectors, filter, dedupe, validate & write idempotent dataset |
| `npm run add-url -- <url>` | Parse any contest URL heuristically (`--dry-run`, `--category=...`, `--force`) |
| `npm run check-links` | Concurrently audit contest & baseline repo URLs (`--markdown <file>`, `--strict`) |
| `npm run typecheck` | Run strict TypeScript checking across `src/` and `scripts/` |
| `npm test` | Run all Vitest unit suites (schema, pipeline, preprocess, `.ics`, perks, filter) |
| `npm run build` | Typecheck and build code-split static bundle into `dist/` |

<details>
<summary><b>Optional: Enable LLM-Enhanced URL Parsing for <code>npm run add-url</code></b></summary>

`npm run add-url` works out of the box with **zero API keys** using deterministic `cheerio` + OpenGraph + JSON-LD + regex heuristics. To optionally refine messy pages with any OpenAI-compatible model, set the variables shown in [`.env.example`](.env.example) (automatically falls back to deterministic extraction if unset or unreachable):

```bash
export OPENAI_API_KEY="your-api-key"
export OPENAI_BASE_URL="https://api.openai.com/v1"
export OPENAI_MODEL="gpt-4o-mini"

npm run add-url -- https://example.com/hackathon --dry-run
```

</details>

---

## Contest JSON Schema

<details>
<summary><b>View Example Entry (<code>src/shared/schema.ts</code>)</b></summary>

Every entry in `data/seed-contests.json` (default `boardType: "industry"`) and `data/seed-research.json` (`boardType: "research"`) is validated against `validateContest` in [`src/shared/schema.ts`](src/shared/schema.ts):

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
  "location": "Online / CVPR Workshop",
  "status": "open",
  "boardType": "research",
  "venue": "CVPR 2027",
  "ccfTier": "CCF-A",
  "researchArea": "3d-slam",
  "summary": "End-to-end autonomous driving & 3D occupancy benchmark hosted at CVPR.",
  "highlights": [
    "Covers E2E planning, world models & multi-view occupancy tracks",
    "Official baseline repos & evaluation server open worldwide"
  ],
  "paperOpportunity": "Top teams invited to CVPR Workshop Paper + Oral",
  "datasetBenchmark": "nuScenes / OpenScene / NAVSIM",
  "computeTier": "Single 24GB GPU baseline; multi-GPU for leaderboard",
  "prizeHeadline": "$60,000 USD + Workshop Oral",
  "prizeValueUsd": 60000,
  "perks": ["Official Baseline Repo", "Workshop Oral", "Cloud Credits"],
  "eligibility": "Open to global researchers, labs, and engineers",
  "teamSize": "1-6",
  "deliverables": "Leaderboard submission + Technical report + Code",
  "submissionDeadline": "2027-04-30",
  "tags": ["3D Vision", "Autonomous Driving", "Occupancy"],
  "origin": "curated",
  "updatedAt": "2026-12-17"
}
```

</details>

---

## Contributing a Contest (3 Zero-Friction Paths)

1. **GitHub Issue from Mobile / Desktop** — Open the [Submit Contest Form](https://github.com/Retamonaurora/contest-list/issues/new?template=submit-contest.yml) with any `https://` URL. Authorized maintainer submissions automatically run [`issue-add-url.yml`](.github/workflows/issue-add-url.yml), execute `npm run add-url` + `npm test`, and open a PR.
2. **One-Line CLI Import** — Run `npm run add-url -- <url> [--category=ai-llm]` locally to parse, validate, merge into `data/seed-contests.json`, and regenerate the static dataset.
3. **Direct Seed PR** — Edit `data/seed-contests.json` or `data/seed-research.json`, run `npm run sync && npm test`, and open a PR. See [CONTRIBUTING.md](CONTRIBUTING.md) for collector guidelines and PR checks.

---

## FAQ

<details>
<summary><b>Why are undergrad academic competitions (e.g. Lanqiao Cup, Math Modeling) excluded?</b></summary>

Those competitions are already heavily covered by campus portals and follow exam-style syllabi. HackRadar focuses exclusively on open engineering challenges, product hackathons, enterprise ecosystem bounties, and top-conference research workshops where builders and researchers ship real code, systems, or papers.

</details>

<details>
<summary><b>Does HackRadar require a database, backend server, or paid API keys?</b></summary>

No. The entire site is a pure static Vite SPA reading `data/contests.json`, updated automatically via GitHub Actions and cached cleanly at the edge (`vercel.json`). Bookmarks, checklists, PK lists, and themes live in `localStorage` with one-click JSON export/import.

</details>

<details>
<summary><b>How does the GitHub Pages subpath deployment work?</b></summary>

Data fetching resolves against `${import.meta.env.BASE_URL}data/contests.json`. Set `base: '/<repo-name>/'` in [`vite.config.ts`](vite.config.ts), run `npm run build`, and publish `dist/` to GitHub Pages.

</details>

<details>
<summary><b>Why do some links show as <code>protected</code> in <code>npm run check-links</code>?</b></summary>

Platforms behind Cloudflare or strict anti-bot firewalls (such as Devpost HTML pages) often return HTTP `403` or `429` to automated probes even while working normally in browsers. `check-links` classifies them separately as `protected` instead of false-positive `broken` dead links.

</details>

---

## Roadmap

- [x] Dual-track Industry (73) & Top-Conference Research Workshop (24) intelligence boards
- [x] 45° Chamfered Aurora HUD (Dark/Light) with 120fps compositor optimizations & 11 lazy chunks
- [x] Preprocessed detail checklists, 2–4 contest PK Compare, RFC 5545 `.ics` export & JSON profile sync
- [x] Idempotent daily sync, weekly link health inspector & GitHub Issue auto-PR workflow
- [ ] Live automated collectors for Kaggle, CodaBench & EvalAI public benchmark feeds
- [ ] Generated RSS / Atom feed (`public/feed.xml`) for weekly Slack, Discord & Feishu digests

---

## License & Acknowledgements

Released under the [MIT License](LICENSE) · Copyright © 2026 [Retamonaurora](https://github.com/Retamonaurora).

Built with [React](https://react.dev), [TypeScript](https://www.typescriptlang.org), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [Vitest](https://vitest.dev), [Lucide](https://lucide.dev), and [Cheerio](https://cheerio.js.org).
