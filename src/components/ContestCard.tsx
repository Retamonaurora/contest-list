import { memo } from 'react';
import type { EnrichedContest } from '../utils/filter';
import {
  CATEGORY_ACCENT_BAR,
  CATEGORY_CHIP_CLASS,
  CATEGORY_LABEL,
  MODE_LABEL,
  REGION_LABEL,
  STATUS_LABEL,
  formatFullDate,
  formatShortPrize,
  type BookmarkState,
} from '../utils/format';
import { BookmarkSelect } from './BookmarkSelect';
import { BrandLogoBadge, ContestCoverBanner } from './ContestVisuals';
import { IconArrowRight, IconExternalLink, IconFlame, IconScale } from './Icons';

interface ContestCardProps {
  item: EnrichedContest;
  bookmark?: BookmarkState;
  onBookmarkChange: (next: BookmarkState | null) => void;
  onSelectBrand?: (brandKey: string) => void;
  onOpenDetail: (contestId: string) => void;
  compared?: boolean;
  compareDisabled?: boolean;
  onToggleCompare?: (contestId: string) => void;
}

export const ContestCard = memo(function ContestCard({
  item,
  bookmark,
  onBookmarkChange,
  onSelectBrand,
  onOpenDetail,
  compared = false,
  compareDisabled = false,
  onToggleCompare,
}: ContestCardProps) {
  const { contest, effectiveStatus, countdown, isUrgent, brandKey, heatScore } = item;
  const visibleTags = contest.tags.slice(0, 2);
  const topHighlight = contest.highlights[0];
  const shortPrize = formatShortPrize(contest.prizeHeadline, contest.prizeValueUsd);

  const statusPillClass = isUrgent
    ? 'bg-gradient-to-r from-rose-600/95 to-amber-500/95 text-white border-rose-300/50'
    : effectiveStatus === 'open'
      ? 'bg-emerald-600/90 text-white border-emerald-300/45'
      : effectiveStatus === 'upcoming'
        ? 'bg-sky-600/90 text-white border-sky-300/45'
        : 'bg-slate-900/85 text-slate-200 border-white/25';

  return (
    <article
      onClick={() => onOpenDetail(contest.id)}
      className="chamfer-card group cursor-pointer flex flex-col"
    >
      <div className="chamfer-card-inner relative flex flex-col flex-1 overflow-hidden">
        {/* Subtle Architectural Corner Bracket Ticks (visible on hover) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 w-2.5 h-2.5 border-t-2 border-l-2 border-sky-400/0 group-hover:border-sky-400 transition-colors"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 z-20 w-2.5 h-2.5 border-b-2 border-r-2 border-sky-400/0 group-hover:border-sky-400 transition-colors"
        />

        {/* Top Visual Cover Banner */}
        <ContestCoverBanner
          coverImage={contest.coverImage}
          brandKey={brandKey}
          category={contest.category}
          title={contest.title}
          heightClass="h-[96px]"
        >
          {/* Top Overlay Row: Status/Countdown + NEW + Heat + Bookmark */}
          <div className="relative z-10 px-2.5 pt-2 flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1 min-w-0">
              <span
                className={`inline-flex items-center gap-1 px-2 py-[2px] rounded-[2px] border font-mono tabular-nums text-[10.5px] font-semibold ${statusPillClass}`}
                title={`${STATUS_LABEL[effectiveStatus]} · ${countdown.label}`}
              >
                {isUrgent ? '⚡' : null}
                <span>
                  {effectiveStatus === 'open' ? countdown.label : countdown.compactLabel}
                </span>
              </span>
              {item.isNewArrival && (
                <span
                  className="inline-flex items-center px-1.5 py-[2px] rounded-[2px] bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-mono text-[9.5px] font-extrabold tracking-wide shrink-0"
                  title="近期新收录或更新"
                >
                  NEW
                </span>
              )}
            </div>

            <div
              className="flex items-center gap-1 pr-2"
              onClick={(e) => e.stopPropagation()}
            >
              <span
                className="inline-flex items-center gap-0.5 px-1.5 py-[2px] rounded-[2px] bg-slate-950/80 border border-white/20 font-mono tabular-nums text-[10.5px] font-semibold text-amber-300"
                title={`社区热度指数 ${heatScore}/100`}
              >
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

          {/* Bottom Overlay Row: Brand Logo + Organizer + Beveled Focal Prize Plate */}
          <div className="absolute inset-x-0 bottom-0 z-10 px-2.5 pb-2 flex items-end justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectBrand?.(brandKey);
                }}
                title={`筛选该生态/社区：${contest.organizer}`}
                className="shrink-0 cursor-pointer transition-transform hover:scale-105"
              >
                <BrandLogoBadge
                  brandKey={brandKey}
                  organizerLogo={contest.organizerLogo}
                  size="md"
                />
              </button>
              <div className="min-w-0">
                <div className="text-[11.5px] font-semibold text-white leading-tight truncate drop-shadow-sm">
                  {contest.organizer}
                </div>
                <div className="text-[10px] text-slate-200/85 leading-tight truncate">
                  {contest.platform} · {REGION_LABEL[contest.region]}·{MODE_LABEL[contest.mode]}
                </div>
              </div>
            </div>

            <div
              title={
                contest.perks.length > 0
                  ? `${contest.prizeHeadline}（福利：${contest.perks.join('、')}）`
                  : contest.prizeHeadline
              }
              className="chamfer-tag shrink-0 px-2.5 py-0.5 bg-slate-950/85 border-l-2 border-amber-400 font-mono tabular-nums text-[12px] font-bold text-amber-300 max-w-[140px] truncate"
            >
              {shortPrize}
            </div>
          </div>
        </ContestCoverBanner>

        {/* Precision Category Color Hairline */}
        <div
          className={`h-[2px] w-full bg-gradient-to-r shrink-0 ${CATEGORY_ACCENT_BAR[contest.category]}`}
        />

        {/* Tight Structured Body */}
        <div className="p-3 flex flex-col flex-1 gap-1.5">
          <h2 className="text-[14.5px] font-bold leading-[1.32] text-ink tracking-[-0.01em] line-clamp-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetail(contest.id);
              }}
              title={contest.title}
              className="text-left title-link transition-colors cursor-pointer"
            >
              {contest.title}
            </button>
          </h2>

          <p
            className="text-[12px] leading-[1.45] text-body line-clamp-2"
            title={contest.summary}
          >
            {contest.summary}
          </p>

          {topHighlight && (
            <div
              title={contest.highlights.join(' · ')}
              className="flex items-center gap-1.5 text-[11px] text-muted"
            >
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 shrink-0 bg-gradient-to-r ${CATEGORY_ACCENT_BAR[contest.category]}`}
              />
              <span className="truncate">{topHighlight}</span>
            </div>
          )}

          {/* Slim Architectural Info Strip with Left Accent Line */}
          <div className="glass-sub border-l-2 border-l-sky-400/60 px-2.5 py-1.5 text-[11px] space-y-0.5 mt-0.5">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div
                className="flex items-center gap-1 min-w-0"
                title={`${contest.eligibility} (${contest.teamSize})`}
              >
                <span className="text-muted shrink-0">门槛</span>
                <span className="text-body truncate">{contest.eligibility}</span>
              </div>
              <span
                className={`font-mono tabular-nums font-semibold shrink-0 ${
                  isUrgent ? 'urgent-date' : 'text-ink'
                }`}
                title={`提交截止 ${formatFullDate(contest.submissionDeadline)}`}
              >
                {formatFullDate(contest.submissionDeadline)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-1 min-w-0" title={contest.deliverables}>
                <span className="text-muted shrink-0">交付</span>
                <span className="text-body truncate">{contest.deliverables}</span>
              </div>
              {typeof contest.participantsCount === 'number' && contest.participantsCount > 0 && (
                <span className="font-mono tabular-nums text-[10px] text-muted shrink-0">
                  {contest.participantsCount.toLocaleString()}人
                </span>
              )}
            </div>
          </div>

          {/* Slim Footer: Sharp Category/Tags + Chamfered Primary Detail CTA + Secondary Link */}
          <div className="pt-1.5 mt-auto flex items-center justify-between gap-1.5 border-t border-slate-400/15 pl-1.5">
            <div className="flex items-center gap-1 min-w-0 overflow-hidden">
              <span
                className={`px-1.5 py-[1px] rounded-[2px] border text-[10px] font-medium whitespace-nowrap shrink-0 ${CATEGORY_CHIP_CLASS[contest.category]}`}
              >
                {CATEGORY_LABEL[contest.category]}
              </span>
              {visibleTags.map((tag) => (
                <span
                  key={tag}
                  className="glass-sub px-1.5 py-[1px] rounded-[2px] font-mono text-[10px] text-muted truncate max-w-[78px]"
                  title={tag}
                >
                  #{tag}
                </span>
              ))}
            </div>

            <div
              className="flex items-center gap-1 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              {onToggleCompare && (
                <button
                  type="button"
                  disabled={!compared && compareDisabled}
                  onClick={() => onToggleCompare(contest.id)}
                  title={compared ? '移出横向对比' : compareDisabled ? '最多同时对比 4 场' : '加入横向 PK 对比'}
                  className={`inline-flex items-center gap-0.5 h-6 px-1.5 rounded-[2px] text-[10.5px] font-semibold transition-all ${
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
              )}
              <a
                href={contest.url}
                target="_blank"
                rel="noopener noreferrer"
                title="直达赛事官网"
                aria-label={`直达 ${contest.title} 官网`}
                className="glass-pill inline-flex items-center justify-center w-6 h-6 rounded-[2px] text-muted hover:text-ink transition-colors"
              >
                <IconExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => onOpenDetail(contest.id)}
                className="chamfer-btn inline-flex items-center gap-1 h-6 px-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white text-[11px] font-medium hover:brightness-110 transition-all cursor-pointer"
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
