import { memo } from 'react';
import type { BookmarksMap, EnrichedContest } from '../utils/filter';
import {
  CATEGORY_CHIP_CLASS,
  CATEGORY_LABEL,
  MODE_LABEL,
  REGION_LABEL,
  STATUS_BADGE_CLASS,
  STATUS_LABEL,
  URGENT_BADGE_CLASS,
  formatFullDate,
  type BookmarkState,
} from '../utils/format';
import { BookmarkSelect } from './BookmarkSelect';
import { BrandLogoBadge } from './ContestVisuals';
import { IconExternalLink, IconFlame, IconScale } from './Icons';

interface ContestTableProps {
  items: EnrichedContest[];
  bookmarks: BookmarksMap;
  onBookmarkChange: (contestId: string, next: BookmarkState | null) => void;
  onOpenDetail: (contestId: string) => void;
  isCompared: (contestId: string) => boolean;
  compareMaxReached: boolean;
  onToggleCompare: (contestId: string) => void;
}

export const ContestTable = memo(function ContestTable({
  items,
  bookmarks,
  onBookmarkChange,
  onOpenDetail,
  isCompared,
  compareMaxReached,
  onToggleCompare,
}: ContestTableProps) {
  return (
    <div className="glass-panel rounded-[2px] overflow-hidden xl:overflow-visible">
      <div className="overflow-x-auto xl:overflow-x-visible">
        <table className="w-full min-w-[1080px] xl:min-w-0 border-collapse text-left">
          <thead>
            <tr className="text-[11px] font-semibold text-muted uppercase tracking-wide">
              <th className="py-2.5 pl-4 pr-2.5 w-[33%] glass-table-head xl:sticky xl:top-[79px] z-20">
                赛事与一句话概要
              </th>
              <th className="py-2.5 px-2.5 w-[15%] glass-table-head xl:sticky xl:top-[79px] z-20">
                生态与形式
              </th>
              <th className="py-2.5 px-2.5 w-[13%] glass-table-head xl:sticky xl:top-[79px] z-20">
                热度与截止
              </th>
              <th className="py-2.5 px-2.5 w-[14%] glass-table-head xl:sticky xl:top-[79px] z-20">
                奖金与福利
              </th>
              <th className="py-2.5 px-2.5 w-[16%] glass-table-head xl:sticky xl:top-[79px] z-20">
                门槛与交付
              </th>
              <th className="py-2.5 pl-2.5 pr-4 w-[9%] text-right glass-table-head xl:sticky xl:top-[79px] z-20">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-400/15 text-[12px]">
            {items.map((item) => {
              const { contest, effectiveStatus, countdown, isUrgent, brandKey, heatScore } = item;
              return (
                <tr
                  key={contest.id}
                  onClick={() => onOpenDetail(contest.id)}
                  className="glass-table-row transition-colors align-top cursor-pointer"
                >
                  {/* Col 1: Brand Logo + Title + Summary + Category/Tags */}
                  <td className="py-2.5 pl-4 pr-2.5">
                    <div className="flex items-start gap-2.5">
                      <BrandLogoBadge
                        brandKey={brandKey}
                        organizerLogo={contest.organizerLogo}
                        size="sm"
                        className="mt-0.5"
                      />
                      <div className="space-y-0.5 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenDetail(contest.id);
                          }}
                          className="text-left font-semibold text-ink title-link leading-snug line-clamp-1 transition-colors cursor-pointer"
                          title={contest.title}
                        >
                          {contest.title}
                        </button>
                        <p
                          className="text-[11.5px] text-body leading-[1.4] line-clamp-1"
                          title={contest.summary}
                        >
                          {contest.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-1 pt-0.5">
                          <span
                            className={`px-1.5 py-[0.5px] rounded-[2px] border text-[10px] font-medium ${CATEGORY_CHIP_CLASS[contest.category]}`}
                          >
                            {CATEGORY_LABEL[contest.category]}
                          </span>
                          {contest.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="glass-sub px-1 py-[0.5px] rounded-[2px] font-mono text-[10px] text-muted"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Col 2: Organizer + Region/Mode */}
                  <td className="py-2.5 px-2.5">
                    <div className="space-y-0.5">
                      <div
                        className="font-medium text-ink leading-snug truncate max-w-[180px]"
                        title={contest.organizer}
                      >
                        {contest.organizer}
                      </div>
                      <div className="text-[11px] text-muted truncate max-w-[180px]">
                        {contest.platform}
                      </div>
                      <span className="glass-sub inline-flex items-center px-1.5 py-[0.5px] rounded-[2px] text-[10.5px] text-muted">
                        {REGION_LABEL[contest.region]}·{MODE_LABEL[contest.mode]}
                      </span>
                    </div>
                  </td>

                  {/* Col 3: Heat + Status + Countdown + Date */}
                  <td className="py-2.5 px-2.5">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`inline-flex items-center px-1.5 py-[1px] rounded-[2px] text-[10.5px] font-semibold ${
                            isUrgent
                              ? URGENT_BADGE_CLASS
                              : STATUS_BADGE_CLASS[effectiveStatus]
                          }`}
                        >
                          {isUrgent ? countdown.compactLabel : STATUS_LABEL[effectiveStatus]}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-mono tabular-nums text-[10.5px] font-semibold text-amber-400 [html[data-theme=light]_&]:text-amber-700">
                          <IconFlame className="w-3 h-3" />
                          {heatScore}
                        </span>
                      </div>
                      {!isUrgent && effectiveStatus === 'open' && (
                        <div className="font-mono tabular-nums text-[11px] text-body">
                          {countdown.compactLabel}
                        </div>
                      )}
                      <div className="font-mono tabular-nums text-[11px] text-muted">
                        {formatFullDate(contest.submissionDeadline)}
                      </div>
                    </div>
                  </td>

                  {/* Col 4: Prize + Perks */}
                  <td className="py-2.5 px-2.5">
                    <div className="space-y-0.5">
                      <div className="font-mono tabular-nums font-semibold prize-accent leading-snug">
                        {contest.prizeHeadline}
                      </div>
                      {contest.perks.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {contest.perks.slice(0, 2).map((perk) => (
                            <span
                              key={perk}
                              className="glass-sub px-1.5 py-[0.5px] rounded-[2px] text-[10px] text-muted"
                            >
                              {perk}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Col 5: Eligibility + Deliverables */}
                  <td className="py-2.5 px-2.5">
                    <div className="space-y-0.5">
                      <div
                        className="text-[11.5px] text-ink leading-snug line-clamp-1"
                        title={contest.eligibility}
                      >
                        {contest.eligibility}
                      </div>
                      <div
                        className="text-[11px] text-muted leading-snug line-clamp-1"
                        title={contest.deliverables}
                      >
                        交付：{contest.deliverables}
                      </div>
                    </div>
                  </td>

                  {/* Col 6: Bookmark + Detail + Direct URL */}
                  <td
                    className="py-2.5 pl-2.5 pr-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex flex-col items-end gap-1">
                      <BookmarkSelect
                        compact
                        value={bookmarks[contest.id]}
                        onChange={(next) => onBookmarkChange(contest.id, next)}
                        contestTitle={contest.title}
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!isCompared(contest.id) && compareMaxReached}
                          onClick={() => onToggleCompare(contest.id)}
                          className={`inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-[2px] text-[10px] font-semibold ${
                            isCompared(contest.id)
                              ? 'badge-upcoming cursor-pointer'
                              : compareMaxReached
                                ? 'glass-sub text-muted opacity-50 cursor-not-allowed'
                                : 'glass-pill text-muted hover:text-ink cursor-pointer'
                          }`}
                        >
                          <IconScale className="w-2.5 h-2.5" />
                          <span>{isCompared(contest.id) ? '已PK' : '+PK'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenDetail(contest.id)}
                          className="text-[11px] font-medium table-ext-link hover:underline whitespace-nowrap cursor-pointer"
                        >
                          详情
                        </button>
                        <a
                          href={contest.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-[11px] text-muted hover:text-ink whitespace-nowrap"
                        >
                          <span>官网</span>
                          <IconExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
});
