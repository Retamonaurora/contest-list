import { useEffect, useMemo } from 'react';
import type { BookmarksMap, EnrichedContest } from '../utils/filter';
import {
  CATEGORY_LABEL,
  MODE_LABEL,
  REGION_LABEL,
  STATUS_LABEL,
  formatFullDate,
  formatShortPrize,
  type BookmarkState,
} from '../utils/format';
import { preprocessContestIntel } from '../utils/preprocess';
import { BookmarkSelect } from './BookmarkSelect';
import { BrandLogoBadge, ContestCoverBanner } from './ContestVisuals';
import { IconExternalLink, IconFlame, IconScale, IconX } from './Icons';

interface CompareModalProps {
  items: EnrichedContest[];
  bookmarks: BookmarksMap;
  onBookmarkChange: (contestId: string, next: BookmarkState | null) => void;
  onRemove: (contestId: string) => void;
  onOpenDetail: (contestId: string) => void;
  onClose: () => void;
}

export function CompareModal({
  items,
  bookmarks,
  onBookmarkChange,
  onRemove,
  onOpenDetail,
  onClose,
}: CompareModalProps) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const enrichedRows = useMemo(
    () =>
      items.map((item) => ({
        item,
        intel: preprocessContestIntel(item),
      })),
    [items]
  );

  const maxPrize = Math.max(...items.map((x) => x.contest.prizeValueUsd || 0), 0);
  const maxHeat = Math.max(...items.map((x) => x.heatScore), 0);
  const minDeliverables = Math.min(
    ...enrichedRows.map((x) => x.intel.deliverablesList.length),
    Number.POSITIVE_INFINITY
  );

  if (items.length < 2) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/72 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="chamfer-modal w-full max-w-[1360px] max-h-[92vh] flex flex-col"
      >
        <div className="chamfer-modal-inner w-full max-h-[92vh] flex flex-col overflow-hidden">
          {/* Header Bar */}
          <div className="px-4 sm:px-6 py-3 border-b border-slate-400/20 flex items-center justify-between gap-3 bg-slate-500/[0.05]">
            <div className="flex items-center gap-2.5 min-w-0">
              <IconScale className="w-4 h-4 text-sky-400 shrink-0" />
              <h2 id="compare-modal-title" className="text-[15.5px] font-bold text-ink truncate">
                赛事横向 PK 对比矩阵（{items.length} 场）
              </h2>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-[2px] glass-sub font-mono text-[10.5px] text-muted">
                自动高亮最高奖金 · 最高热度 · 最轻交付
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="关闭对比矩阵"
              className="w-7 h-7 rounded-[2px] glass-pill text-ink flex items-center justify-center cursor-pointer mr-2"
            >
              <IconX className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Comparison Table */}
          <div className="overflow-auto flex-1 p-3 sm:p-5">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="align-top">
                  <th className="w-[140px] p-2.5 text-[11px] font-semibold text-muted uppercase tracking-wider border-b border-slate-400/20">
                    对比维度
                  </th>
                  {enrichedRows.map(({ item }) => (
                    <th
                      key={item.contest.id}
                      className="p-2.5 border-b border-l border-slate-400/20 align-top"
                      style={{ width: `${Math.floor(86 / items.length)}%` }}
                    >
                      <div className="space-y-2">
                        <div className="relative h-[78px] overflow-hidden border border-white/15">
                          <ContestCoverBanner
                            coverImage={item.contest.coverImage}
                            brandKey={item.brandKey}
                            category={item.contest.category}
                            title={item.contest.title}
                            heightClass="h-full"
                          >
                            <div className="relative z-10 p-1.5 flex items-start justify-between gap-1">
                              <BrandLogoBadge
                                brandKey={item.brandKey}
                                organizerLogo={item.contest.organizerLogo}
                                size="sm"
                              />
                              <button
                                type="button"
                                onClick={() => onRemove(item.contest.id)}
                                title="移出对比"
                                aria-label={`移出 ${item.contest.title}`}
                                className="w-5 h-5 rounded-[2px] bg-slate-950/75 text-white hover:bg-rose-600 inline-flex items-center justify-center cursor-pointer"
                              >
                                <IconX className="w-3 h-3" />
                              </button>
                            </div>
                          </ContestCoverBanner>
                        </div>
                        <div className="space-y-0.5">
                          <div className="text-[13px] font-bold text-ink leading-snug line-clamp-2">
                            {item.contest.title}
                          </div>
                          <div className="text-[11px] font-normal text-muted truncate">
                            {item.contest.organizer} · {CATEGORY_LABEL[item.contest.category]}
                          </div>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-400/15 text-[12px]">
                {/* Row 1: Prize Pool */}
                <tr>
                  <td className="p-2.5 font-semibold text-muted bg-slate-500/[0.04]">
                    奖金池规模
                  </td>
                  {enrichedRows.map(({ item }) => {
                    const isBest = maxPrize > 0 && item.contest.prizeValueUsd === maxPrize;
                    return (
                      <td
                        key={item.contest.id}
                        className={`p-2.5 border-l border-slate-400/15 align-top ${
                          isBest ? 'bg-amber-500/[0.08]' : ''
                        }`}
                      >
                        <div className="space-y-1">
                          {isBest && (
                            <span className="inline-flex px-1.5 py-[1px] rounded-[2px] badge-urgent text-[10px] font-bold">
                              🏆 最高奖金
                            </span>
                          )}
                          <div className="font-mono tabular-nums text-[14px] font-bold prize-accent">
                            {formatShortPrize(item.contest.prizeHeadline, item.contest.prizeValueUsd)}
                          </div>
                          <div className="text-[11px] text-muted">{item.contest.prizeHeadline}</div>
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Row 2: Deadline & Pace */}
                <tr>
                  <td className="p-2.5 font-semibold text-muted bg-slate-500/[0.04]">
                    截止与紧迫度
                  </td>
                  {enrichedRows.map(({ item, intel }) => (
                    <td
                      key={item.contest.id}
                      className="p-2.5 border-l border-slate-400/15 align-top space-y-1"
                    >
                      <span
                        className={`inline-flex px-1.5 py-[1px] rounded-[2px] font-mono tabular-nums text-[10.5px] font-semibold ${
                          item.isUrgent ? 'badge-urgent' : 'badge-open'
                        }`}
                      >
                        {STATUS_LABEL[item.effectiveStatus]} · {item.countdown.compactLabel}
                      </span>
                      <div className="font-mono tabular-nums text-[12px] font-semibold text-ink">
                        截稿 {formatFullDate(item.contest.submissionDeadline)}
                      </div>
                      <div className="text-[11px] text-muted">{intel.fit.paceTag}</div>
                    </td>
                  ))}
                </tr>

                {/* Row 3: Heat Score */}
                <tr>
                  <td className="p-2.5 font-semibold text-muted bg-slate-500/[0.04]">
                    热度指数
                  </td>
                  {enrichedRows.map(({ item }) => {
                    const isTopHeat = item.heatScore === maxHeat;
                    return (
                      <td
                        key={item.contest.id}
                        className={`p-2.5 border-l border-slate-400/15 align-top space-y-1 ${
                          isTopHeat ? 'bg-sky-500/[0.07]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[13px] font-bold text-amber-400 [html[data-theme=light]_&]:text-amber-700">
                            <IconFlame className="w-3.5 h-3.5" />
                            {item.heatScore}/100
                          </span>
                          {isTopHeat && (
                            <span className="px-1.5 py-[1px] rounded-[2px] badge-upcoming text-[10px] font-bold">
                              最高热度
                            </span>
                          )}
                        </div>
                        <div className="h-1.5 bg-slate-500/20 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 via-rose-500 to-violet-500"
                            style={{ width: `${item.heatScore}%` }}
                          />
                        </div>
                        {typeof item.contest.participantsCount === 'number' &&
                          item.contest.participantsCount > 0 && (
                            <div className="font-mono tabular-nums text-[10.5px] text-muted">
                              实时报名 {item.contest.participantsCount.toLocaleString()} 人
                            </div>
                          )}
                      </td>
                    );
                  })}
                </tr>

                {/* Row 4: Eligibility & Solo Feasibility */}
                <tr>
                  <td className="p-2.5 font-semibold text-muted bg-slate-500/[0.04]">
                    门槛与单人可行
                  </td>
                  {enrichedRows.map(({ item, intel }) => (
                    <td
                      key={item.contest.id}
                      className="p-2.5 border-l border-slate-400/15 align-top space-y-1"
                    >
                      <div className="flex flex-wrap gap-1">
                        <span
                          className={`px-1.5 py-[1px] rounded-[2px] text-[10.5px] font-semibold ${
                            intel.fit.openToIndividuals ? 'badge-open' : 'badge-neutral'
                          }`}
                        >
                          {intel.fit.openToIndividuals ? '单人可报 ✓' : '需组队'}
                        </span>
                        <span className="px-1.5 py-[1px] rounded-[2px] glass-sub text-[10.5px] text-muted">
                          {REGION_LABEL[item.contest.region]}·{MODE_LABEL[item.contest.mode]}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-ink">{item.contest.eligibility}</div>
                      <div className="text-[11px] font-mono text-muted">
                        人数：{item.contest.teamSize}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Row 5: Deliverables Friction */}
                <tr>
                  <td className="p-2.5 font-semibold text-muted bg-slate-500/[0.04]">
                    交付物成本
                  </td>
                  {enrichedRows.map(({ item, intel }) => {
                    const isLightest = intel.deliverablesList.length === minDeliverables;
                    return (
                      <td
                        key={item.contest.id}
                        className={`p-2.5 border-l border-slate-400/15 align-top space-y-1.5 ${
                          isLightest ? 'bg-emerald-500/[0.06]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono tabular-nums text-[11.5px] font-semibold text-ink">
                            共 {intel.deliverablesList.length} 项材料
                          </span>
                          {isLightest && (
                            <span className="px-1.5 py-[1px] rounded-[2px] badge-open text-[10px] font-bold">
                              ⚡ 最轻交付
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {intel.deliverablesList.map((d) => (
                            <span
                              key={d.id}
                              className="glass-sub px-1.5 py-[1px] rounded-[2px] font-mono text-[10px] text-body"
                            >
                              {d.effortTag}
                            </span>
                          ))}
                        </div>
                        <div className="text-[11px] text-muted leading-snug">
                          {item.contest.deliverables}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Row 6: Perks & Resources */}
                <tr>
                  <td className="p-2.5 font-semibold text-muted bg-slate-500/[0.04]">
                    福利与生态激励
                  </td>
                  {enrichedRows.map(({ item }) => (
                    <td
                      key={item.contest.id}
                      className="p-2.5 border-l border-slate-400/15 align-top"
                    >
                      {item.contest.perks.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {item.contest.perks.map((perk) => (
                            <span
                              key={perk}
                              className="glass-pill px-1.5 py-0.5 rounded-[2px] text-[10.5px] text-body"
                            >
                              ▪ {perk}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted text-[11px]">见官网说明</span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Row 7: Core Summary & Highlights */}
                <tr>
                  <td className="p-2.5 font-semibold text-muted bg-slate-500/[0.04]">
                    核心赛题简报
                  </td>
                  {enrichedRows.map(({ item }) => (
                    <td
                      key={item.contest.id}
                      className="p-2.5 border-l border-slate-400/15 align-top space-y-1.5"
                    >
                      <p className="text-[11.5px] text-body leading-relaxed">
                        {item.contest.summary}
                      </p>
                      {item.contest.highlights.slice(0, 2).map((h, idx) => (
                        <div key={idx} className="text-[11px] text-muted leading-snug">
                          · {h}
                        </div>
                      ))}
                    </td>
                  ))}
                </tr>

                {/* Row 8: Actions */}
                <tr>
                  <td className="p-2.5 font-semibold text-muted bg-slate-500/[0.04]">
                    快捷操作
                  </td>
                  {enrichedRows.map(({ item }) => (
                    <td
                      key={item.contest.id}
                      className="p-2.5 border-l border-slate-400/15 align-top"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <BookmarkSelect
                          compact
                          value={bookmarks[item.contest.id]}
                          onChange={(next) => onBookmarkChange(item.contest.id, next)}
                          contestTitle={item.contest.title}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenDetail(item.contest.id);
                          }}
                          className="glass-pill h-[22px] px-2 rounded-[2px] text-[11px] font-medium text-ink cursor-pointer"
                        >
                          深度详情
                        </button>
                        <a
                          href={item.contest.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="chamfer-btn inline-flex items-center gap-1 h-[22px] px-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white text-[11px] font-medium hover:brightness-110"
                        >
                          <span>官网</span>
                          <IconExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
