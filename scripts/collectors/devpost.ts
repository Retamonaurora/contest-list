import {
  computeContestStatus,
  isStudentOnlyContest,
  validateContest,
  type Contest,
  type ContestMode,
} from '../../src/shared/schema';
import type { CollectorOptions, CollectorResult } from './types';
import {
  cleanTags,
  fetchWithTimeout,
  inferCategory,
  normalizeImageUrl,
  parseUsdFromPrizeText,
  stripHtml,
  toIsoDate,
  truncateCleanly,
} from './utils';

export const DEVPOST_DEADLINE_URL =
  'https://devpost.com/api/hackathons?status[]=open&status[]=upcoming&order_by=deadline';

export const DEVPOST_PRIZE_URL =
  'https://devpost.com/api/hackathons?status[]=open&status[]=upcoming&order_by=prize-amount';

const SCHOOL_CLUB_OR_LOW_SIGNAL_PATTERN =
  /\b(hetic|kiet|mbccet|cal\s*poly|mulearn|university|college|polytechnic|high\s*school|middle\s*school|school\s*club|student\s*(?:society|association|club|union|org)|campus|ryze\s*hacks|slay\s*hacks|hackstead|accessEDnpo)\b/i;

export function isHighSignalDevpostHackathon(
  raw: DevpostRawHackathon,
  mapped: Contest,
): boolean {
  if (raw.invite_only) return false;
  const checkText = `${mapped.title} ${mapped.organizer} ${mapped.eligibility}`;
  if (SCHOOL_CLUB_OR_LOW_SIGNAL_PATTERN.test(checkText)) {
    return false;
  }
  const registrations = raw.registrations_count ?? 0;
  if (raw.featured || raw.managed_by_devpost_badge) {
    return mapped.prizeValueUsd >= 1000 || registrations >= 200;
  }
  return mapped.prizeValueUsd >= 7500 && registrations >= 500;
}

export interface DevpostRawHackathon {
  id: number | string;
  title: string;
  displayed_location?: {
    icon?: string;
    location?: string;
  };
  open_state?: string;
  thumbnail_url?: string;
  url?: string;
  time_left_to_submission?: string;
  submission_period_dates?: string;
  themes?: Array<{ id?: number; name?: string }>;
  prize_amount?: string;
  prizes_counts?: {
    cash?: number;
    other?: number;
  };
  registrations_count?: number;
  featured?: boolean;
  organization_name?: string;
  invite_only?: boolean;
  eligibility_requirement_invite_only_description?: string | null;
  managed_by_devpost_badge?: boolean;
}

interface DevpostApiResponse {
  hackathons?: DevpostRawHackathon[];
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

export function parseDevpostPeriod(
  period: string | undefined,
  timeLeft: string | undefined,
  now: Date = new Date(),
): { startDate?: string; submissionDeadline: string } {
  const fallbackDeadline = (() => {
    if (timeLeft) {
      const daysMatch = timeLeft.match(/(\d+)\s*day/i);
      if (daysMatch) {
        const d = new Date(now.getTime() + Number(daysMatch[1]) * 86_400_000);
        return toIsoDate(d);
      }
      const hoursMatch = timeLeft.match(/(\d+)\s*hour/i);
      if (hoursMatch) {
        const d = new Date(now.getTime() + Number(hoursMatch[1]) * 3_600_000);
        return toIsoDate(d);
      }
    }
    return toIsoDate(new Date(now.getTime() + 14 * 86_400_000));
  })();

  if (!period) {
    return { submissionDeadline: fallbackDeadline };
  }

  const normalized = period.replace(/\s+/g, ' ').trim();

  // Format 1: "Nov 18, 2026 - Feb 01, 2027"
  const fullRange = normalized.match(
    /^([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})\s*-\s*([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})$/,
  );
  if (fullRange) {
    const m1 = MONTH_INDEX[fullRange[1].toLowerCase()];
    const m2 = MONTH_INDEX[fullRange[4].toLowerCase()];
    if (m1 !== undefined && m2 !== undefined) {
      return {
        startDate: toIsoDate(
          new Date(Date.UTC(Number(fullRange[3]), m1, Number(fullRange[2]))),
        ),
        submissionDeadline: toIsoDate(
          new Date(Date.UTC(Number(fullRange[6]), m2, Number(fullRange[5]))),
        ),
      };
    }
  }

  // Format 2: "Oct 27 - Dec 22, 2026"
  const sameYearDiffMonth = normalized.match(
    /^([A-Za-z]{3})\s+(\d{1,2})\s*-\s*([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})$/,
  );
  if (sameYearDiffMonth) {
    const m1 = MONTH_INDEX[sameYearDiffMonth[1].toLowerCase()];
    const m2 = MONTH_INDEX[sameYearDiffMonth[3].toLowerCase()];
    const year = Number(sameYearDiffMonth[5]);
    if (m1 !== undefined && m2 !== undefined) {
      const startYear = m1 > m2 ? year - 1 : year;
      return {
        startDate: toIsoDate(
          new Date(Date.UTC(startYear, m1, Number(sameYearDiffMonth[2]))),
        ),
        submissionDeadline: toIsoDate(
          new Date(Date.UTC(year, m2, Number(sameYearDiffMonth[4]))),
        ),
      };
    }
  }

  // Format 3: "Dec 10 - 16, 2026"
  const sameMonth = normalized.match(
    /^([A-Za-z]{3})\s+(\d{1,2})\s*-\s*(\d{1,2}),\s*(\d{4})$/,
  );
  if (sameMonth) {
    const m = MONTH_INDEX[sameMonth[1].toLowerCase()];
    const year = Number(sameMonth[4]);
    if (m !== undefined) {
      return {
        startDate: toIsoDate(
          new Date(Date.UTC(year, m, Number(sameMonth[2]))),
        ),
        submissionDeadline: toIsoDate(
          new Date(Date.UTC(year, m, Number(sameMonth[3]))),
        ),
      };
    }
  }

  // Format 4: Single date "Dec 20, 2026"
  const singleDate = normalized.match(/^([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})$/);
  if (singleDate) {
    const m = MONTH_INDEX[singleDate[1].toLowerCase()];
    if (m !== undefined) {
      const iso = toIsoDate(
        new Date(Date.UTC(Number(singleDate[3]), m, Number(singleDate[2]))),
      );
      return { submissionDeadline: iso };
    }
  }

  return { submissionDeadline: fallbackDeadline };
}

function mapDevpostMode(locationRaw?: string): { mode: ContestMode; location: string } {
  const loc = (locationRaw || '').trim();
  if (!loc || /^online$/i.test(loc)) {
    return { mode: 'online', location: '线上' };
  }
  if (/online|hybrid|virtual/i.test(loc)) {
    return { mode: 'hybrid', location: loc };
  }
  return { mode: 'offline', location: loc };
}

function formatDevpostPrize(
  prizeHtml: string | undefined,
  prizesCounts?: { cash?: number; other?: number },
): { prizeHeadline: string; prizeValueUsd: number } {
  const clean = stripHtml(prizeHtml || '')
    .replace(/([$¥￥€])\s+(?=\d)/g, '$1')
    .replace(/\$CAD\s+(?=\d)/i, 'CAD $');
  const usd = parseUsdFromPrizeText(clean);

  if (usd > 0) {
    const normalizedHeadline = clean.replace(/\s+/g, ' ').trim();
    const cashLabel = normalizedHeadline.includes('$')
      ? `${normalizedHeadline} 奖金池`
      : `$${usd.toLocaleString('en-US')} USD`;
    return { prizeHeadline: cashLabel, prizeValueUsd: usd };
  }

  const otherCount = prizesCounts?.other ?? 0;
  if (otherCount > 0) {
    return {
      prizeHeadline: `${otherCount} 项实物/云资源奖品（非现金）`,
      prizeValueUsd: 0,
    };
  }
  return { prizeHeadline: '社区荣誉与官方资源奖励', prizeValueUsd: 0 };
}

export function mapDevpostItemToContest(
  raw: DevpostRawHackathon,
  now: Date = new Date(),
): Contest | null {
  const title = stripHtml(raw.title || '');
  const url = (raw.url || '').trim();
  if (!title || !/^https?:\/\//i.test(url)) {
    return null;
  }

  const organizer =
    stripHtml(raw.organization_name || '') || 'Devpost Global Community';
  const themes = (raw.themes || [])
    .map((t) => stripHtml(t.name || ''))
    .filter(Boolean);
  const { mode, location } = mapDevpostMode(raw.displayed_location?.location);
  const { startDate, submissionDeadline } = parseDevpostPeriod(
    raw.submission_period_dates,
    raw.time_left_to_submission,
    now,
  );
  const { prizeHeadline, prizeValueUsd } = formatDevpostPrize(
    raw.prize_amount,
    raw.prizes_counts,
  );
  const category = inferCategory(`${title} ${organizer} ${themes.join(' ')}`, themes);
  const registrations = raw.registrations_count ?? 0;

  const themeText = themes.length > 0 ? themes.slice(0, 3).join(' / ') : '全栈与创新应用';
  const summary = truncateCleanly(
    `${organizer} 主办全球公开黑客松，聚焦 ${themeText}，面向开发者征集可运行原型与开源作品。`,
    72,
  );

  const highlights: string[] = [
    `赛道主题：${themeText}`,
    registrations > 0
      ? `全球 ${registrations.toLocaleString('en-US')} 人已报名${raw.managed_by_devpost_badge ? ' · Devpost 官方托管' : ''}`
      : '面向全球开发者公开开放，远程即可提交',
  ];

  const perks: string[] = [];
  if (prizeValueUsd > 0) perks.push('现金奖金');
  if ((raw.prizes_counts?.other ?? 0) > 0) perks.push('实物/算力资源奖');
  if (raw.featured || raw.managed_by_devpost_badge) perks.push('官方重点推荐');
  if (perks.length === 0) perks.push('国际作品集背书');

  const tags = cleanTags([
    ...themes,
    mode === 'online' ? 'Global Online' : 'Hackathon',
    'Devpost',
  ]);

  const mappedStatus = computeContestStatus(
    {
      startDate,
      submissionDeadline,
      status: raw.open_state === 'upcoming' ? 'upcoming' : 'open',
    },
    now,
  );

  const coverImage = normalizeImageUrl(raw.thumbnail_url);
  const participantsCount =
    typeof raw.registrations_count === 'number' &&
    Number.isFinite(raw.registrations_count) &&
    raw.registrations_count > 0
      ? Math.round(raw.registrations_count)
      : undefined;

  const contest: Contest = {
    id: `devpost-${String(raw.id).replace(/[^a-zA-Z0-9_-]/g, '')}`,
    title,
    organizer,
    platform: 'Devpost',
    url,
    ...(coverImage ? { coverImage } : {}),
    ...(participantsCount !== undefined ? { participantsCount } : {}),
    category,
    region: 'global',
    mode,
    location,
    status: mappedStatus,
    summary,
    highlights,
    prizeHeadline,
    prizeValueUsd,
    perks,
    eligibility: raw.eligibility_requirement_invite_only_description
      ? stripHtml(raw.eligibility_requirement_invite_only_description)
      : '全球开发者公开可报（不限职业与学历，具体条款见 Devpost 规则页）',
    teamSize: '1-4人（支持个人或组队）',
    deliverables: '可运行项目 Demo + 源码仓库 + 英文项目说明与演示视频',
    submissionDeadline,
    ...(startDate ? { startDate } : {}),
    tags,
    origin: 'auto-sync',
    updatedAt: toIsoDate(now),
  };

  return contest;
}

async function fetchDevpostPage(
  url: string,
  options: CollectorOptions,
): Promise<{ ok: boolean; items: DevpostRawHackathon[]; error?: string }> {
  try {
    const res = await fetchWithTimeout(url, {
      timeoutMs: options.timeoutMs ?? 10000,
      fetchImpl: options.fetchImpl,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { ok: false, items: [], error: `HTTP ${res.status}` };
    }
    const json = (await res.json()) as DevpostApiResponse;
    if (!Array.isArray(json.hackathons)) {
      return { ok: false, items: [], error: 'Unexpected Devpost JSON payload' };
    }
    return { ok: true, items: json.hackathons };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, items: [], error: msg };
  }
}

export async function collectDevpostContests(
  options: CollectorOptions = {},
): Promise<CollectorResult> {
  const now = options.now ?? new Date();
  const [deadlineRes, prizeRes] = await Promise.all([
    fetchDevpostPage(DEVPOST_DEADLINE_URL, options),
    fetchDevpostPage(DEVPOST_PRIZE_URL, options),
  ]);

  if (!deadlineRes.ok && !prizeRes.ok) {
    return {
      name: 'Devpost Global',
      status: 'fallback',
      fetchedCount: 0,
      acceptedCount: 0,
      filteredOutCount: 0,
      items: [],
      note: `Devpost API 不可用 (${deadlineRes.error || prizeRes.error})，已降级保留精选数据`,
    };
  }

  // Merge and dedupe raw items by Devpost ID
  const rawById = new Map<string, DevpostRawHackathon>();
  for (const item of [...prizeRes.items, ...deadlineRes.items]) {
    const key = String(item.id);
    if (!rawById.has(key)) {
      rawById.set(key, item);
    }
  }

  const rawItems = Array.from(rawById.values());
  let filteredOutCount = 0;
  const candidates: Array<{ contest: Contest; score: number }> = [];

  for (const raw of rawItems) {
    if (raw.invite_only) {
      filteredOutCount += 1;
      continue;
    }

    const mapped = mapDevpostItemToContest(raw, now);
    if (!mapped) {
      filteredOutCount += 1;
      continue;
    }

    const studentCheck = isStudentOnlyContest({
      title: mapped.title,
      organizer: mapped.organizer,
      eligibility: mapped.eligibility,
      summary: mapped.summary,
      tags: mapped.tags,
    });
    if (studentCheck.excluded) {
      filteredOutCount += 1;
      continue;
    }

    // Enterprise & high-signal gate: drop school clubs, low-prize/unfeatured hobby hacks
    if (!isHighSignalDevpostHackathon(raw, mapped)) {
      filteredOutCount += 1;
      continue;
    }

    const registrations = raw.registrations_count ?? 0;

    const validation = validateContest(mapped);
    if (!validation.valid || !validation.contest) {
      filteredOutCount += 1;
      continue;
    }

    const score =
      (raw.featured ? 1_000_000 : 0) +
      (raw.managed_by_devpost_badge ? 50_000 : 0) +
      mapped.prizeValueUsd * 5 +
      registrations;

    candidates.push({ contest: validation.contest, score });
  }

  candidates.sort((a, b) => b.score - a.score);
  const selected = candidates.slice(0, 16).map((c) => c.contest);
  const droppedForCap = Math.max(0, candidates.length - selected.length);
  filteredOutCount += droppedForCap;

  const status = deadlineRes.ok && prizeRes.ok ? 'ok' : 'partial';
  const note =
    status === 'ok'
      ? `已同步 Devpost 公开高价值黑客松（收录 ${selected.length} 项）`
      : `部分 Devpost 列表成功（${deadlineRes.error || prizeRes.error}）`;

  return {
    name: 'Devpost Global',
    status,
    fetchedCount: rawItems.length,
    acceptedCount: selected.length,
    filteredOutCount,
    items: selected,
    note,
  };
}
