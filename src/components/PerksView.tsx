import { useMemo, useState } from 'react';
import type { BookmarksMap, EnrichedContest } from '../utils/filter';
import {
  CATEGORY_LABEL,
  STATUS_LABEL,
  formatFullDate,
  formatShortPrize,
  type BookmarkState,
} from '../utils/format';
import {
  PERK_BUCKETS,
  buildPerksSummary,
  getContestPerkBuckets,
  type PerkBucketId,
} from '../utils/perks';
import { BookmarkSelect } from './BookmarkSelect';
import { BrandLogoBadge } from './ContestVisuals';
import { IconArrowRight, IconExternalLink, IconFlame, IconGift, IconScale } from './Icons';

interface PerksViewProps {
  items: EnrichedContest[];
  bookmarks: BookmarksMap;
  onBookmarkChange: (contestId: string, next: BookmarkState | null) => void;
  onOpenDetail: (contestId: string) => void;
  isCompared: (id: string) => boolean;
  onToggleCompare: (id: string) => void;
  compareMaxReached: boolean;
}

export function PerksView({
  items,
  bookmarks,
  onBookmarkChange,
  onOpenDetail,
  isCompared,
  onToggleCompare,
  compareMaxReached,
}: PerksViewProps) {
  const [activeBucket, setActiveBucket] = useState<'all' | PerkBucketId>('all');

  const summary = useMemo(
    () => buildPerksSummary(items.map((x) => x.contest)),
    [items]
  );

  const enrichedWithPerks = useMemo(
    () =>
      items
        .map((item) => ({
          item,
          buckets: getContestPerkBuckets(item.contest),
        }))
        .filter((entry) => entry.buckets.length > 0 || entry.item.contest.perks.length > 0),
    [items]
  );

  const visibleEntries = useMemo(() => {
    const filtered =
      activeBucket === 'all'
        ? enrichedWithPerks
        : enrichedWithPerks.filter((entry) => entry.buckets.includes(activeBucket));

    return [...filtered].sort((a, b) => {
      if (a.item.effectiveStatus === 'open' && b.item.effectiveStatus !== 'open') return -1;
      if (b.item.effectiveStatus === 'open' && a.item.effectiveStatus !== 'open') return 1;
      return b.item.heatScore - a.item.heatScore;
    });
  }, [activeBucket, enrichedWithPerks]);

  const bucketMetaMap = useMemo(
    () => Object.fromEntries(PERK_BUCKETS.map((b) => [b.id, b])),
    []
  );

  return (
    <div className="space-y-4">
      {/* Top Header Strip */}
      <div className="glass-panel border-l-2 border-l-fuchsia-400 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <IconGift className="w-4 h-4 text-fuchsia-400 shrink-0" />
          <div>
            <h2 className="text-[15px] font-bold text-ink">开发者福利与生态资源池</h2>
            <p className="text-[11.5px] text-muted">
              按免费 GPU 算力券、大模型 API 额度、硬件开发板、大厂内推与商业孵化聚合高回报赛事
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveBucket('all')}
            className={`h-7 px-3 rounded-[2px] text-[11.5px] font-semibold transition-all cursor-pointer ${
              activeBucket === 'all'
                ? 'chamfer-btn bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white'
                : 'glass-pill text-body hover:text-ink'
            }`}
          >
            全部高福利赛事 ({enrichedWithPerks.length})
          </button>
        </div>
      </div>

      {/* 6-Column Architectural Bucket Selector Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {summary.map(({ meta, contests, openCount }) => {
          const active = activeBucket === meta.id;
          return (
            <button
              key={meta.id}
              type="button"
              onClick={() => setActiveBucket(active ? 'all' : meta.id)}
              aria-pressed={active}
              className={`chamfer-card text-left cursor-pointer ${
                active ? 'ring-1 ring-sky-400' : ''
              }`}
            >
              <div className="chamfer-card-inner h-full flex flex-col justify-between overflow-hidden">
                <div
                  className="h-[3px] w-full"
                  style={{ background: meta.accent }}
                />
                <div className="p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[12.5px] font-bold text-ink truncate">
                      {meta.shortLabel}
                    </span>
                    {active && (
                      <span className="w-2 h-2 bg-sky-400 shrink-0" />
                    )}
                  </div>
                  <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                    <span className="text-[22px] font-bold text-ink leading-none">
                      {contests.length}
                    </span>
                    <span className="text-[10.5px] text-muted">
                      场 · 在报 <strong className="text-emerald-400 [html[data-theme=light]_&]:text-emerald-700">{openCount}</strong>
                    </span>
                  </div>
                  <div className="text-[10.5px] text-muted line-clamp-1" title={meta.description}>
                    {meta.description}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Matching Perks Contest Grid (3-4 cols chamfered cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
        {visibleEntries.map(({ item, buckets }) => {
          const { contest, effectiveStatus, countdown, isUrgent, brandKey, heatScore } = item;
          const compared = isCompared(contest.id);
          const disableAddCompare = !compared && compareMaxReached;
          return (
            <article
              key={contest.id}
              onClick={() => onOpenDetail(contest.id)}
              className="chamfer-card group cursor-pointer flex flex-col"
            >
              <div className="chamfer-card-inner p-3.5 flex flex-col flex-1 gap-2.5">
                {/* Prominent Perks Strip at Top of Card */}
                <div className="flex flex-wrap items-center gap-1 pr-2">
                  {contest.perks.slice(0, 4).map((perk) => (
                    <span
                      key={perk}
                      className="px-1.5 py-[2px] rounded-[2px] bg-gradient-to-r from-fuchsia-500/18 via-violet-500/16 to-sky-500/16 border border-fuchsia-400/35 text-[10.5px] font-semibold text-ink"
                    >
                      ✦ {perk}
                    </span>
                  ))}
                  {contest.perks.length === 0 &&
                    buckets.slice(0, 3).map((bId) => (
                      <span
                        key={bId}
                        className="px-1.5 py-[2px] rounded-[2px] glass-sub text-[10.5px] font-medium text-ink"
                      >
                        ✦ {bucketMetaMap[bId]?.shortLabel ?? bId}
                      </span>
                    ))}
                </div>

                {/* Brand + Title + Status */}
                <div className="flex items-start gap-2.5">
                  <BrandLogoBadge
                    brandKey={brandKey}
                    organizerLogo={contest.organizerLogo}
                    size="md"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h3 className="text-[14px] font-bold text-ink title-link leading-snug line-clamp-2">
                      {contest.title}
                    </h3>
                    <div className="text-[11px] text-muted truncate">
                      {contest.organizer} · {CATEGORY_LABEL[contest.category]}
                    </div>
                  </div>
                </div>

                <p className="text-[12px] text-body leading-[1.45] line-clamp-2">
                  {contest.summary}
                </p>

                {/* Focal Prize + Countdown + Heat Bar */}
                <div className="glass-sub border-l-2 border-l-amber-400 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono tabular-nums font-bold prize-accent truncate">
                    {formatShortPrize(contest.prizeHeadline, contest.prizeValueUsd)}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0 font-mono tabular-nums">
                    <span
                      className={`px-1.5 py-[1px] rounded-[2px] text-[10px] font-semibold ${
                        isUrgent ? 'badge-urgent' : 'badge-open'
                      }`}
                    >
                      {effectiveStatus === 'open' ? countdown.compactLabel : STATUS_LABEL[effectiveStatus]}
                    </span>
                    <span className="text-muted">{formatFullDate(contest.submissionDeadline)}</span>
                  </div>
                </div>

                {/* Footer Controls */}
                <div
                  className="pt-1.5 mt-auto border-t border-slate-400/15 flex items-center justify-between gap-1.5 pl-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1.5">
                    <BookmarkSelect
                      compact
                      value={bookmarks[contest.id]}
                      onChange={(next) => onBookmarkChange(contest.id, next)}
                      contestTitle={contest.title}
                    />
                    <button
                      type="button"
                      disabled={disableAddCompare}
                      onClick={() => onToggleCompare(contest.id)}
                      className={`inline-flex items-center gap-1 h-[22px] px-2 rounded-[2px] text-[10.5px] font-semibold transition-all ${
                        compared
                          ? 'badge-upcoming cursor-pointer'
                          : disableAddCompare
                            ? 'glass-sub text-muted opacity-50 cursor-not-allowed'
                            : 'glass-pill text-body hover:text-ink cursor-pointer'
                      }`}
                    >
                      <IconScale className="w-3 h-3" />
                      <span>{compared ? '已选PK' : '+PK'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-0.5 font-mono tabular-nums text-[10.5px] text-amber-400 [html[data-theme=light]_&]:text-amber-700">
                      <IconFlame className="w-3 h-3" />
                      {heatScore}
                    </span>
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
                      <span>详情</span>
                      <IconArrowRight className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
