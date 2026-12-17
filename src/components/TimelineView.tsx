import { useMemo, useState } from 'react';
import type { BookmarksMap, EnrichedContest } from '../utils/filter';
import {
  CATEGORY_LABEL,
  formatFullDate,
  formatShortPrize,
  type BookmarkState,
} from '../utils/format';
import { downloadContestIcs } from '../utils/ics';
import { BookmarkSelect } from './BookmarkSelect';
import { BrandLogoBadge } from './ContestVisuals';
import { IconCheck, IconDownload, IconExternalLink } from './Icons';

interface TimelineViewProps {
  items: EnrichedContest[];
  bookmarks: BookmarksMap;
  onBookmarkChange: (contestId: string, next: BookmarkState | null) => void;
  onOpenDetail: (contestId: string) => void;
}

interface TimeLane {
  key: string;
  title: string;
  subtitle: string;
  accent: string;
  borderAccent: string;
  badgeClass: string;
  items: EnrichedContest[];
}

function getMonthBucketKey(deadline: string): string {
  const match = /^(\d{4}-\d{2})/.exec(deadline.trim());
  if (!match) return '其他';
  const ym = match[1];
  if (ym >= '2027-04') return '2027-04+';
  return ym;
}

export function TimelineView({
  items,
  bookmarks,
  onBookmarkChange,
  onOpenDetail,
}: TimelineViewProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [exported, setExported] = useState(false);

  const activeScheduleItems = useMemo(
    () =>
      items.filter(
        (x) => x.effectiveStatus === 'open' || x.effectiveStatus === 'upcoming'
      ),
    [items]
  );

  // Build Monthly Deadline Density Heatmap Strip
  const monthBuckets = useMemo(() => {
    const map = new Map<string, { key: string; count: number; urgentCount: number }>();
    for (const item of activeScheduleItems) {
      const key = getMonthBucketKey(item.contest.submissionDeadline);
      const entry = map.get(key) ?? { key, count: 0, urgentCount: 0 };
      entry.count += 1;
      if (item.isUrgent) entry.urgentCount += 1;
      map.set(key, entry);
    }
    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  }, [activeScheduleItems]);

  const maxMonthCount = Math.max(...monthBuckets.map((m) => m.count), 1);

  const filteredByMonth = useMemo(() => {
    if (selectedMonth === 'all') return activeScheduleItems;
    return activeScheduleItems.filter(
      (item) => getMonthBucketKey(item.contest.submissionDeadline) === selectedMonth
    );
  }, [activeScheduleItems, selectedMonth]);

  const urgent = useMemo(
    () =>
      filteredByMonth
        .filter(
          (x) =>
            x.effectiveStatus === 'open' &&
            x.countdown.daysLeft >= 0 &&
            x.countdown.daysLeft <= 7
        )
        .sort((a, b) => a.countdown.daysLeft - b.countdown.daysLeft),
    [filteredByMonth]
  );

  const thisMonth = useMemo(
    () =>
      filteredByMonth
        .filter(
          (x) =>
            x.effectiveStatus === 'open' &&
            x.countdown.daysLeft > 7 &&
            x.countdown.daysLeft <= 30
        )
        .sort((a, b) => a.countdown.daysLeft - b.countdown.daysLeft),
    [filteredByMonth]
  );

  const longOpen = useMemo(
    () =>
      filteredByMonth
        .filter((x) => x.effectiveStatus === 'open' && x.countdown.daysLeft > 30)
        .sort((a, b) => a.countdown.daysLeft - b.countdown.daysLeft),
    [filteredByMonth]
  );

  const upcoming = useMemo(
    () =>
      filteredByMonth
        .filter((x) => x.effectiveStatus === 'upcoming')
        .sort((a, b) =>
          (a.contest.startDate || a.contest.submissionDeadline).localeCompare(
            b.contest.startDate || b.contest.submissionDeadline
          )
        ),
    [filteredByMonth]
  );

  const lanes: TimeLane[] = [
    {
      key: 'urgent',
      title: '⚡ 本周冲刺（≤7天）',
      subtitle: '倒计时最后一周，速出原型收尾',
      accent: 'from-rose-500 via-orange-500 to-amber-400',
      borderAccent: 'border-l-rose-500/70',
      badgeClass: 'badge-urgent',
      items: urgent,
    },
    {
      key: 'month',
      title: '本月窗口（8–30天）',
      subtitle: '黄金组队与深度开发窗口期',
      accent: 'from-sky-500 via-indigo-500 to-violet-500',
      borderAccent: 'border-l-sky-400/70',
      badgeClass: 'badge-open',
      items: thisMonth,
    },
    {
      key: 'long',
      title: '长期开放（>30天）',
      subtitle: '高完成度工程与大厂年度旗舰赛',
      accent: 'from-emerald-500 via-teal-500 to-sky-500',
      borderAccent: 'border-l-emerald-400/70',
      badgeClass: 'badge-open',
      items: longOpen,
    },
    {
      key: 'upcoming',
      title: '即将开赛',
      subtitle: '提前占位研读赛题与组队',
      accent: 'from-violet-500 via-purple-500 to-sky-500',
      borderAccent: 'border-l-violet-400/70',
      badgeClass: 'badge-upcoming',
      items: upcoming,
    },
  ];

  const handleExportSprintIcs = () => {
    const targetContests =
      urgent.length > 0
        ? urgent.map((x) => x.contest)
        : filteredByMonth.map((x) => x.contest);
    const filename =
      urgent.length > 0
        ? 'hackradar-sprint-deadlines.ics'
        : 'hackradar-schedule.ics';
    const ok = downloadContestIcs(
      targetContests,
      filename,
      urgent.length > 0 ? '赛脉 HackRadar 本周冲刺赛程' : '赛脉 HackRadar 赛程雷达'
    );
    if (ok) {
      setExported(true);
      window.setTimeout(() => setExported(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Strip: Monthly Deadline Density Heatmap + .ics Export */}
      <section className="glass-panel border-t-2 border-t-sky-400/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h2 className="text-[15px] font-bold text-ink">月度截稿密度热力条</h2>
            <p className="text-[11.5px] text-muted mt-0.5">
              点击任意月份单元格筛选下方 4 列冲刺泳道，一键导出 `.ics` 写入系统日历（内置提前 3 天提醒）
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selectedMonth !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedMonth('all')}
                className="glass-pill h-7 px-2.5 rounded-[2px] text-[11.5px] text-muted hover:text-ink cursor-pointer"
              >
                显示全部月份
              </button>
            )}
            <button
              type="button"
              onClick={handleExportSprintIcs}
              disabled={filteredByMonth.length === 0}
              className={`chamfer-btn inline-flex items-center gap-1.5 h-8 px-3.5 text-[12px] font-semibold transition-all cursor-pointer ${
                exported
                  ? 'badge-open'
                  : 'bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-white hover:brightness-110'
              }`}
            >
              {exported ? (
                <>
                  <IconCheck className="w-3.5 h-3.5" />
                  <span>已导出 .ics</span>
                </>
              ) : (
                <>
                  <IconDownload className="w-3.5 h-3.5" />
                  <span>
                    {urgent.length > 0
                      ? `导出本周冲刺 .ics (${urgent.length})`
                      : `导出赛程 .ics (${filteredByMonth.length})`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          <button
            type="button"
            onClick={() => setSelectedMonth('all')}
            aria-pressed={selectedMonth === 'all'}
            className={`glass-sub p-2.5 text-left transition-all cursor-pointer ${
              selectedMonth === 'all'
                ? 'border-sky-400 bg-sky-500/15'
                : 'hover:border-sky-400/50'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="font-bold text-ink">ALL 窗口</span>
              <span className="text-muted">{activeScheduleItems.length}场</span>
            </div>
            <div className="h-1.5 bg-slate-500/20 mt-2 overflow-hidden">
              <div className="h-full w-full bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500" />
            </div>
          </button>

          {monthBuckets.map((bucket) => {
            const active = selectedMonth === bucket.key;
            const intensity = Math.max(18, Math.round((bucket.count / maxMonthCount) * 100));
            return (
              <button
                key={bucket.key}
                type="button"
                onClick={() => setSelectedMonth(active ? 'all' : bucket.key)}
                aria-pressed={active}
                className={`glass-sub p-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-sky-400 bg-sky-500/15'
                    : 'hover:border-sky-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-mono tabular-nums">
                  <span className="font-bold text-ink">{bucket.key}</span>
                  <span className="text-ink font-semibold">{bucket.count}场</span>
                </div>
                <div className="h-1.5 bg-slate-500/20 mt-2 overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${
                      bucket.urgentCount > 0
                        ? 'from-rose-500 via-orange-500 to-amber-400'
                        : 'from-emerald-400 via-sky-500 to-indigo-500'
                    }`}
                    style={{ width: `${intensity}%` }}
                  />
                </div>
                {bucket.urgentCount > 0 && (
                  <div className="text-[10px] urgent-date font-mono mt-1">
                    含 {bucket.urgentCount} 场 ≤7天紧急
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4 Side-by-Side Vertical Sprint Lanes (ZERO orphan horizontal trailing rows!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 items-start">
        {lanes.map((lane) => (
          <section key={lane.key} className="glass-panel overflow-hidden flex flex-col">
            <div className={`h-[3px] w-full bg-gradient-to-r ${lane.accent}`} />
            <div className="p-3 space-y-2.5">
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-400/15">
                <div className="min-w-0">
                  <h3 className="text-[13.5px] font-bold text-ink truncate">{lane.title}</h3>
                  <p className="text-[10.5px] text-muted truncate mt-0.5">{lane.subtitle}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-[2px] font-mono tabular-nums text-[10.5px] font-semibold shrink-0 ${lane.badgeClass}`}
                >
                  {lane.items.length}
                </span>
              </div>

              {lane.items.length === 0 ? (
                <div className="glass-sub p-5 text-center text-[11.5px] text-muted">
                  当前筛选下暂无赛事
                </div>
              ) : (
                <div className="space-y-2">
                  {lane.items.map((item) => (
                    <div
                      key={item.contest.id}
                      onClick={() => onOpenDetail(item.contest.id)}
                      className={`glass-sub border-l-2 ${lane.borderAccent} p-2.5 space-y-1.5 hover:border-sky-400/60 transition-colors cursor-pointer`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`px-1.5 py-[1px] rounded-[2px] font-mono tabular-nums text-[10px] font-semibold ${lane.badgeClass}`}
                        >
                          {item.countdown.compactLabel} · {formatFullDate(item.contest.submissionDeadline)}
                        </span>
                        <div onClick={(e) => e.stopPropagation()}>
                          <BookmarkSelect
                            compact
                            value={bookmarks[item.contest.id]}
                            onChange={(next) => onBookmarkChange(item.contest.id, next)}
                            contestTitle={item.contest.title}
                          />
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <BrandLogoBadge
                          brandKey={item.brandKey}
                          organizerLogo={item.contest.organizerLogo}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenDetail(item.contest.id);
                            }}
                            className="text-left text-[12.5px] font-bold text-ink title-link line-clamp-2 leading-snug cursor-pointer"
                          >
                            {item.contest.title}
                          </button>
                          <div className="text-[10.5px] text-muted truncate mt-0.5">
                            {item.contest.organizer} · {CATEGORY_LABEL[item.contest.category]}
                          </div>
                        </div>
                      </div>

                      <div
                        className="pt-1 border-t border-slate-400/15 flex items-center justify-between text-[11px]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="font-mono tabular-nums font-bold prize-accent truncate">
                          {formatShortPrize(item.contest.prizeHeadline, item.contest.prizeValueUsd)}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenDetail(item.contest.id)}
                            className="font-medium table-ext-link hover:underline cursor-pointer"
                          >
                            详情
                          </button>
                          <a
                            href={item.contest.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-muted hover:text-ink"
                          >
                            <span>官网</span>
                            <IconExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
