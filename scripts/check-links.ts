import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  daysUntilDeadline,
  type Contest,
  type ContestsDataset,
} from '../src/shared/schema';
import type { FetchLike } from './collectors/types';
import { DEFAULT_USER_AGENT } from './collectors/utils';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const DEFAULT_DATA_PATH = path.join(PROJECT_ROOT, 'data', 'contests.json');

export type LinkHealthStatus = 'ok' | 'protected' | 'broken';

export interface LinkCheckTarget {
  contestId: string;
  contestTitle: string;
  field: 'url' | 'repoUrl';
  url: string;
}

export interface LinkCheckResult extends LinkCheckTarget {
  status: LinkHealthStatus;
  httpStatus?: number;
  note?: string;
  elapsedMs: number;
}

export interface StaleContestItem {
  id: string;
  title: string;
  submissionDeadline: string;
  daysPastDeadline: number;
}

export interface LinkCheckReport {
  checkedAt: string;
  totalLinks: number;
  okCount: number;
  protectedCount: number;
  brokenCount: number;
  staleCount: number;
  results: LinkCheckResult[];
  staleContests: StaleContestItem[];
}

export interface CheckLinksCliArgs {
  dataPath: string;
  markdownPath?: string;
  strict: boolean;
  concurrency: number;
  timeoutMs: number;
}

export function parseCheckLinksArgs(argv: string[]): CheckLinksCliArgs {
  let dataPath = DEFAULT_DATA_PATH;
  let markdownPath: string | undefined;
  let strict = false;
  let concurrency = 6;
  let timeoutMs = 8000;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--strict') {
      strict = true;
    } else if (arg === '--markdown' && argv[i + 1]) {
      markdownPath = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--markdown=')) {
      markdownPath = arg.slice('--markdown='.length);
    } else if (arg === '--data' && argv[i + 1]) {
      dataPath = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--data=')) {
      dataPath = path.resolve(arg.slice('--data='.length));
    } else if (arg.startsWith('--concurrency=')) {
      const n = Number(arg.slice('--concurrency='.length));
      if (Number.isInteger(n) && n >= 1 && n <= 20) concurrency = n;
    } else if (arg.startsWith('--timeout=')) {
      const n = Number(arg.slice('--timeout='.length));
      if (Number.isFinite(n) && n >= 1000 && n <= 30000) timeoutMs = n;
    }
  }

  return { dataPath, markdownPath, strict, concurrency, timeoutMs };
}

export function classifyHttpStatus(httpStatus: number): LinkHealthStatus {
  if (httpStatus >= 200 && httpStatus < 400) {
    return 'ok';
  }
  if (httpStatus === 401 || httpStatus === 403 || httpStatus === 429) {
    return 'protected';
  }
  return 'broken';
}

async function fetchStatusOnce(
  url: string,
  method: 'HEAD' | 'GET',
  timeoutMs: number,
  fetchImpl: FetchLike,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': DEFAULT_USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function checkSingleLink(
  target: LinkCheckTarget,
  options: { timeoutMs?: number; fetchImpl?: FetchLike } = {},
): Promise<LinkCheckResult> {
  const timeoutMs = options.timeoutMs ?? 8000;
  const fetchImpl: FetchLike = options.fetchImpl ?? fetch;
  const startedAt = Date.now();

  try {
    let res = await fetchStatusOnce(target.url, 'HEAD', timeoutMs, fetchImpl);

    // Some servers reject HEAD with 403/405/501; fall back to GET to verify real accessibility
    if (res.status === 405 || res.status === 403 || res.status === 501) {
      try {
        res = await fetchStatusOnce(target.url, 'GET', timeoutMs, fetchImpl);
        // Drain/cancel body to avoid holding sockets open
        res.body?.cancel().catch(() => {});
      } catch {
        // Keep original HEAD response if GET fallback errors
      }
    }

    const status = classifyHttpStatus(res.status);
    return {
      ...target,
      status,
      httpStatus: res.status,
      note:
        status === 'protected'
          ? `HTTP ${res.status}（站点防护/限流，非死链）`
          : status === 'broken'
            ? `HTTP ${res.status}`
            : undefined,
      elapsedMs: Date.now() - startedAt,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ...target,
      status: 'broken',
      note: isAbort ? `Timeout (${timeoutMs}ms)` : msg,
      elapsedMs: Date.now() - startedAt,
    };
  }
}

export async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  const runWorker = async () => {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await worker(items[idx]);
    }
  };

  const poolSize = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(Array.from({ length: poolSize }, () => runWorker()));
  return results;
}

export function collectLinkTargets(contests: Contest[]): LinkCheckTarget[] {
  const targets: LinkCheckTarget[] = [];
  for (const contest of contests) {
    if (contest.url) {
      targets.push({
        contestId: contest.id,
        contestTitle: contest.title,
        field: 'url',
        url: contest.url,
      });
    }
    if (contest.repoUrl) {
      targets.push({
        contestId: contest.id,
        contestTitle: contest.title,
        field: 'repoUrl',
        url: contest.repoUrl,
      });
    }
  }
  return targets;
}

export function findStaleContests(
  contests: Contest[],
  now: Date = new Date(),
  staleThresholdDays = 30,
): StaleContestItem[] {
  const stale: StaleContestItem[] = [];
  for (const contest of contests) {
    const daysLeft = daysUntilDeadline(contest.submissionDeadline, now);
    if (Number.isFinite(daysLeft) && daysLeft < -staleThresholdDays) {
      stale.push({
        id: contest.id,
        title: contest.title,
        submissionDeadline: contest.submissionDeadline,
        daysPastDeadline: Math.abs(daysLeft),
      });
    }
  }
  stale.sort((a, b) => b.daysPastDeadline - a.daysPastDeadline);
  return stale;
}

export async function checkDatasetLinks(
  dataset: ContestsDataset,
  options: {
    concurrency?: number;
    timeoutMs?: number;
    fetchImpl?: FetchLike;
    now?: Date;
  } = {},
): Promise<LinkCheckReport> {
  const now = options.now ?? new Date();
  const targets = collectLinkTargets(dataset.contests);
  const results = await runWithConcurrency(
    targets,
    options.concurrency ?? 6,
    (target) =>
      checkSingleLink(target, {
        timeoutMs: options.timeoutMs ?? 8000,
        fetchImpl: options.fetchImpl,
      }),
  );

  const okCount = results.filter((r) => r.status === 'ok').length;
  const protectedCount = results.filter((r) => r.status === 'protected').length;
  const brokenCount = results.filter((r) => r.status === 'broken').length;
  const staleContests = findStaleContests(dataset.contests, now, 30);

  return {
    checkedAt: now.toISOString(),
    totalLinks: results.length,
    okCount,
    protectedCount,
    brokenCount,
    staleCount: staleContests.length,
    results,
    staleContests,
  };
}

export function formatMarkdownReport(report: LinkCheckReport): string {
  const lines: string[] = [
    '# 赛脉 HackRadar · 链接与赛程健康巡检报告',
    '',
    `- **巡检时间**：\`${report.checkedAt}\``,
    `- **检查链接总数**：\`${report.totalLinks}\`（正常 \`${report.okCount}\` · 防护/限流 \`${report.protectedCount}\` · 疑似失效 \`${report.brokenCount}\`）`,
    `- **过期超 30 天赛事**：\`${report.staleCount}\``,
    '',
    '| 维度 | 数量 | 说明 |',
    '| --- | ---: | --- |',
    `| ✅ 正常 (2xx/3xx) | ${report.okCount} | 官网或代码仓库直接可访问 |`,
    `| 🛡️ 防护/限流 (401/403/429) | ${report.protectedCount} | 目标站启用 Cloudflare/反爬，不视为死链 |`,
    `| ❌ 疑似失效 (404/5xx/超时) | ${report.brokenCount} | 建议人工复核或更新 URL |`,
    `| ⏳ 过期 > 30 天 | ${report.staleCount} | 建议归档或更新新一届赛程 |`,
    '',
  ];

  const broken = report.results.filter((r) => r.status === 'broken');
  if (broken.length > 0) {
    lines.push('## ❌ 疑似失效链接明细', '');
    lines.push('| 赛事 ID | 字段 | 状态 / 原因 | URL |');
    lines.push('| --- | --- | --- | --- |');
    for (const item of broken) {
      lines.push(
        `| \`${item.contestId}\` | \`${item.field}\` | ${item.note ?? 'Error'} | ${item.url} |`,
      );
    }
    lines.push('');
  } else {
    lines.push('## ✅ 链接巡检全部健康（无 404/5xx/超时死链）', '');
  }

  if (report.staleContests.length > 0) {
    lines.push('## ⏳ 已过期超过 30 天赛事', '');
    lines.push('| 赛事 ID | 标题 | 截止日期 | 已过天数 |');
    lines.push('| --- | --- | --- | ---: |');
    for (const item of report.staleContests) {
      lines.push(
        `| \`${item.id}\` | ${item.title} | \`${item.submissionDeadline}\` | ${item.daysPastDeadline} 天 |`,
      );
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

function printTerminalSummary(report: LinkCheckReport): void {
  console.log('\n=== 赛脉 HackRadar 链接健康巡检 (Link Health Check) ===');
  console.log(`Checked At : ${report.checkedAt}`);
  console.log(
    `Total: ${report.totalLinks} | OK: ${report.okCount} | Protected: ${report.protectedCount} | Broken: ${report.brokenCount} | Stale (>30d): ${report.staleCount}`,
  );
  console.log('-'.repeat(74));

  const broken = report.results.filter((r) => r.status === 'broken');
  if (broken.length > 0) {
    console.log('Broken / Timed-out Links:');
    for (const item of broken) {
      console.log(
        `  [BROKEN] ${item.contestId} (${item.field}): ${item.note} -> ${item.url}`,
      );
    }
  } else {
    console.log('All checked links responded cleanly (or with expected anti-bot 403/429).');
  }

  if (report.staleContests.length > 0) {
    console.log('\nStale Contests (>30d past submissionDeadline):');
    for (const item of report.staleContests) {
      console.log(
        `  [STALE]  ${item.id} (${item.submissionDeadline}, +${item.daysPastDeadline}d) — ${item.title}`,
      );
    }
  }
  console.log('');
}

const isMain =
  typeof process.argv[1] === 'string' &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  (async () => {
    const args = parseCheckLinksArgs(process.argv.slice(2));
    const raw = await readFile(args.dataPath, 'utf8');
    const dataset = JSON.parse(raw) as ContestsDataset;
    const report = await checkDatasetLinks(dataset, {
      concurrency: args.concurrency,
      timeoutMs: args.timeoutMs,
    });

    printTerminalSummary(report);

    if (args.markdownPath) {
      const outPath = path.resolve(args.markdownPath);
      await mkdir(path.dirname(outPath), { recursive: true });
      await writeFile(outPath, formatMarkdownReport(report), 'utf8');
      console.log(`Markdown report written -> ${outPath}`);
    }

    if (args.strict && report.brokenCount > 0) {
      process.exitCode = 1;
    }
  })().catch((err) => {
    console.error('[check-links] Error:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
}
