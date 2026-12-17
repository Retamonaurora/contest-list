import { memo, useDeferredValue, useMemo, useState } from 'react';
import {
  CCF_TIER_LABELS,
  RESEARCH_AREA_LABELS,
  RESEARCH_AREA_ORDER,
  type ResearchArea,
} from '../shared/schema';
import type { BookmarksMap, EnrichedContest } from '../utils/filter';
import {
  STATUS_LABEL,
  formatFullDate,
  formatShortPrize,
  type BookmarkState,
} from '../utils/format';
import { downloadContestIcs } from '../utils/ics';
import { BookmarkSelect } from './BookmarkSelect';
import { BrandLogoBadge, ContestCoverBanner } from './ContestVisuals';
import {
  IconArrowRight,
  IconCheck,
  IconChevronDown,
  IconCode,
  IconDownload,
  IconExternalLink,
  IconFlame,
  IconGraduationCap,
  IconRotateCcw,
  IconScale,
  IconSearch,
  IconX,
} from './Icons';

interface ResearchViewProps {
  items: EnrichedContest[];
  bookmarks: BookmarksMap;
  onBookmarkChange: (contestId: string, next: BookmarkState | null) => void;
  onOpenDetail: (contestId: string) => void;
  isCompared: (id: string) => boolean;
  onToggleCompare: (id: string) => void;
  compareMaxReached: boolean;
}

type ResearchSort = 'deadline' | 'heat' | 'prize';

const AREA_ACCENTS: Record<ResearchArea, string> = {
  '3d-slam': 'from-sky-400 via-cyan-400 to-indigo-500',
  'cv-general': 'from-violet-400 via-indigo-400 to-sky-400',
  'embodied-robotics': 'from-emerald-400 via-teal-400 to-cyan-500',
  'multimodal-llm': 'from-fuchsia-400 via-violet-500 to-sky-400',
  'graphics-aigc': 'from-rose-400 via-pink-500 to-violet-500',
  'medical-sci': 'from-amber-400 via-rose-400 to-pink-500',
};

function extractVenuePrefix(venue?: string): string {
  if (!venue) return '';
  const cleaned = venue.trim();
  const match = /^(ACM\s*MM|CVPR|ICCV|ECCV|ICRA|IROS|CoRL|NeurIPS|ICLR|ICML|MICCAI|SIGGRAPH|ACL|EMNLP|AAAI|IJCAI|Kaggle)/i.exec(
    cleaned
  );
  if (match) {
    const token = match[1].replace(/\s+/g, ' ').toUpperCase();
    if (token === 'NEURIPS') return 'NeurIPS';
    if (token === 'CORL') return 'CoRL';
    if (token === 'KAGGLE') return 'Kaggle';
    return token;
  }
  return cleaned.split(/\s+/)[0] ?? cleaned;
}

export function ResearchView({
  items,
  bookmarks,
  onBookmarkChange,
  onOpenDetail,
  isCompared,
  onToggleCompare,
  compareMaxReached,
}: ResearchViewProps) {
  const [area, setArea] = useState<'all' | ResearchArea>('all');
  const [query, setQuery] = useState('');
  const [venueFilter, setVenueFilter] = useState('all');
  const [ccfAOnly, setCcfAOnly] = useState(false);
  const [paperOnly, setPaperOnly] = useState(false);
  const [sort, setSort] = useState<ResearchSort>('deadline');
  const [exported, setExported] = useState(false);

  const deferredQuery = useDeferredValue(query);

  const venueOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const prefix = extractVenuePrefix(item.contest.venue);
      if (!prefix) continue;
      counts.set(prefix, (counts.get(prefix) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [items]);

  const matchesNonArea = useMemo(() => {
    const terms = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return (item: EnrichedContest) => {
      if (venueFilter !== 'all') {
        if (extractVenuePrefix(item.contest.venue) !== venueFilter) return false;
      }
      if (ccfAOnly && item.contest.ccfTier !== 'CCF-A') return false;
      if (paperOnly && !item.contest.paperOpportunity?.trim()) return false;
      if (terms.length > 0) {
        for (const term of terms) {
          if (!item.searchableText.includes(term)) return false;
        }
      }
      return true;
    };
  }, [deferredQuery, venueFilter, ccfAOnly, paperOnly]);

  const areaCounts = useMemo(() => {
    const counts: Record<'all' | ResearchArea, number> = {
      all: 0,
      '3d-slam': 0,
      'cv-general': 0,
      'embodied-robotics': 0,
      'multimodal-llm': 0,
      'graphics-aigc': 0,
      'medical-sci': 0,
    };
    for (const item of items) {
      if (!matchesNonArea(item)) continue;
      counts.all += 1;
      if (item.contest.researchArea) {
        counts[item.contest.researchArea] += 1;
      }
    }
    return counts;
  }, [items, matchesNonArea]);

  const visibleItems = useMemo(() => {
    const filtered = items.filter((item) => {
      if (area !== 'all' && item.contest.researchArea !== area) return false;
      return matchesNonArea(item);
    });
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sort === 'heat') {
        return b.heatScore - a.heatScore || a.countdown.daysLeft - b.countdown.daysLeft;
      }
      if (sort === 'prize') {
        return (b.contest.prizeValueUsd || 0) - (a.contest.prizeValueUsd || 0) || b.heatScore - a.heatScore;
      }
      const rankStatus = (s: string) => (s === 'open' ? 0 : s === 'upcoming' ? 1 : 2);
      const sd = rankStatus(a.effectiveStatus) - rankStatus(b.effectiveStatus);
      if (sd !== 0) return sd;
      return a.countdown.daysLeft - b.countdown.daysLeft;
    });
    return sorted;
  }, [items, area, matchesNonArea, sort]);

  const hasFilters =
    area !== 'all' ||
    query.trim() !== '' ||
    venueFilter !== 'all' ||
    ccfAOnly ||
    paperOnly ||
    sort !== 'deadline';

  const resetAll = () => {
    setArea('all');
    setQuery('');
    setVenueFilter('all');
    setCcfAOnly(false);
    setPaperOnly(false);
    setSort('deadline');
  };

  const handleExportResearchIcs = () => {
    const targets = visibleItems.length > 0 ? visibleItems : items;
    const ok = downloadContestIcs(
      targets.map((x) => x.contest),
      'hackradar-research-workshops.ics',
      '赛脉 HackRadar 顶会科研挑战赛日程'
    );
    if (ok) {
      setExported(true);
      window.setTimeout(() => setExported(false), 1800);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Research Command Strip */}
      <section className="glass-panel border-t-2 border-t-sky-400/80 p-3.5 space-y-2.5">
        {/* Sub-row A: Research Area Tabs + Export */}
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full min-w-0">
            <button
              type="button"
              onClick={() => setArea('all')}
              aria-pressed={area === 'all'}
              className={`relative inline-flex items-center gap-1.5 h-[28px] px-2.5 rounded-[2px] text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                area === 'all'
                  ? 'bg-sky-500/15 text-ink border border-sky-400/50 font-semibold'
                  : 'glass-pill text-body hover:text-ink'
              }`}
            >
              <IconGraduationCap className="w-3.5 h-3.5 text-sky-400" />
              <span>全部科研赛</span>
              <span className="font-mono tabular-nums text-[10.5px]">{areaCounts.all}</span>
              {area === 'all' && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400" />
              )}
            </button>

            {RESEARCH_AREA_ORDER.map((key) => {
              const active = area === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setArea(key)}
                  aria-pressed={active}
                  className={`relative inline-flex items-center gap-1.5 h-[28px] px-2.5 rounded-[2px] text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 text-ink border border-sky-400/50 font-semibold'
                      : 'glass-pill text-body hover:text-ink'
                  }`}
                >
                  <span>{RESEARCH_AREA_LABELS[key]}</span>
                  <span className="font-mono tabular-nums text-[10.5px] text-muted">
                    {areaCounts[key]}
                  </span>
                  {active && (
                    <span
                      className={`absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r ${AREA_ACCENTS[key]}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleExportResearchIcs}
            disabled={items.length === 0}
            className={`chamfer-btn inline-flex items-center gap-1.5 h-[28px] px-3 text-[11.5px] font-semibold shrink-0 cursor-pointer transition-all ${
              exported
                ? 'badge-open'
                : 'bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white hover:brightness-110'
            }`}
          >
            {exported ? (
              <>
                <IconCheck className="w-3 h-3" />
                <span>已导出 .ics</span>
              </>
            ) : (
              <>
                <IconDownload className="w-3 h-3" />
                <span>导出科研赛程 .ics ({visibleItems.length})</span>
              </>
            )}
          </button>
        </div>

        {/* Sub-row B: Elastic Search + Venue + CCF-A + Paper + Sort */}
        <div className="flex flex-wrap items-center gap-1.5 w-full min-w-0">
          <div className="relative flex-1 min-w-[200px] max-w-full">
            <IconSearch className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜顶会（CVPR / ICRA / NeurIPS）、数据集（ScanNet++ / nuScenes）、论文机会、算力…"
              aria-label="搜索顶会科研挑战赛"
              className="glass-input w-full h-[30px] pl-8 pr-7 rounded-[2px] text-[12px] placeholder:text-slate-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清空科研搜索"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-muted hover:text-ink cursor-pointer"
              >
                <IconX className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto max-w-full min-w-0">
            <div className="relative inline-flex items-center">
              <span className="pointer-events-none absolute left-2 text-[11px] text-muted select-none">
                顶会:
              </span>
              <select
                aria-label="按顶会筛选"
                value={venueFilter}
                onChange={(e) => setVenueFilter(e.target.value)}
                className={`appearance-none h-[30px] pl-[42px] pr-6 rounded-[2px] text-[11.5px] font-medium cursor-pointer ${
                  venueFilter !== 'all' ? 'badge-upcoming' : 'glass-pill text-ink'
                }`}
              >
                <option value="all">全部顶会</option>
                {venueOptions.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.count})
                  </option>
                ))}
              </select>
              <IconChevronDown className="pointer-events-none absolute right-1.5 w-3 h-3 text-muted" />
            </div>

            <button
              type="button"
              onClick={() => setCcfAOnly((v) => !v)}
              aria-pressed={ccfAOnly}
              className={`h-[30px] px-2.5 rounded-[2px] text-[11.5px] font-semibold transition-colors cursor-pointer ${
                ccfAOnly ? 'badge-urgent' : 'glass-pill text-body hover:text-ink'
              }`}
            >
              仅看 CCF-A
            </button>

            <button
              type="button"
              onClick={() => setPaperOnly((v) => !v)}
              aria-pressed={paperOnly}
              className={`h-[30px] px-2.5 rounded-[2px] text-[11.5px] font-semibold transition-colors cursor-pointer ${
                paperOnly ? 'badge-open' : 'glass-pill text-body hover:text-ink'
              }`}
            >
              仅看可发论文
            </button>

            <div className="relative inline-flex items-center">
              <span className="pointer-events-none absolute left-2 text-[11px] text-muted select-none">
                排序:
              </span>
              <select
                aria-label="科研赛排序"
                value={sort}
                onChange={(e) => setSort(e.target.value as ResearchSort)}
                className={`appearance-none h-[30px] pl-[42px] pr-6 rounded-[2px] text-[11.5px] font-medium cursor-pointer ${
                  sort !== 'deadline' ? 'badge-upcoming' : 'glass-pill text-ink'
                }`}
              >
                <option value="deadline">截稿最近</option>
                <option value="heat">热度最高</option>
                <option value="prize">奖金最高</option>
              </select>
              <IconChevronDown className="pointer-events-none absolute right-1.5 w-3 h-3 text-muted" />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="glass-pill inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[2px] text-[11.5px] text-muted hover:text-ink cursor-pointer"
              >
                <IconRotateCcw className="w-3 h-3" />
                <span>重置</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Research Challenge Cards Grid (3-4 col chamfered) */}
      {visibleItems.length === 0 ? (
        <div className="chamfer-card">
          <div className="chamfer-card-inner p-10 text-center space-y-3">
            <h3 className="text-[15px] font-bold text-ink">没有匹配的顶会科研挑战赛</h3>
            <p className="text-[12.5px] text-muted">
              尝试放宽顶会、研究方向或 CCF-A / 可发论文筛选条件。
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="chamfer-btn inline-flex items-center gap-1.5 h-8 px-4 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white text-[12px] font-medium cursor-pointer"
              >
                <IconRotateCcw className="w-3.5 h-3.5" />
                <span>重置科研筛选</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
          {visibleItems.map((item) => (
            <ResearchCard
              key={item.contest.id}
              item={item}
              bookmark={bookmarks[item.contest.id]}
              onBookmarkChange={(next) => onBookmarkChange(item.contest.id, next)}
              onOpenDetail={onOpenDetail}
              compared={isCompared(item.contest.id)}
              compareDisabled={compareMaxReached}
              onToggleCompare={onToggleCompare}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface ResearchCardProps {
  item: EnrichedContest;
  bookmark?: BookmarkState;
  onBookmarkChange: (next: BookmarkState | null) => void;
  onOpenDetail: (contestId: string) => void;
  compared: boolean;
  compareDisabled: boolean;
  onToggleCompare: (contestId: string) => void;
}

const ResearchCard = memo(function ResearchCard({
  item,
  bookmark,
  onBookmarkChange,
  onOpenDetail,
  compared,
  compareDisabled,
  onToggleCompare,
}: ResearchCardProps) {
  const { contest, effectiveStatus, countdown, isUrgent, brandKey, heatScore } = item;
  const areaAccent = contest.researchArea
    ? AREA_ACCENTS[contest.researchArea]
    : 'from-sky-400 via-indigo-500 to-violet-500';
  const shortPrize = formatShortPrize(contest.prizeHeadline, contest.prizeValueUsd);

  return (
    <article
      onClick={() => onOpenDetail(contest.id)}
      className="chamfer-card group cursor-pointer flex flex-col"
    >
      <div className="chamfer-card-inner relative flex flex-col flex-1 overflow-hidden">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 w-2.5 h-2.5 border-t-2 border-l-2 border-sky-400/0 group-hover:border-sky-400 transition-colors"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 z-20 w-2.5 h-2.5 border-b-2 border-r-2 border-sky-400/0 group-hover:border-sky-400 transition-colors"
        />

        {/* Cover Banner with Venue + CCF-A + Countdown + Heat + Bookmark */}
        <ContestCoverBanner
          coverImage={contest.coverImage}
          brandKey={brandKey}
          category={contest.category}
          title={contest.title}
          heightClass="h-[96px]"
        >
          <div className="relative z-10 px-2.5 pt-2 flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1 min-w-0">
              {contest.venue && (
                <span className="inline-flex items-center px-1.5 py-[2px] rounded-[2px] bg-slate-950/85 border border-sky-300/45 font-mono text-[10.5px] font-bold text-sky-200 whitespace-nowrap">
                  {contest.venue}
                </span>
              )}
              {contest.ccfTier && (
                <span
                  className={`inline-flex items-center px-1.5 py-[2px] rounded-[2px] font-mono text-[10px] font-bold whitespace-nowrap ${
                    contest.ccfTier === 'CCF-A'
                      ? 'bg-rose-600/95 text-white border border-rose-300/50'
                      : 'bg-indigo-600/90 text-white border border-indigo-300/45'
                  }`}
                >
                  {contest.ccfTier}
                </span>
              )}
              {item.isNewArrival && (
                <span className="inline-flex items-center px-1.5 py-[2px] rounded-[2px] bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-mono text-[9.5px] font-extrabold shrink-0">
                  NEW
                </span>
              )}
            </div>

            <div
              className="flex items-center gap-1 pr-2 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="inline-flex items-center gap-0.5 px-1.5 py-[2px] rounded-[2px] bg-slate-950/80 border border-white/20 font-mono tabular-nums text-[10.5px] font-semibold text-amber-300">
                <IconFlame className="w-3 h-3 text-amber-400" />
                <span>{heatScore}</span>
              </span>
              <BookmarkSelect
                compact
                onCover
                value={bookmark}
                onChange={onBookmarkChange}
                contestTitle={contest.title}
              />
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-10 px-2.5 pb-2 flex items-end justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <BrandLogoBadge
                brandKey={brandKey}
                organizerLogo={contest.organizerLogo}
                size="md"
              />
              <div className="min-w-0">
                <div className="text-[11.5px] font-semibold text-white leading-tight truncate drop-shadow-sm">
                  {contest.organizer}
                </div>
                <div className="text-[10px] font-mono text-slate-200/90 leading-tight truncate">
                  {effectiveStatus === 'open' ? countdown.label : STATUS_LABEL[effectiveStatus]} · {contest.platform}
                </div>
              </div>
            </div>

            <div className="chamfer-tag shrink-0 px-2 py-0.5 bg-slate-950/85 border-l-2 border-amber-400 font-mono tabular-nums text-[11.5px] font-bold text-amber-300 max-w-[130px] truncate">
              {shortPrize}
            </div>
          </div>
        </ContestCoverBanner>

        <div className={`h-[2px] w-full bg-gradient-to-r shrink-0 ${areaAccent}`} />

        {/* Research Card Body: Title + Summary + 3 Grad/PhD Key Strips */}
        <div className="p-3 flex flex-col flex-1 gap-1.5">
          <h3 className="text-[14px] font-bold leading-[1.32] text-ink line-clamp-2 title-link">
            {contest.title}
          </h3>

          <p className="text-[12px] leading-[1.45] text-body line-clamp-2" title={contest.summary}>
            {contest.summary}
          </p>

          {/* 3 Grad/PhD Decision Strips (Paper / Benchmark / Compute) */}
          <div className="space-y-1 pt-0.5 text-[11px]">
            {contest.paperOpportunity && (
              <div
                title={contest.paperOpportunity}
                className="px-2 py-1 rounded-[2px] bg-amber-500/12 border-l-2 border-l-amber-400 border border-amber-400/25 text-ink flex items-center gap-1.5 min-w-0"
              >
                <span className="shrink-0">📄</span>
                <span className="font-medium truncate">{contest.paperOpportunity}</span>
              </div>
            )}

            {contest.datasetBenchmark && (
              <div
                title={contest.datasetBenchmark}
                className="glass-sub border-l-2 border-l-sky-400/70 px-2 py-1 text-body flex items-center justify-between gap-2 min-w-0"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="shrink-0">🗂</span>
                  <span className="font-mono text-[10.5px] truncate">
                    {contest.datasetBenchmark}
                  </span>
                </div>
                <span
                  className={`font-mono tabular-nums text-[10.5px] font-semibold shrink-0 ${
                    isUrgent ? 'urgent-date' : 'text-ink'
                  }`}
                >
                  {formatFullDate(contest.submissionDeadline)}
                </span>
              </div>
            )}

            {contest.computeTier && (
              <div
                title={contest.computeTier}
                className="glass-sub border-l-2 border-l-emerald-400/70 px-2 py-1 text-body flex items-center gap-1.5 min-w-0"
              >
                <span className="shrink-0">⚡</span>
                <span className="text-[10.5px] truncate">{contest.computeTier}</span>
              </div>
            )}
          </div>

          {/* Slim Footer */}
          <div
            className="pt-1.5 mt-auto border-t border-slate-400/15 flex items-center justify-between gap-1.5 pl-1"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-1 min-w-0 overflow-hidden">
              {contest.researchArea && (
                <span className="glass-sub px-1.5 py-[1px] rounded-[2px] text-[10px] font-medium text-ink whitespace-nowrap shrink-0">
                  {RESEARCH_AREA_LABELS[contest.researchArea]}
                </span>
              )}
              {contest.ccfTier && (
                <span className="hidden sm:inline glass-sub px-1.5 py-[1px] rounded-[2px] font-mono text-[10px] text-muted truncate">
                  {CCF_TIER_LABELS[contest.ccfTier]}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {contest.repoUrl && (
                <a
                  href={contest.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="打开官方基线代码仓库 / 榜单"
                  className="glass-pill inline-flex items-center gap-0.5 h-6 px-1.5 rounded-[2px] text-[10.5px] font-medium text-sky-400 [html[data-theme=light]_&]:text-indigo-700 hover:border-sky-400/60"
                >
                  <IconCode className="w-3 h-3" />
                  <span>基线</span>
                </a>
              )}
              <button
                type="button"
                disabled={!compared && compareDisabled}
                onClick={() => onToggleCompare(contest.id)}
                className={`inline-flex items-center gap-0.5 h-6 px-1.5 rounded-[2px] text-[10.5px] font-semibold ${
                  compared
                    ? 'badge-upcoming cursor-pointer'
                    : compareDisabled
                      ? 'glass-sub text-muted opacity-50 cursor-not-allowed'
                      : 'glass-pill text-muted hover:text-ink cursor-pointer'
                }`}
              >
                <IconScale className="w-3 h-3" />
                <span>{compared ? '已选PK' : '+PK'}</span>
              </button>
              <a
                href={contest.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`直达 ${contest.title} 官网`}
                className="glass-pill inline-flex items-center justify-center w-6 h-6 rounded-[2px] text-muted hover:text-ink"
              >
                <IconExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => onOpenDetail(contest.id)}
                className="chamfer-btn inline-flex items-center gap-1 h-6 px-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white text-[11px] font-medium hover:brightness-110 cursor-pointer"
              >
                <span>情报详情</span>
                <IconArrowRight className="w-2.5 h-2.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
});
