import {
  inferBrandKey,
  type Contest,
  type ContestCategory,
  type ContestMode,
  type ContestRegion,
  type ContestStatus,
} from '../shared/schema';
import { getBrandMeta } from '../components/ContestVisuals';
import {
  CATEGORY_LABEL,
  CATEGORY_ORDER,
  MODE_LABEL,
  REGION_LABEL,
  formatCountdown,
  getEffectiveStatus,
  type BookmarkState,
  type CountdownDisplay,
} from './format';

export type BookmarksMap = Record<string, BookmarkState>;
export type DirectoryTab =
  | 'contests'
  | 'research'
  | 'pulse'
  | 'rankings'
  | 'timeline'
  | 'perks'
  | 'workspace';
export type QuickPreset = 'none' | 'high-prize' | 'urgent' | 'flagship' | 'global-hack';
export type StatusFilter = 'all' | 'open' | 'urgent' | 'upcoming' | 'closed';
export type SortOption = 'deadline' | 'heat' | 'prize' | 'newest';
export type ViewMode = 'cards' | 'table';

export interface FilterState {
  tab: DirectoryTab;
  contest: string | null;
  q: string;
  cat: 'all' | ContestCategory;
  brand: string; // 'all' or brandKey
  preset: QuickPreset;
  status: StatusFilter;
  region: 'all' | ContestRegion;
  mode: 'all' | ContestMode;
  sort: SortOption;
  view: ViewMode;
  saved: boolean;
  activeOnly: boolean;
}

export const DEFAULT_FILTER_STATE: FilterState = {
  tab: 'contests',
  contest: null,
  q: '',
  cat: 'all',
  brand: 'all',
  preset: 'none',
  status: 'all',
  region: 'all',
  mode: 'all',
  sort: 'deadline',
  view: 'cards',
  saved: false,
  activeOnly: false,
};

export interface EnrichedContest {
  contest: Contest;
  effectiveStatus: ContestStatus;
  countdown: CountdownDisplay;
  isUrgent: boolean;
  isNewArrival?: boolean;
  brandKey: string;
  heatScore: number;
  isFlagship: boolean;
  searchableText: string;
}

const VALID_TABS = new Set<string>([
  'contests',
  'research',
  'pulse',
  'rankings',
  'timeline',
  'perks',
  'workspace',
]);
const VALID_PRESETS = new Set<string>(['none', 'high-prize', 'urgent', 'flagship', 'global-hack']);
const VALID_CATEGORIES = new Set<string>(CATEGORY_ORDER);
const VALID_STATUS_FILTERS = new Set<string>(['all', 'open', 'urgent', 'upcoming', 'closed']);
const VALID_REGIONS = new Set<string>(['all', 'domestic', 'global']);
const VALID_MODES = new Set<string>(['all', 'online', 'offline', 'hybrid']);
const VALID_SORTS = new Set<string>(['deadline', 'heat', 'prize', 'newest']);
const VALID_VIEWS = new Set<string>(['cards', 'table']);

export function parseFiltersFromSearch(search: string): FilterState {
  const params = new URLSearchParams(search);
  const rawTab = params.get('tab') ?? 'contests';
  const rawContest = params.get('contest')?.trim() || null;
  const q = params.get('q') ?? '';
  const rawCat = params.get('cat') ?? 'all';
  const rawBrand = (params.get('brand') ?? 'all').trim().toLowerCase();
  const rawPreset = params.get('preset') ?? 'none';
  const rawStatus = params.get('status') ?? 'all';
  const rawRegion = params.get('region') ?? 'all';
  const rawMode = params.get('mode') ?? 'all';
  const rawSort = params.get('sort') ?? 'deadline';
  const rawView = params.get('view') ?? 'cards';
  const rawSaved = params.get('saved');
  const rawActiveOnly = params.get('activeOnly');

  return {
    tab: VALID_TABS.has(rawTab) ? (rawTab as DirectoryTab) : 'contests',
    contest: rawContest,
    q,
    cat: VALID_CATEGORIES.has(rawCat) ? (rawCat as ContestCategory) : 'all',
    brand: rawBrand || 'all',
    preset: VALID_PRESETS.has(rawPreset) ? (rawPreset as QuickPreset) : 'none',
    status: VALID_STATUS_FILTERS.has(rawStatus) ? (rawStatus as StatusFilter) : 'all',
    region: VALID_REGIONS.has(rawRegion) ? (rawRegion as 'all' | ContestRegion) : 'all',
    mode: VALID_MODES.has(rawMode) ? (rawMode as 'all' | ContestMode) : 'all',
    sort: VALID_SORTS.has(rawSort) ? (rawSort as SortOption) : 'deadline',
    view: VALID_VIEWS.has(rawView) ? (rawView as ViewMode) : 'cards',
    saved: rawSaved === '1' || rawSaved === 'true',
    activeOnly: rawActiveOnly === '1' || rawActiveOnly === 'true',
  };
}

export function serializeFiltersToSearch(state: FilterState): string {
  const params = new URLSearchParams();
  if (state.tab !== 'contests') params.set('tab', state.tab);
  if (state.contest) params.set('contest', state.contest);
  if (state.q.trim()) params.set('q', state.q.trim());
  if (state.cat !== 'all') params.set('cat', state.cat);
  if (state.brand !== 'all') params.set('brand', state.brand);
  if (state.preset !== 'none') params.set('preset', state.preset);
  if (state.status !== 'all') params.set('status', state.status);
  if (state.region !== 'all') params.set('region', state.region);
  if (state.mode !== 'all') params.set('mode', state.mode);
  if (state.sort !== 'deadline') params.set('sort', state.sort);
  if (state.view !== 'cards') params.set('view', state.view);
  if (state.saved) params.set('saved', '1');
  if (state.activeOnly) params.set('activeOnly', '1');
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function sanitizeBrandFilter(
  brand: string,
  items: EnrichedContest[]
): string {
  if (!brand || brand === 'all' || items.length === 0) {
    return brand || 'all';
  }
  const normalized = brand.trim().toLowerCase();
  const exists = items.some((item) => item.brandKey === normalized);
  return exists ? normalized : 'all';
}

function fallbackHeatScore(contest: Contest, isUrgent: boolean, isFlagship: boolean): number {
  let score = 62;
  if (contest.prizeValueUsd >= 100000) score += 16;
  else if (contest.prizeValueUsd >= 30000) score += 12;
  else if (contest.prizeValueUsd >= 10000) score += 8;
  else if (contest.prizeValueUsd > 0) score += 4;
  if (isFlagship) score += 8;
  if (isUrgent) score += 7;
  if (contest.participantsCount && contest.participantsCount >= 1000) score += 6;
  return Math.min(99, Math.max(55, score));
}

export function enrichContest(contest: Contest, now: Date = new Date()): EnrichedContest {
  const effectiveStatus = getEffectiveStatus(contest, now);
  const countdown = formatCountdown(contest, effectiveStatus, now);
  const brandKey = contest.brandKey || inferBrandKey(contest);
  const brandMeta = getBrandMeta(brandKey);
  const isFlagship = brandMeta.isFlagship;
  const heatScore =
    typeof contest.heatScore === 'number' && Number.isFinite(contest.heatScore)
      ? Math.round(contest.heatScore)
      : fallbackHeatScore(contest, countdown.isUrgent, isFlagship);

  const parts = [
    contest.title,
    contest.organizer,
    contest.platform,
    brandKey,
    brandMeta.label,
    contest.summary,
    ...contest.highlights,
    contest.deliverables,
    contest.eligibility,
    contest.prizeHeadline,
    ...contest.perks,
    ...contest.tags,
    contest.location ?? '',
    contest.venue ?? '',
    contest.ccfTier ?? '',
    contest.paperOpportunity ?? '',
    contest.datasetBenchmark ?? '',
    contest.computeTier ?? '',
    CATEGORY_LABEL[contest.category] ?? contest.category,
    REGION_LABEL[contest.region] ?? contest.region,
    MODE_LABEL[contest.mode] ?? contest.mode,
  ];
  return {
    contest,
    effectiveStatus,
    countdown,
    isUrgent: countdown.isUrgent,
    brandKey,
    heatScore,
    isFlagship,
    searchableText: parts.join(' ').toLowerCase(),
  };
}

function matchesPreset(item: EnrichedContest, preset: QuickPreset): boolean {
  if (preset === 'none') return true;
  if (preset === 'high-prize') {
    // >= ¥10万 (~$13,500 USD)
    return item.contest.prizeValueUsd >= 13500;
  }
  if (preset === 'urgent') {
    return item.isUrgent;
  }
  if (preset === 'flagship') {
    return item.isFlagship;
  }
  if (preset === 'global-hack') {
    return (
      item.contest.region === 'global' &&
      (item.contest.category === 'hackathon' ||
        item.contest.platform.toLowerCase().includes('devpost') ||
        item.contest.title.toLowerCase().includes('hackathon') ||
        item.contest.title.includes('黑客松'))
    );
  }
  return true;
}

function matchesNonCategoryFilters(
  item: EnrichedContest,
  filters: FilterState,
  bookmarks: BookmarksMap
): boolean {
  if (filters.saved && !bookmarks[item.contest.id]) {
    return false;
  }

  if (filters.activeOnly && item.effectiveStatus === 'ended') {
    return false;
  }

  if (filters.brand !== 'all' && item.brandKey !== filters.brand) {
    return false;
  }

  if (!matchesPreset(item, filters.preset)) {
    return false;
  }

  if (filters.status !== 'all') {
    if (filters.status === 'urgent') {
      if (!item.isUrgent) return false;
    } else if (filters.status === 'closed') {
      if (item.effectiveStatus !== 'judging' && item.effectiveStatus !== 'ended') return false;
    } else if (item.effectiveStatus !== filters.status) {
      return false;
    }
  }

  if (filters.region !== 'all' && item.contest.region !== filters.region) {
    return false;
  }

  if (filters.mode !== 'all' && item.contest.mode !== filters.mode) {
    return false;
  }

  const trimmedQuery = filters.q.trim().toLowerCase();
  if (trimmedQuery) {
    const terms = trimmedQuery.split(/\s+/).filter(Boolean);
    for (const term of terms) {
      if (!item.searchableText.includes(term)) {
        return false;
      }
    }
  }

  return true;
}

const STATUS_PRIORITY: Record<ContestStatus, number> = {
  open: 0,
  upcoming: 1,
  judging: 2,
  ended: 3,
};

function compareByDeadline(a: EnrichedContest, b: EnrichedContest): number {
  const statusDiff = STATUS_PRIORITY[a.effectiveStatus] - STATUS_PRIORITY[b.effectiveStatus];
  if (statusDiff !== 0) return statusDiff;

  if (a.effectiveStatus === 'open' || a.effectiveStatus === 'upcoming') {
    const aDays = Number.isNaN(a.countdown.daysLeft)
      ? Number.POSITIVE_INFINITY
      : a.countdown.daysLeft;
    const bDays = Number.isNaN(b.countdown.daysLeft)
      ? Number.POSITIVE_INFINITY
      : b.countdown.daysLeft;
    const daysDiff = aDays - bDays;
    if (daysDiff !== 0) return daysDiff;
    return b.heatScore - a.heatScore;
  }

  return b.contest.submissionDeadline.localeCompare(a.contest.submissionDeadline);
}

export function filterAndSortContests(
  items: EnrichedContest[],
  filters: FilterState,
  bookmarks: BookmarksMap
): EnrichedContest[] {
  const filtered = items.filter((item) => {
    if (filters.cat !== 'all' && item.contest.category !== filters.cat) {
      return false;
    }
    return matchesNonCategoryFilters(item, filters, bookmarks);
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (filters.sort === 'heat') {
      const heatDiff = b.heatScore - a.heatScore;
      if (heatDiff !== 0) return heatDiff;
      return compareByDeadline(a, b);
    }

    if (filters.sort === 'prize') {
      const prizeDiff = (b.contest.prizeValueUsd || 0) - (a.contest.prizeValueUsd || 0);
      if (prizeDiff !== 0) return prizeDiff;
      return compareByDeadline(a, b);
    }

    if (filters.sort === 'newest') {
      const updatedDiff = (b.contest.updatedAt || '').localeCompare(a.contest.updatedAt || '');
      if (updatedDiff !== 0) return updatedDiff;
      return compareByDeadline(a, b);
    }

    return compareByDeadline(a, b);
  });

  return sorted;
}

export function computeCategoryCounts(
  items: EnrichedContest[],
  filters: FilterState,
  bookmarks: BookmarksMap
): Record<'all' | ContestCategory, number> {
  const counts: Record<'all' | ContestCategory, number> = {
    all: 0,
    hackathon: 0,
    'harmony-eco': 0,
    'ai-llm': 0,
    'cloud-opensource': 0,
    'hardware-iot': 0,
    'security-web3': 0,
  };

  for (const item of items) {
    if (!matchesNonCategoryFilters(item, filters, bookmarks)) continue;
    counts.all += 1;
    counts[item.contest.category] += 1;
  }

  return counts;
}

export interface TopMetrics {
  total: number;
  openCount: number;
  urgentCount: number;
  savedCount: number;
  communityCount: number;
  avgHeat: number;
  totalPrizeUsd: number;
}

export function computeTopMetrics(
  items: EnrichedContest[],
  bookmarks: BookmarksMap
): TopMetrics {
  let openCount = 0;
  let urgentCount = 0;
  let savedCount = 0;
  let heatSum = 0;
  let totalPrizeUsd = 0;
  const communities = new Set<string>();

  for (const item of items) {
    if (item.effectiveStatus === 'open') openCount += 1;
    if (item.isUrgent) urgentCount += 1;
    if (bookmarks[item.contest.id]) savedCount += 1;
    heatSum += item.heatScore;
    totalPrizeUsd += item.contest.prizeValueUsd || 0;
    if (item.brandKey && item.brandKey !== 'generic') {
      communities.add(item.brandKey);
    }
  }

  return {
    total: items.length,
    openCount,
    urgentCount,
    savedCount,
    communityCount: communities.size,
    avgHeat: items.length > 0 ? Math.round(heatSum / items.length) : 0,
    totalPrizeUsd,
  };
}

export interface CommunityPulseStat {
  brandKey: string;
  label: string;
  shortLabel: string;
  totalCount: number;
  openCount: number;
  urgentCount: number;
  avgHeat: number;
  totalPrizeUsd: number;
  powerScore: number;
  items: EnrichedContest[];
  sampleLogo?: string;
}

export function computeCommunityStats(items: EnrichedContest[]): CommunityPulseStat[] {
  const byBrand = new Map<string, EnrichedContest[]>();
  for (const item of items) {
    const list = byBrand.get(item.brandKey) ?? [];
    list.push(item);
    byBrand.set(item.brandKey, list);
  }

  const stats: CommunityPulseStat[] = [];
  for (const [brandKey, list] of byBrand.entries()) {
    const meta = getBrandMeta(brandKey);
    const sortedItems = [...list].sort((a, b) => b.heatScore - a.heatScore);
    let openCount = 0;
    let urgentCount = 0;
    let heatSum = 0;
    let totalPrizeUsd = 0;
    let sampleLogo: string | undefined;

    for (const item of sortedItems) {
      if (item.effectiveStatus === 'open') openCount += 1;
      if (item.isUrgent) urgentCount += 1;
      heatSum += item.heatScore;
      totalPrizeUsd += item.contest.prizeValueUsd || 0;
      if (!sampleLogo && item.contest.organizerLogo) {
        sampleLogo = item.contest.organizerLogo;
      }
    }

    const avgHeat = Math.round(heatSum / sortedItems.length);
    const prizeBonus = Math.min(25, Math.round(Math.log10(Math.max(1000, totalPrizeUsd)) * 4.2));
    const powerScore = Math.round(
      sortedItems.length * 14 + openCount * 8 + avgHeat * 0.65 + prizeBonus + (meta.isFlagship ? 8 : 0)
    );

    stats.push({
      brandKey,
      label: meta.label,
      shortLabel: meta.shortLabel,
      totalCount: sortedItems.length,
      openCount,
      urgentCount,
      avgHeat,
      totalPrizeUsd,
      powerScore,
      items: sortedItems,
      sampleLogo,
    });
  }

  stats.sort((a, b) => {
    if (a.brandKey === 'generic' && b.brandKey !== 'generic') return 1;
    if (b.brandKey === 'generic' && a.brandKey !== 'generic') return -1;
    return b.powerScore - a.powerScore;
  });

  return stats;
}

export interface HotTagStat {
  tag: string;
  count: number;
  avgHeat: number;
  openCount: number;
}

const IGNORED_TAGS = new Set(['devpost', 'global online', 'modelscope', '魔搭社区', '线上']);

export function computeHotTags(items: EnrichedContest[], limit = 10): HotTagStat[] {
  const map = new Map<string, { display: string; count: number; heatSum: number; openCount: number }>();

  for (const item of items) {
    const seenInContest = new Set<string>();
    for (const rawTag of item.contest.tags) {
      const cleaned = rawTag.trim();
      const norm = cleaned.toLowerCase();
      if (!cleaned || IGNORED_TAGS.has(norm) || seenInContest.has(norm)) continue;
      seenInContest.add(norm);
      const entry = map.get(norm) ?? { display: cleaned, count: 0, heatSum: 0, openCount: 0 };
      entry.count += 1;
      entry.heatSum += item.heatScore;
      if (item.effectiveStatus === 'open') entry.openCount += 1;
      map.set(norm, entry);
    }
  }

  return Array.from(map.values())
    .map((entry) => ({
      tag: entry.display,
      count: entry.count,
      avgHeat: Math.round(entry.heatSum / entry.count),
      openCount: entry.openCount,
    }))
    .sort((a, b) => b.count * 10 + b.avgHeat - (a.count * 10 + a.avgHeat))
    .slice(0, limit);
}

export function hasNonDefaultFilters(state: FilterState): boolean {
  return (
    state.q.trim() !== '' ||
    state.cat !== 'all' ||
    state.brand !== 'all' ||
    state.preset !== 'none' ||
    state.status !== 'all' ||
    state.region !== 'all' ||
    state.mode !== 'all' ||
    state.sort !== 'deadline' ||
    state.saved ||
    state.activeOnly
  );
}
