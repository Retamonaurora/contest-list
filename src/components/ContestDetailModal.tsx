import { useEffect, useMemo, useRef, useState } from 'react';
import { CCF_TIER_LABELS, RESEARCH_AREA_LABELS } from '../shared/schema';
import type { EnrichedContest } from '../utils/filter';
import {
  CATEGORY_ACCENT_BAR,
  CATEGORY_CHIP_CLASS,
  CATEGORY_LABEL,
  MODE_LABEL,
  ORIGIN_LABEL,
  REGION_LABEL,
  STATUS_LABEL,
  formatFullDate,
  formatShortPrize,
  type BookmarkState,
} from '../utils/format';
import { downloadContestIcs } from '../utils/ics';
import {
  buildShareableBrief,
  findSimilarContests,
  preprocessContestIntel,
} from '../utils/preprocess';
import { BookmarkSelect } from './BookmarkSelect';
import { BrandLogoBadge, ContestCoverBanner, getBrandMeta } from './ContestVisuals';
import {
  IconArrowRight,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCode,
  IconDownload,
  IconExternalLink,
  IconFlame,
  IconLink,
  IconScale,
  IconX,
} from './Icons';

interface ContestDetailModalProps {
  item: EnrichedContest;
  allItems: EnrichedContest[];
  bookmark?: BookmarkState;
  onBookmarkChange: (contestId: string, next: BookmarkState | null) => void;
  onSelectContest: (contestId: string) => void;
  onSelectBrand: (brandKey: string) => void;
  compared: boolean;
  compareDisabled: boolean;
  onToggleCompare: (contestId: string) => void;
  currentIndex?: number;
  totalCount?: number;
  onPrev?: () => void;
  onNext?: () => void;
  onClose: () => void;
}

const CHECKLIST_STORAGE_KEY = 'contest-intel-checklists-v1';

function readChecklist(contestId: string): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Record<string, boolean>>;
    return parsed[contestId] ?? {};
  } catch {
    return {};
  }
}

function writeChecklist(contestId: string, checkedMap: Record<string, boolean>) {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, Record<string, boolean>>) : {};
    parsed[contestId] = checkedMap;
    window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota/private mode errors
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function ContestDetailModal({
  item,
  allItems,
  bookmark,
  onBookmarkChange,
  onSelectContest,
  onSelectBrand,
  compared,
  compareDisabled,
  onToggleCompare,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
  onClose,
}: ContestDetailModalProps) {
  const { contest, effectiveStatus, countdown, isUrgent, brandKey, heatScore } = item;
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() =>
    readChecklist(contest.id)
  );
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportedIcs, setExportedIcs] = useState(false);

  const intel = useMemo(() => preprocessContestIntel(item), [item]);
  const similar = useMemo(() => findSimilarContests(item, allItems, 3), [item, allItems]);
  const brandMeta = getBrandMeta(brandKey);

  useEffect(() => {
    setCheckedMap(readChecklist(contest.id));
    setCopiedBrief(false);
    setCopiedLink(false);
    setExportedIcs(false);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [contest.id]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (event.key === 'ArrowLeft' && onPrev) {
        event.preventDefault();
        onPrev();
      } else if (event.key === 'ArrowRight' && onNext) {
        event.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose, onPrev, onNext]);

  const toggleDeliverable = (id: string) => {
    setCheckedMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      writeChecklist(contest.id, next);
      return next;
    });
  };

  const completedCount = intel.deliverablesList.filter((d) => checkedMap[d.id]).length;

  const handleCopyBrief = async () => {
    const text = buildShareableBrief(item, intel);
    const ok = await copyText(text);
    if (ok) {
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 1800);
    }
  };

  const handleCopyDetailLink = async () => {
    const ok = await copyText(window.location.href);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const handleExportSingleIcs = () => {
    const ok = downloadContestIcs(
      [contest],
      `hackradar-${contest.id}.ics`,
      `赛脉 · ${contest.title}`
    );
    if (ok) {
      setExportedIcs(true);
      window.setTimeout(() => setExportedIcs(false), 1800);
    }
  };

  const statusPillClass = isUrgent
    ? 'bg-gradient-to-r from-rose-600/95 to-amber-500/95 text-white border-rose-300/50'
    : effectiveStatus === 'open'
      ? 'bg-emerald-600/90 text-white border-emerald-300/45'
      : effectiveStatus === 'upcoming'
        ? 'bg-sky-600/90 text-white border-sky-300/45'
        : 'bg-slate-900/85 text-slate-200 border-white/25';

  const paceBadgeClass =
    intel.fit.paceTone === 'urgent'
      ? 'badge-urgent'
      : intel.fit.paceTone === 'optimal'
        ? 'badge-open'
        : intel.fit.paceTone === 'long'
          ? 'badge-upcoming'
          : 'badge-neutral';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contest-detail-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="chamfer-modal w-full max-w-[980px] max-h-[92vh] flex flex-col"
      >
        <div className="chamfer-modal-inner w-full max-h-[92vh] flex flex-col overflow-hidden">
          {/* Top Visual Hero Banner (Normal-Flow Flex — zero overlap on mobile 390px!) */}
          <ContestCoverBanner
            coverImage={contest.coverImage}
            brandKey={brandKey}
            category={contest.category}
            title={contest.title}
            heightClass="min-h-[164px] sm:min-h-[176px]"
          >
            <div className="relative z-10 flex flex-col justify-between gap-4 px-4 sm:px-6 py-3.5 min-h-[164px] sm:min-h-[176px]">
              {/* Top Row Overlay */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[2px] border font-mono tabular-nums text-[11px] font-semibold backdrop-blur-md ${statusPillClass}`}
                  >
                    {isUrgent ? '⚡' : null}
                    <span>
                      {STATUS_LABEL[effectiveStatus]} · {countdown.label}
                    </span>
                  </span>

                  <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] bg-slate-950/65 border border-white/20 backdrop-blur-md text-[11px] font-medium text-white">
                    {CATEGORY_LABEL[contest.category]}
                  </span>

                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-[2px] bg-slate-950/55 border border-white/20 backdrop-blur-md text-[11px] text-slate-200">
                    {REGION_LABEL[contest.region]} · {MODE_LABEL[contest.mode]}
                    {contest.location && contest.mode !== 'online' ? ` · ${contest.location}` : ''}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 pr-3">
                  {typeof currentIndex === 'number' &&
                    typeof totalCount === 'number' &&
                    totalCount > 1 && (
                      <div className="inline-flex items-center gap-0.5 bg-slate-950/75 border border-white/25 rounded-[2px] p-0.5">
                        <button
                          type="button"
                          onClick={onPrev}
                          disabled={!onPrev}
                          title="上一场（快捷键 ←）"
                          aria-label="上一场赛事"
                          className="w-6 h-6 rounded-[1px] text-white hover:bg-white/15 disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                        >
                          <IconChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-1.5 font-mono tabular-nums text-[10.5px] font-semibold text-slate-200 select-none">
                          {currentIndex + 1}/{totalCount}
                        </span>
                        <button
                          type="button"
                          onClick={onNext}
                          disabled={!onNext}
                          title="下一场（快捷键 →）"
                          aria-label="下一场赛事"
                          className="w-6 h-6 rounded-[1px] text-white hover:bg-white/15 disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                        >
                          <IconChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-slate-950/70 border border-white/20 backdrop-blur-md font-mono tabular-nums text-[11px] font-semibold text-amber-300">
                    <IconFlame className="w-3.5 h-3.5 text-amber-400" />
                    <span>热度 {heatScore}</span>
                  </span>

                  {typeof contest.participantsCount === 'number' && contest.participantsCount > 0 && (
                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-[2px] bg-slate-950/70 border border-white/20 backdrop-blur-md font-mono tabular-nums text-[11px] text-sky-200">
                      {contest.participantsCount.toLocaleString()} 人参与
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="关闭赛事详情"
                    className="w-7 h-7 rounded-[2px] bg-slate-950/75 border border-white/25 text-white hover:bg-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <IconX className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Bottom Hero Row: Brand Logo + Title + Big Beveled Prize Plate */}
              <div className="flex flex-wrap sm:flex-nowrap items-end justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectBrand(brandKey);
                    }}
                    title={`筛选 ${brandMeta.label} 全部赛事`}
                    className="shrink-0 cursor-pointer transition-transform hover:scale-105"
                  >
                    <BrandLogoBadge
                      brandKey={brandKey}
                      organizerLogo={contest.organizerLogo}
                      size="lg"
                    />
                  </button>
                  <div className="min-w-0">
                    <div className="text-[11.5px] text-slate-200/90 font-medium truncate">
                      {contest.organizer}
                      {contest.platform && contest.platform !== contest.organizer
                        ? ` · ${contest.platform}`
                        : ''}
                    </div>
                    <h2
                      id="contest-detail-title"
                      className="text-[16px] sm:text-[20px] font-bold text-white leading-snug line-clamp-2 drop-shadow-sm"
                    >
                      {contest.title}
                    </h2>
                  </div>
                </div>

                <div className="chamfer-tag shrink-0 px-3 py-1 bg-slate-950/80 border-l-2 border-amber-400 backdrop-blur-md font-mono tabular-nums text-[13.5px] sm:text-[15px] font-bold text-amber-300">
                  {formatShortPrize(contest.prizeHeadline, contest.prizeValueUsd)}
                </div>
              </div>
            </div>
          </ContestCoverBanner>

          {/* Precision Category Accent Line */}
          <div
            className={`h-[2px] w-full bg-gradient-to-r shrink-0 ${CATEGORY_ACCENT_BAR[contest.category]}`}
          />

          {/* Action & Verification Strip */}
          <div className="px-4 sm:px-6 py-2.5 border-b border-slate-400/15 flex flex-wrap items-center justify-between gap-2.5 bg-slate-500/[0.04]">
            <div className="flex flex-wrap items-center gap-1.5">
              <BookmarkSelect
                value={bookmark}
                onChange={(next) => onBookmarkChange(contest.id, next)}
                contestTitle={contest.title}
              />

              <button
                type="button"
                disabled={!compared && compareDisabled}
                onClick={() => onToggleCompare(contest.id)}
                className={`inline-flex items-center gap-1 h-[26px] px-2.5 rounded-[2px] text-[11.5px] font-semibold transition-all ${
                  compared
                    ? 'badge-upcoming cursor-pointer'
                    : compareDisabled
                      ? 'glass-sub text-muted opacity-50 cursor-not-allowed'
                      : 'glass-pill text-ink cursor-pointer'
                }`}
              >
                <IconScale className="w-3 h-3 text-sky-400" />
                <span>{compared ? '已加入 PK 对比' : '+PK 对比'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportSingleIcs}
                className={`inline-flex items-center gap-1 h-[26px] px-2.5 rounded-[2px] text-[11.5px] font-medium transition-all cursor-pointer ${
                  exportedIcs ? 'badge-open' : 'glass-pill text-ink'
                }`}
              >
                {exportedIcs ? (
                  <>
                    <IconCheck className="w-3 h-3" />
                    <span>已导出 .ics</span>
                  </>
                ) : (
                  <>
                    <IconDownload className="w-3 h-3 text-emerald-400" />
                    <span>导出日程 .ics</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleCopyBrief()}
                className={`inline-flex items-center gap-1 h-[26px] px-2.5 rounded-[2px] text-[11.5px] font-medium transition-all cursor-pointer ${
                  copiedBrief ? 'badge-open' : 'glass-pill text-ink'
                }`}
              >
                {copiedBrief ? (
                  <>
                    <IconCheck className="w-3 h-3" />
                    <span>已复制情报摘要</span>
                  </>
                ) : (
                  <span>复制情报摘要</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleCopyDetailLink()}
                className={`inline-flex items-center gap-1 h-[26px] px-2.5 rounded-[2px] text-[11.5px] font-medium transition-all cursor-pointer ${
                  copiedLink ? 'badge-open' : 'glass-pill text-ink'
                }`}
              >
                {copiedLink ? (
                  <>
                    <IconCheck className="w-3 h-3" />
                    <span>已复制详情链接</span>
                  </>
                ) : (
                  <>
                    <IconLink className="w-3 h-3 text-sky-400" />
                    <span>分享详情</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden xl:inline-flex items-center text-[11px] font-mono text-muted">
                目标域名：<strong className="text-body ml-1">{intel.hostname}</strong>
              </span>
              {contest.repoUrl && (
                <a
                  href={contest.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-pill inline-flex items-center gap-1.5 h-8 px-3 rounded-[2px] text-[12px] font-semibold text-ink hover:border-sky-400/70 transition-all"
                >
                  <IconCode className="w-3.5 h-3.5 text-sky-400" />
                  <span>基线代码 / 榜单</span>
                  <IconExternalLink className="w-3 h-3 opacity-75" />
                </a>
              )}
              <a
                href={contest.url}
                target="_blank"
                rel="noopener noreferrer"
                className="chamfer-btn inline-flex items-center gap-1.5 h-8 px-4 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white text-[12.5px] font-semibold hover:brightness-110 transition-all"
              >
                <span>前往赛事官网报名</span>
                <IconExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Scrollable Preprocessed Intel Body */}
          <div ref={scrollBodyRef} className="overflow-y-auto p-4 sm:p-6 space-y-5 flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Left Main Column (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                {/* Research-Specific Publication & Benchmark Card (only for boardType === 'research') */}
                {contest.boardType === 'research' && (
                  <section className="glass-sub border-l-2 border-l-amber-400 p-4 space-y-2.5 bg-gradient-to-r from-sky-500/[0.08] via-indigo-500/[0.06] to-amber-500/[0.08]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[13.5px] font-bold text-ink">
                        科研投稿与实验基准卡
                      </h3>
                      <div className="flex items-center gap-1.5 font-mono text-[10.5px]">
                        {contest.venue && (
                          <span className="px-2 py-0.5 rounded-[2px] badge-upcoming font-bold">
                            {contest.venue}
                          </span>
                        )}
                        {contest.ccfTier && (
                          <span
                            className={`px-2 py-0.5 rounded-[2px] font-bold ${
                              contest.ccfTier === 'CCF-A' ? 'badge-urgent' : 'glass-pill text-ink'
                            }`}
                          >
                            {contest.ccfTier} · {CCF_TIER_LABELS[contest.ccfTier]}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px]">
                      {contest.paperOpportunity && (
                        <div className="sm:col-span-2 glass-pill rounded-[2px] p-2.5 border-l-2 border-l-amber-400 space-y-0.5">
                          <div className="text-[10.5px] text-muted">📄 论文发表与报告机会</div>
                          <div className="font-semibold text-ink">{contest.paperOpportunity}</div>
                        </div>
                      )}
                      {contest.datasetBenchmark && (
                        <div className="glass-pill rounded-[2px] p-2.5 space-y-0.5">
                          <div className="text-[10.5px] text-muted">🗂 数据集 / Benchmark</div>
                          <div className="font-mono text-ink">{contest.datasetBenchmark}</div>
                        </div>
                      )}
                      {contest.computeTier && (
                        <div className="glass-pill rounded-[2px] p-2.5 space-y-0.5">
                          <div className="text-[10.5px] text-muted">⚡ 建议算力门槛</div>
                          <div className="font-medium text-ink">{contest.computeTier}</div>
                        </div>
                      )}
                      {contest.researchArea && (
                        <div className="sm:col-span-2 glass-pill rounded-[2px] px-2.5 py-1.5 flex items-center justify-between">
                          <span className="text-[10.5px] text-muted">细分科研方向</span>
                          <span className="font-semibold text-ink">
                            {RESEARCH_AREA_LABELS[contest.researchArea]}
                          </span>
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {/* 1. Deep Brief */}
                <section className="glass-sub border-l-2 border-l-sky-400 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[13.5px] font-bold text-ink">深度赛题简报</h3>
                    <span
                      className={`px-2 py-0.5 rounded-[2px] border text-[10.5px] font-medium ${CATEGORY_CHIP_CLASS[contest.category]}`}
                    >
                      {CATEGORY_LABEL[contest.category]}
                    </span>
                  </div>
                  <p className="text-[13px] leading-relaxed text-body">{contest.summary}</p>
                  {contest.highlights.length > 0 && (
                    <ul className="space-y-1.5 pt-1">
                      {contest.highlights.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-[12.5px] leading-snug text-ink"
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-1.5 w-1.5 h-1.5 shrink-0 bg-gradient-to-r ${CATEGORY_ACCENT_BAR[contest.category]}`}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {contest.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      {contest.tags.map((tag) => (
                        <span
                          key={tag}
                          className="glass-pill px-2 py-0.5 rounded-[2px] font-mono text-[11px] text-muted"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </section>

                {/* 2. Interactive Preprocessed Deliverables Checklist */}
                <section className="glass-sub border-l-2 border-l-emerald-400 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-ink">
                        可勾选交付物核验清单
                      </h3>
                      <p className="text-[11px] text-muted mt-0.5">
                        已自动拆解官方交付要求，勾选状态自动保存在本地浏览器
                      </p>
                    </div>
                    <span className="glass-pill px-2 py-0.5 rounded-[2px] font-mono tabular-nums text-[11px] font-semibold text-ink">
                      {completedCount}/{intel.deliverablesList.length} 已就绪
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {intel.deliverablesList.map((d) => {
                      const checked = Boolean(checkedMap[d.id]);
                      return (
                        <label
                          key={d.id}
                          className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-[2px] border transition-colors cursor-pointer ${
                            checked
                              ? 'badge-open'
                              : 'glass-pill text-ink hover:border-sky-400/55'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleDeliverable(d.id)}
                              className="w-3.5 h-3.5 accent-emerald-500 cursor-pointer shrink-0"
                            />
                            <span
                              className={`text-[12.5px] leading-snug ${
                                checked ? 'line-through opacity-80' : ''
                              }`}
                            >
                              {d.label}
                            </span>
                          </div>
                          <span className="glass-sub px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono text-muted shrink-0">
                            {d.effortTag}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Key Timeline Milestones */}
                <section className="glass-sub border-l-2 border-l-violet-400 p-4 space-y-3">
                  <h3 className="text-[13.5px] font-bold text-ink">关键时间节点轴</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {intel.milestones.map((node) => {
                      const dotClass =
                        node.state === 'active'
                          ? 'bg-rose-500 ring-4 ring-rose-500/20'
                          : node.state === 'done'
                            ? 'bg-emerald-500'
                            : 'bg-sky-400';
                      return (
                        <div
                          key={node.key}
                          className="glass-pill rounded-[2px] p-2.5 space-y-1"
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 shrink-0 ${dotClass}`} />
                            <span className="text-[11.5px] font-semibold text-ink">
                              {node.label}
                            </span>
                          </div>
                          <div className="font-mono tabular-nums text-[13px] font-bold text-ink">
                            {node.date}
                          </div>
                          <div className="font-mono text-[10.5px] text-muted">{node.hint}</div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Right Side Column (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                {/* 1. Eligibility & Fit Assessment */}
                <section className="glass-sub border-l-2 border-l-amber-400 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[13.5px] font-bold text-ink">参赛可行性速判卡</h3>
                    <span className={`px-2 py-0.5 rounded-[2px] text-[10.5px] font-semibold ${paceBadgeClass}`}>
                      {intel.fit.paceTag}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                    <div className="glass-pill rounded-[2px] p-2.5 space-y-0.5">
                      <div className="text-[10.5px] text-muted">身份门槛</div>
                      <div className="font-semibold text-ink leading-snug">
                        {contest.eligibility}
                      </div>
                    </div>
                    <div className="glass-pill rounded-[2px] p-2.5 space-y-0.5">
                      <div className="text-[10.5px] text-muted">组队规模</div>
                      <div className="font-semibold text-ink leading-snug">
                        {intel.fit.individualLabel}
                      </div>
                    </div>
                    <div className="glass-pill rounded-[2px] p-2.5 space-y-0.5">
                      <div className="text-[10.5px] text-muted">参赛形式</div>
                      <div className="font-semibold text-ink">
                        {REGION_LABEL[contest.region]} · {MODE_LABEL[contest.mode]}
                        {contest.location && contest.mode !== 'online' ? `（${contest.location}）` : ''}
                      </div>
                    </div>
                    <div className="glass-pill rounded-[2px] p-2.5 space-y-0.5">
                      <div className="text-[10.5px] text-muted">高校限定排查</div>
                      <div className="font-semibold text-emerald-400 [html[data-theme=light]_&]:text-emerald-700">
                        ✓ 社会/全员开发者友好
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[2px] p-3 bg-gradient-to-r from-sky-500/12 via-indigo-500/12 to-violet-500/12 border-l-2 border-l-sky-400 border border-sky-400/25 space-y-1">
                    <div className="text-[11px] font-bold text-sky-400 [html[data-theme=light]_&]:text-indigo-700">
                      参赛决策建议
                    </div>
                    <p className="text-[12px] leading-relaxed text-body">
                      {intel.fit.recommendation}
                    </p>
                  </div>
                </section>

                {/* 2. Prize & Perks Breakdown */}
                <section className="glass-sub border-l-2 border-l-fuchsia-400 p-4 space-y-2.5">
                  <h3 className="text-[13.5px] font-bold text-ink">奖金与生态激励拆解</h3>
                  <div className="font-mono tabular-nums text-[16px] font-bold prize-accent leading-snug">
                    {contest.prizeHeadline}
                  </div>
                  {contest.prizeValueUsd > 0 && (
                    <div className="text-[11px] font-mono tabular-nums text-muted">
                      折合参考估值：约 ${contest.prizeValueUsd.toLocaleString()} USD
                    </div>
                  )}
                  {contest.perks.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {contest.perks.map((perk) => (
                        <span
                          key={perk}
                          className="glass-pill px-2 py-0.5 rounded-[2px] text-[11px] text-body"
                        >
                          ▪ {perk}
                        </span>
                      ))}
                    </div>
                  )}
                </section>

                {/* 3. Data Provenance Card */}
                <section className="glass-sub p-3.5 space-y-1.5 text-[11.5px]">
                  <h3 className="text-[12.5px] font-bold text-ink">数据溯源与校验</h3>
                  <div className="flex items-center justify-between text-muted">
                    <span>情报来源</span>
                    <span className="text-ink font-medium">{ORIGIN_LABEL[contest.origin]}</span>
                  </div>
                  <div className="flex items-center justify-between text-muted">
                    <span>所属生态</span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectBrand(brandKey);
                      }}
                      className="table-ext-link font-medium hover:underline cursor-pointer"
                    >
                      {brandMeta.label} →
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-muted">
                    <span>官网域名</span>
                    <span className="font-mono text-ink">{intel.hostname}</span>
                  </div>
                  <div className="flex items-center justify-between text-muted">
                    <span>最后校验</span>
                    <span className="font-mono tabular-nums text-ink">{contest.updatedAt}</span>
                  </div>
                </section>
              </div>
            </div>

            {/* Bottom Strip: 3 Similar / Same-Ecosystem Contests */}
            {similar.length > 0 && (
              <section className="space-y-2.5 pt-2 border-t border-slate-400/15">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13.5px] font-bold text-ink">
                    同类 / 同生态推荐对比（{similar.length} 场）
                  </h3>
                  <span className="text-[11px] text-muted">点击可直接切换深度情报</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {similar.map((sim) => (
                    <button
                      key={sim.contest.id}
                      type="button"
                      onClick={() => onSelectContest(sim.contest.id)}
                      className="glass-sub rounded-[2px] p-3 text-left hover:border-sky-400/60 transition-all space-y-1.5 group cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <BrandLogoBadge
                            brandKey={sim.brandKey}
                            organizerLogo={sim.contest.organizerLogo}
                            size="xs"
                          />
                          <span className="text-[11px] text-muted truncate">
                            {sim.contest.organizer}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums text-[10.5px] text-amber-400 [html[data-theme=light]_&]:text-amber-700 shrink-0">
                          🔥 {sim.heatScore}
                        </span>
                      </div>
                      <div className="text-[12.5px] font-bold text-ink group-hover:text-sky-400 line-clamp-1 transition-colors">
                        {sim.contest.title}
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums pt-0.5">
                        <span className="prize-accent font-semibold truncate">
                          {formatShortPrize(sim.contest.prizeHeadline, sim.contest.prizeValueUsd)}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-muted shrink-0">
                          <span>{formatFullDate(sim.contest.submissionDeadline)}</span>
                          <IconArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
