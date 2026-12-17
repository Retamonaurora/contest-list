import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  computeContestStatus,
  daysUntilDeadline,
  dedupeKey,
  inferBrandKey,
  isStudentOnlyContest,
  normalizeUrl,
  validateContest,
  validateDataset,
  type Contest,
  type ContestsDataset,
} from '../src/shared/schema';
import { collectDevpostContests } from './collectors/devpost';
import { collectDomesticContests } from './collectors/domestic';
import type { CollectorOptions, CollectorResult } from './collectors/types';
import { toIsoDate } from './collectors/utils';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PROJECT_ROOT = path.resolve(__dirname, '..');

export const SEED_PATH = path.join(PROJECT_ROOT, 'data', 'seed-contests.json');
export const RESEARCH_SEED_PATH = path.join(
  PROJECT_ROOT,
  'data',
  'seed-research.json',
);
export const DATA_OUT_PATH = path.join(PROJECT_ROOT, 'data', 'contests.json');
export const PUBLIC_OUT_PATH = path.join(
  PROJECT_ROOT,
  'public',
  'data',
  'contests.json',
);

const STATUS_PRIORITY: Record<Contest['status'], number> = {
  open: 0,
  upcoming: 1,
  judging: 2,
  ended: 3,
};

function normalizeUrlKey(url: string): string {
  return normalizeUrl(url) || url.trim().toLowerCase();
}

function normalizeTitleKey(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\s\-_·•/\\|,:;()（）【】[\]「」『』《》"'“”‘’]+/g, '')
    .trim();
}

function isCuratedPriority(origin: Contest['origin']): boolean {
  return origin === 'curated' || origin === 'url-import';
}

const FLAGSHIP_BRAND_KEYS = new Set([
  'huawei',
  'harmonyos',
  'alibaba',
  'modelscope',
  'tencent',
  'bytedance',
  'baidu',
  'ant',
  'xiaomi',
  'oppo',
  'vivo',
  'iflytek',
  'zhipu',
  'google',
  'aws',
  'microsoft',
  'nvidia',
  'github',
  'cloudflare',
  'anthropic',
  'huggingface',
  'meta',
  'atlassian',
  'twilio',
  'ethglobal',
  'solana',
  'linux',
  'cvpr',
  'iccv',
  'eccv',
  'neurips',
  'icml',
  'iclr',
  'icra',
  'iros',
  'corl',
  'siggraph',
  'miccai',
  'acmmm',
  'acl',
  'kaggle',
  'opendrivelab',
]);

function stableTieBreaker(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash % 3;
}

/**
 * Deterministic 55-99 community heat score computed transparently from observable signals:
 * prize tier, real API participant count (when available), active urgency, flagship tier, and visual richness.
 */
export function computeHeatScore(contest: Contest, now: Date = new Date()): number {
  let score = 56;

  // 1. Prize value tier (or academic venue prestige for research challenges)
  if (contest.prizeValueUsd >= 100_000) score += 16;
  else if (contest.prizeValueUsd >= 30_000) score += 13;
  else if (contest.prizeValueUsd >= 10_000) score += 10;
  else if (contest.prizeValueUsd >= 3_000) score += 7;
  else if (contest.prizeValueUsd > 0) score += 4;
  else if (/(算力|GPU|云|硬件|孵化|投资|奖池)/i.test(`${contest.prizeHeadline} ${contest.perks.join(' ')}`)) {
    score += 3;
  }

  if (contest.boardType === 'research') {
    if (contest.ccfTier === 'CCF-A') score += 9;
    else if (contest.ccfTier === 'Top-Conf') score += 7;
    else if (contest.ccfTier === 'CCF-B') score += 5;
    else if (contest.ccfTier === 'Benchmark') score += 4;
    if (contest.paperOpportunity) score += 4;
  }

  // 2. Real participant scale (only when present from real API)
  const participants = contest.participantsCount ?? 0;
  if (participants >= 5_000) score += 10;
  else if (participants >= 1_000) score += 7;
  else if (participants >= 300) score += 4;
  else if (participants >= 50) score += 2;

  // 3. Status & deadline urgency
  const daysLeft = daysUntilDeadline(contest.submissionDeadline, now);
  if (contest.status === 'open') {
    if (Number.isFinite(daysLeft) && daysLeft >= 0 && daysLeft <= 7) score += 9;
    else if (Number.isFinite(daysLeft) && daysLeft <= 30) score += 6;
    else score += 4;
  } else if (contest.status === 'upcoming') {
    score += 3;
  } else if (contest.status === 'judging') {
    score += 2;
  } else {
    score -= 4;
  }

  // 4. Flagship enterprise / ecosystem authority
  const brandKey = contest.brandKey || inferBrandKey(contest);
  if (FLAGSHIP_BRAND_KEYS.has(brandKey)) {
    score += 7;
  } else if (brandKey && brandKey !== 'generic') {
    score += 4;
  }

  // 5. Curated richness & visual assets
  if (contest.origin === 'curated') score += 3;
  if (contest.coverImage) score += 2;

  score += stableTieBreaker(contest.id);

  return Math.max(55, Math.min(99, Math.round(score)));
}

function enrichContestMetadata(contest: Contest, now: Date): Contest {
  const brandKey = contest.brandKey || inferBrandKey(contest);
  const withBrand: Contest = {
    ...contest,
    brandKey,
  };
  const heatScore = computeHeatScore(withBrand, now);
  return {
    ...withBrand,
    heatScore,
  };
}

function mergeSinglePair(existing: Contest, incoming: Contest, now: Date): Contest {
  const existingPreferred = isCuratedPriority(existing.origin);
  const incomingPreferred = isCuratedPriority(incoming.origin);

  // If existing is curated/url-import and incoming is auto-sync, keep rich curated metadata
  // while gently refreshing fresher dates, cover image, logo, or real participant counts.
  if (existingPreferred && !incomingPreferred) {
    const fresherDeadline =
      incoming.submissionDeadline > existing.submissionDeadline
        ? incoming.submissionDeadline
        : existing.submissionDeadline;
    const fresherStart = existing.startDate ?? incoming.startDate;
    const coverImage = existing.coverImage ?? incoming.coverImage;
    const organizerLogo = existing.organizerLogo ?? incoming.organizerLogo;
    const participantsCount = existing.participantsCount ?? incoming.participantsCount;
    const repoUrl = existing.repoUrl ?? incoming.repoUrl;
    const hasFreshUpdate =
      fresherDeadline !== existing.submissionDeadline ||
      fresherStart !== existing.startDate ||
      coverImage !== existing.coverImage ||
      organizerLogo !== existing.organizerLogo ||
      participantsCount !== existing.participantsCount ||
      repoUrl !== existing.repoUrl;
    const merged: Contest = {
      ...existing,
      ...(coverImage ? { coverImage } : {}),
      ...(organizerLogo ? { organizerLogo } : {}),
      ...(participantsCount !== undefined ? { participantsCount } : {}),
      ...(repoUrl ? { repoUrl } : {}),
      submissionDeadline: fresherDeadline,
      ...(fresherStart ? { startDate: fresherStart } : {}),
      updatedAt: hasFreshUpdate ? toIsoDate(now) : existing.updatedAt,
    };
    merged.status = computeContestStatus(
      {
        startDate: merged.startDate,
        submissionDeadline: merged.submissionDeadline,
        status: existing.status,
      },
      now,
    );
    return merged;
  }

  // If incoming is curated/url-import and existing is auto-sync, prefer incoming curated item
  if (incomingPreferred && !existingPreferred) {
    return mergeSinglePair(incoming, existing, now);
  }

  // Same priority tier: prefer richer summary/highlights or higher prize value
  const existingRichness =
    existing.summary.length +
    existing.highlights.join('').length +
    (existing.prizeValueUsd > 0 ? 50 : 0);
  const incomingRichness =
    incoming.summary.length +
    incoming.highlights.join('').length +
    (incoming.prizeValueUsd > 0 ? 50 : 0);

  return incomingRichness > existingRichness ? incoming : existing;
}

export interface MergeResult {
  contests: Contest[];
  seedStats: {
    fetchedCount: number;
    acceptedCount: number;
    filteredOutCount: number;
  };
  researchStats: {
    fetchedCount: number;
    acceptedCount: number;
    filteredOutCount: number;
  };
  duplicateMergedCount: number;
}

export function mergeContests(
  seedItems: unknown[],
  scrapedItems: Contest[],
  now: Date = new Date(),
  researchSeedItems: unknown[] = [],
): MergeResult {
  const byKey = new Map<string, Contest>();
  const urlToKey = new Map<string, string>();
  const titleToKey = new Map<string, string>();
  let seedAccepted = 0;
  let seedFiltered = 0;
  let researchAccepted = 0;
  let researchFiltered = 0;
  let duplicateMergedCount = 0;

  const upsert = (contest: Contest) => {
    const dKey = dedupeKey(contest);
    const uKey = normalizeUrlKey(contest.url);
    const tKey = normalizeTitleKey(contest.title);
    const existingKey = byKey.has(dKey)
      ? dKey
      : urlToKey.has(uKey)
        ? urlToKey.get(uKey)!
        : tKey.length >= 6 && titleToKey.has(tKey)
          ? titleToKey.get(tKey)!
          : undefined;

    if (existingKey) {
      const existing = byKey.get(existingKey)!;
      const merged = mergeSinglePair(existing, contest, now);
      byKey.set(existingKey, merged);
      urlToKey.set(normalizeUrlKey(merged.url), existingKey);
      const mergedTitleKey = normalizeTitleKey(merged.title);
      if (mergedTitleKey.length >= 6) {
        titleToKey.set(mergedTitleKey, existingKey);
      }
      duplicateMergedCount += 1;
    } else {
      byKey.set(dKey, contest);
      urlToKey.set(uKey, dKey);
      if (tKey.length >= 6) {
        titleToKey.set(tKey, dKey);
      }
    }
  };

  // 1. Normalize, filter, and validate curated / url-import seed items
  for (const raw of seedItems) {
    const validated = validateContest(raw);
    if (!validated.valid || !validated.contest) {
      seedFiltered += 1;
      continue;
    }
    const item = validated.contest;
    const studentCheck = isStudentOnlyContest({
      title: item.title,
      organizer: item.organizer,
      eligibility: item.eligibility,
      summary: item.summary,
      tags: item.tags,
    });
    if (studentCheck.excluded) {
      seedFiltered += 1;
      continue;
    }

    const normalized: Contest = {
      ...item,
      boardType: item.boardType ?? 'industry',
      status: computeContestStatus(
        {
          startDate: item.startDate,
          submissionDeadline: item.submissionDeadline,
          status: item.status,
        },
        now,
      ),
    };
    seedAccepted += 1;
    upsert(normalized);
  }

  // 1b. Normalize, filter, and validate dedicated academic research workshop items
  for (const raw of researchSeedItems) {
    const rawWithBoard =
      raw && typeof raw === 'object' && !Array.isArray(raw)
        ? { boardType: 'research', ...(raw as Record<string, unknown>) }
        : raw;
    const validated = validateContest(rawWithBoard);
    if (!validated.valid || !validated.contest) {
      researchFiltered += 1;
      continue;
    }
    const item = validated.contest;
    const studentCheck = isStudentOnlyContest({
      title: item.title,
      organizer: item.organizer,
      eligibility: item.eligibility,
      summary: item.summary,
      tags: item.tags,
      boardType: item.boardType ?? 'research',
      venue: item.venue,
    });
    if (studentCheck.excluded) {
      researchFiltered += 1;
      continue;
    }

    const normalized: Contest = {
      ...item,
      boardType: item.boardType ?? 'research',
      status: computeContestStatus(
        {
          startDate: item.startDate,
          submissionDeadline: item.submissionDeadline,
          status: item.status,
        },
        now,
      ),
    };
    researchAccepted += 1;
    upsert(normalized);
  }

  // 2. Normalize, filter, and merge scraped items
  for (const raw of scrapedItems) {
    const validated = validateContest(raw);
    if (!validated.valid || !validated.contest) {
      continue;
    }
    const item = validated.contest;
    const studentCheck = isStudentOnlyContest({
      title: item.title,
      organizer: item.organizer,
      eligibility: item.eligibility,
      summary: item.summary,
      tags: item.tags,
    });
    if (studentCheck.excluded) {
      continue;
    }

    const normalized: Contest = {
      ...item,
      boardType: item.boardType ?? 'industry',
      status: computeContestStatus(
        {
          startDate: item.startDate,
          submissionDeadline: item.submissionDeadline,
          status: item.status,
        },
        now,
      ),
    };
    upsert(normalized);
  }

  const seenIds = new Set<string>();
  const contests = Array.from(byKey.values())
    .sort((a, b) => {
      const statusDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
      if (statusDiff !== 0) return statusDiff;
      if (a.status === 'open' || a.status === 'upcoming') {
        const dateDiff = a.submissionDeadline.localeCompare(b.submissionDeadline);
        if (dateDiff !== 0) return dateDiff;
      } else {
        const dateDiff = b.submissionDeadline.localeCompare(a.submissionDeadline);
        if (dateDiff !== 0) return dateDiff;
      }
      if (b.prizeValueUsd !== a.prizeValueUsd) {
        return b.prizeValueUsd - a.prizeValueUsd;
      }
      return a.id.localeCompare(b.id);
    })
    .map((contest) => {
      let id = contest.id;
      let suffix = 2;
      while (seenIds.has(id)) {
        id = `${contest.id}-${suffix}`;
        suffix += 1;
      }
      seenIds.add(id);
      const withUniqueId = id === contest.id ? contest : { ...contest, id };
      return enrichContestMetadata(withUniqueId, now);
    });

  return {
    contests,
    seedStats: {
      fetchedCount: seedItems.length,
      acceptedCount: seedAccepted,
      filteredOutCount: seedFiltered,
    },
    researchStats: {
      fetchedCount: researchSeedItems.length,
      acceptedCount: researchAccepted,
      filteredOutCount: researchFiltered,
    },
    duplicateMergedCount,
  };
}

export async function readSeedContests(seedPath = SEED_PATH): Promise<unknown[]> {
  try {
    const content = await readFile(seedPath, 'utf8');
    const parsed = JSON.parse(content) as unknown;
    if (Array.isArray(parsed)) {
      return parsed;
    }
    if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray((parsed as { contests?: unknown[] }).contests)
    ) {
      return (parsed as { contests: unknown[] }).contests;
    }
    return [];
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to read seed contests at ${seedPath}: ${msg}`);
  }
}

export async function readOptionalSeedContests(
  seedPath = RESEARCH_SEED_PATH,
): Promise<unknown[]> {
  try {
    return await readSeedContests(seedPath);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/ENOENT/i.test(msg)) {
      return [];
    }
    throw err;
  }
}

export interface SyncRunOptions extends CollectorOptions {
  seedPath?: string;
  researchSeedPath?: string;
  outputPaths?: string[];
  skipRemote?: boolean;
  silent?: boolean;
}

export function resolveIdempotentDataset(
  existing: ContestsDataset | null,
  next: ContestsDataset,
): { dataset: ContestsDataset; unchanged: boolean } {
  if (!existing || !Array.isArray(existing.contests)) {
    return { dataset: next, unchanged: false };
  }

  const sameContests =
    JSON.stringify(existing.contests) === JSON.stringify(next.contests);
  if (!sameContests) {
    return { dataset: next, unchanged: false };
  }

  const sourceFingerprint = (sources: ContestsDataset['sources']) =>
    sources.map((s) => ({
      name: s.name,
      status: s.status,
      fetchedCount: s.fetchedCount,
      acceptedCount: s.acceptedCount,
      filteredOutCount: s.filteredOutCount,
    }));

  const sameSourceCounts =
    Array.isArray(existing.sources) &&
    JSON.stringify(sourceFingerprint(existing.sources)) ===
      JSON.stringify(sourceFingerprint(next.sources));

  return {
    dataset: {
      ...next,
      generatedAt: existing.generatedAt,
      sources: sameSourceCounts ? existing.sources : next.sources,
    },
    unchanged: true,
  };
}

async function readExistingDataset(
  filePath: string,
): Promise<ContestsDataset | null> {
  try {
    const raw = await readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as ContestsDataset;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.generatedAt === 'string' &&
      Array.isArray(parsed.contests)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function runSync(
  options: SyncRunOptions = {},
): Promise<ContestsDataset> {
  const now = options.now ?? new Date();
  const seedPath = options.seedPath ?? SEED_PATH;
  const researchSeedPath = options.researchSeedPath ?? RESEARCH_SEED_PATH;
  const outputPaths = options.outputPaths ?? [DATA_OUT_PATH, PUBLIC_OUT_PATH];

  const [seedRaw, researchSeedRaw, existingDataset] = await Promise.all([
    readSeedContests(seedPath),
    readOptionalSeedContests(researchSeedPath),
    outputPaths.length > 0 ? readExistingDataset(outputPaths[0]) : Promise.resolve(null),
  ]);

  let collectorResults: CollectorResult[] = [];
  if (!options.skipRemote) {
    const [devpostResult, domesticResults] = await Promise.all([
      collectDevpostContests({
        fetchImpl: options.fetchImpl,
        timeoutMs: options.timeoutMs ?? 10000,
        now,
      }).catch(
        (err): CollectorResult => ({
          name: 'Devpost Global',
          status: 'fallback',
          fetchedCount: 0,
          acceptedCount: 0,
          filteredOutCount: 0,
          items: [],
          note: `Collector error: ${err instanceof Error ? err.message : String(err)}`,
        }),
      ),
      collectDomesticContests({
        fetchImpl: options.fetchImpl,
        timeoutMs: options.timeoutMs ?? 10000,
        now,
      }).catch((err): CollectorResult[] => [
        {
          name: 'Domestic Collectors',
          status: 'fallback',
          fetchedCount: 0,
          acceptedCount: 0,
          filteredOutCount: 0,
          items: [],
          note: `Collector error: ${err instanceof Error ? err.message : String(err)}`,
        },
      ]),
    ]);

    collectorResults = [...domesticResults, devpostResult];
  }

  const scrapedItems = collectorResults.flatMap((r) => r.items);
  const { contests, seedStats, researchStats, duplicateMergedCount } = mergeContests(
    seedRaw,
    scrapedItems,
    now,
    researchSeedRaw,
  );

  const sources: ContestsDataset['sources'] = [
    {
      name: '精选种子库 (Curated Seed)',
      status: seedStats.filteredOutCount === 0 ? 'ok' : 'partial',
      fetchedCount: seedStats.fetchedCount,
      acceptedCount: seedStats.acceptedCount,
      filteredOutCount: seedStats.filteredOutCount,
      note:
        duplicateMergedCount > 0
          ? `与自动采集源合并去重 ${duplicateMergedCount} 条（优先保留精选高密度情报）`
          : '全部精选条目通过校验与非纯高校赛过滤',
    },
    {
      name: '顶会 Workshop 科研库 (Research)',
      status:
        researchStats.fetchedCount === 0
          ? 'fallback'
          : researchStats.filteredOutCount === 0
            ? 'ok'
            : 'partial',
      fetchedCount: researchStats.fetchedCount,
      acceptedCount: researchStats.acceptedCount,
      filteredOutCount: researchStats.filteredOutCount,
      note:
        researchStats.fetchedCount === 0
          ? '未检测到 data/seed-research.json，已跳过顶会科研库'
          : `已收录 ${researchStats.acceptedCount} 项顶会 Workshop 与视觉/3D/机器人科研挑战赛`,
    },
    ...collectorResults.map((r) => ({
      name: r.name,
      status: r.status,
      fetchedCount: r.fetchedCount,
      acceptedCount: r.acceptedCount,
      filteredOutCount: r.filteredOutCount,
      ...(r.note ? { note: r.note } : {}),
    })),
  ];

  const rawDataset: ContestsDataset = {
    generatedAt: now.toISOString(),
    sources,
    contests,
  };

  const { dataset, unchanged } = resolveIdempotentDataset(
    existingDataset,
    rawDataset,
  );

  const validation = validateDataset(dataset);
  if (!validation.valid) {
    throw new Error(
      `Generated ContestsDataset failed schema validation:\n${validation.errors.join('\n')}`,
    );
  }

  const serialized = `${JSON.stringify(dataset, null, 2)}\n`;
  await Promise.all(
    outputPaths.map(async (outPath) => {
      await mkdir(path.dirname(outPath), { recursive: true });
      await writeFile(outPath, serialized, 'utf8');
    }),
  );

  if (!options.silent) {
    if (unchanged) {
      console.log(
        '[sync] No contest content changes detected; preserved existing generatedAt to avoid noisy commits.',
      );
    }
    printSyncSummary(dataset, outputPaths);
  }

  return dataset;
}

function padRight(str: string, len: number): string {
  return str.length >= len ? str : `${str}${' '.repeat(len - str.length)}`;
}

export function printSyncSummary(
  dataset: ContestsDataset,
  outputPaths: string[],
): void {
  console.log('\n=== 赛讯台数据同步报告 (Contest Sync Summary) ===');
  console.log(`Generated At : ${dataset.generatedAt}`);
  console.log(
    `${padRight('Source', 30)} | ${padRight('Status', 8)} | Fetched | Accepted | Filtered`,
  );
  console.log('-'.repeat(74));
  for (const src of dataset.sources) {
    const f = String(src.fetchedCount).padStart(7);
    const a = String(src.acceptedCount).padStart(8);
    const fl = String(src.filteredOutCount).padStart(8);
    console.log(
      `${padRight(src.name, 30)} | ${padRight(src.status, 8)} | ${f} | ${a} | ${fl}`,
    );
    if (src.note) {
      console.log(`  ↳ ${src.note}`);
    }
  }
  console.log('-'.repeat(74));
  const openCount = dataset.contests.filter((c) => c.status === 'open').length;
  const upcomingCount = dataset.contests.filter(
    (c) => c.status === 'upcoming',
  ).length;
  const domesticCount = dataset.contests.filter(
    (c) => c.region === 'domestic',
  ).length;
  const globalCount = dataset.contests.filter(
    (c) => c.region === 'global',
  ).length;
  const industryCount = dataset.contests.filter(
    (c) => c.boardType !== 'research',
  ).length;
  const researchCount = dataset.contests.filter(
    (c) => c.boardType === 'research',
  ).length;
  console.log(
    `Total Contests: ${dataset.contests.length} (industry: ${industryCount}, research: ${researchCount} | open: ${openCount}, upcoming: ${upcomingCount} | domestic: ${domesticCount}, global: ${globalCount})`,
  );
  for (const outPath of outputPaths) {
    console.log(`Written -> ${outPath}`);
  }
  console.log('');
}

const isMain =
  typeof process.argv[1] === 'string' &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  runSync().catch((err) => {
    console.error('[sync] Fatal error:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
}
