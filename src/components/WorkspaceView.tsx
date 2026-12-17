import { useRef, useState, type ChangeEvent } from 'react';
import type { BookmarksMap, EnrichedContest } from '../utils/filter';
import {
  CATEGORY_LABEL,
  formatFullDate,
  formatShortPrize,
  type BookmarkState,
} from '../utils/format';
import { downloadContestIcs } from '../utils/ics';
import {
  downloadUserProfileJson,
  importUserProfileJson,
  type UserProfileBackup,
} from '../utils/profileBackup';
import { BookmarkSelect } from './BookmarkSelect';
import { BrandLogoBadge } from './ContestVisuals';
import {
  IconCheck,
  IconCompass,
  IconDownload,
  IconExternalLink,
  IconUpload,
} from './Icons';

interface WorkspaceViewProps {
  items: EnrichedContest[];
  bookmarks: BookmarksMap;
  onBookmarkChange: (contestId: string, next: BookmarkState | null) => void;
  onImportProfile: (profile: UserProfileBackup) => void;
  onBrowseContests: () => void;
  onBrowseUrgent: () => void;
  onOpenDetail: (contestId: string) => void;
}

const COLUMNS: Array<{
  state: BookmarkState;
  title: string;
  desc: string;
  accent: string;
  badgeClass: string;
}> = [
  {
    state: 'watching',
    title: '关注中',
    desc: '先收藏观望，评估赛题与投入产出',
    accent: 'from-sky-500 to-indigo-500',
    badgeClass: 'bm-watching',
  },
  {
    state: 'planning',
    title: '准备参加',
    desc: '正在组队、构思方案或搭建原型',
    accent: 'from-amber-400 to-orange-500',
    badgeClass: 'bm-planning',
  },
  {
    state: 'registered',
    title: '已报名',
    desc: '已正式锁定名额，紧盯提交截止日',
    accent: 'from-emerald-400 to-teal-500',
    badgeClass: 'bm-registered',
  },
];

export function WorkspaceView({
  items,
  bookmarks,
  onBookmarkChange,
  onImportProfile,
  onBrowseContests,
  onBrowseUrgent,
  onOpenDetail,
}: WorkspaceViewProps) {
  const [exportedIcs, setExportedIcs] = useState(false);
  const [profileToast, setProfileToast] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: 'ok' | 'error', text: string) => {
    setProfileToast({ type, text });
    window.setTimeout(() => setProfileToast(null), 3200);
  };

  const byState: Record<BookmarkState, EnrichedContest[]> = {
    watching: [],
    planning: [],
    registered: [],
  };

  for (const item of items) {
    const state = bookmarks[item.contest.id];
    if (state) {
      byState[state].push(item);
    }
  }

  for (const key of ['watching', 'planning', 'registered'] as const) {
    byState[key].sort((a, b) => a.countdown.daysLeft - b.countdown.daysLeft);
  }

  const allSavedContests = [
    ...byState.registered,
    ...byState.planning,
    ...byState.watching,
  ].map((x) => x.contest);

  const totalSaved = allSavedContests.length;

  const handleExportWorkspaceIcs = () => {
    const ok = downloadContestIcs(
      allSavedContests,
      'hackradar-my-workspace.ics',
      '赛脉 HackRadar 我的备赛日程'
    );
    if (ok) {
      setExportedIcs(true);
      window.setTimeout(() => setExportedIcs(false), 2000);
    }
  };

  const handleExportProfile = () => {
    const ok = downloadUserProfileJson();
    if (ok) {
      showToast('ok', '已导出配置 JSON（含收藏、清单、PK 与主题）');
    } else {
      showToast('error', '导出配置失败');
    }
  };

  const handleTriggerImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = importUserProfileJson(text);
      if (!result.ok || !result.profile) {
        showToast('error', result.error ?? '导入配置失败');
        return;
      }
      onImportProfile(result.profile);
      showToast(
        'ok',
        `已导入 ${result.bookmarkCount} 条收藏 · ${result.checklistCount} 份清单 · ${result.compareCount} 项 PK`
      );
    } catch {
      showToast('error', '读取配置文件失败');
    }
  };

  const hiddenFileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept="application/json,.json"
      onChange={(e) => void handleFileChange(e)}
      className="hidden"
      aria-label="导入个人配置 JSON 文件"
    />
  );

  if (totalSaved === 0) {
    return (
      <div className="space-y-3">
        {hiddenFileInput}
        {profileToast && (
          <div
            className={`max-w-xl mx-auto px-3.5 py-2 rounded-[2px] text-[12px] font-medium ${
              profileToast.type === 'ok' ? 'badge-open' : 'badge-urgent'
            }`}
          >
            {profileToast.text}
          </div>
        )}
        <div className="chamfer-card max-w-xl mx-auto my-6">
          <div className="chamfer-card-inner p-9 text-center space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-[17px] font-bold text-ink">你的个人备赛工作台还是空的</h2>
              <p className="text-[12.5px] text-muted leading-relaxed">
                在「赛事大厅」「顶会 Workshop」「赛程雷达」或「福利资源池」中收藏赛事，即可在此按三栏看板跟踪截稿并导出 `.ics`；也可以直接导入其他设备导出的 JSON 配置实现跨端同步。
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={onBrowseContests}
                className="chamfer-btn inline-flex items-center gap-1.5 h-8 px-4 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white text-[12.5px] font-medium hover:brightness-110 transition-all cursor-pointer"
              >
                <IconCompass className="w-3.5 h-3.5" />
                <span>去赛事大厅挑选</span>
              </button>
              <button
                type="button"
                onClick={onBrowseUrgent}
                className="glass-pill inline-flex items-center gap-1.5 h-8 px-3.5 rounded-[2px] text-[12px] font-medium text-ink cursor-pointer"
              >
                <span>⚡ 查看本周冲刺</span>
              </button>
              <button
                type="button"
                onClick={handleTriggerImport}
                className="glass-pill inline-flex items-center gap-1.5 h-8 px-3.5 rounded-[2px] text-[12px] font-medium text-ink cursor-pointer"
              >
                <IconUpload className="w-3.5 h-3.5 text-sky-400" />
                <span>导入配置</span>
              </button>
              <button
                type="button"
                onClick={handleExportProfile}
                className="glass-pill inline-flex items-center gap-1.5 h-8 px-3 rounded-[2px] text-[12px] text-muted hover:text-ink cursor-pointer"
              >
                <IconDownload className="w-3.5 h-3.5" />
                <span>导出配置 JSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {hiddenFileInput}

      {/* Workspace Action Header with Batch .ics Export + JSON Profile Backup/Restore */}
      <div className="glass-panel border-l-2 border-l-violet-400 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="font-bold text-ink text-[14px]">我的个人备赛工作台</span>
          <span className="glass-sub px-2 py-0.5 rounded-[2px] font-mono tabular-nums text-[11px] text-muted">
            已收藏 <strong className="text-ink">{totalSaved}</strong> 场（已报名{' '}
            {byState.registered.length} · 准备中 {byState.planning.length} · 关注{' '}
            {byState.watching.length}）
          </span>
          {profileToast && (
            <span
              className={`px-2 py-0.5 rounded-[2px] text-[11px] font-semibold ${
                profileToast.type === 'ok' ? 'badge-open' : 'badge-urgent'
              }`}
            >
              {profileToast.text}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportProfile}
            className="glass-pill inline-flex items-center gap-1.5 h-8 px-3 rounded-[2px] text-[11.5px] font-medium text-ink cursor-pointer"
          >
            <IconDownload className="w-3.5 h-3.5 text-sky-400" />
            <span>导出配置 JSON</span>
          </button>

          <button
            type="button"
            onClick={handleTriggerImport}
            className="glass-pill inline-flex items-center gap-1.5 h-8 px-3 rounded-[2px] text-[11.5px] font-medium text-ink cursor-pointer"
          >
            <IconUpload className="w-3.5 h-3.5 text-emerald-400" />
            <span>导入配置</span>
          </button>

          <button
            type="button"
            onClick={handleExportWorkspaceIcs}
            className={`chamfer-btn inline-flex items-center gap-1.5 h-8 px-3.5 text-[12px] font-semibold transition-all cursor-pointer ${
              exportedIcs
                ? 'badge-open'
                : 'bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white hover:brightness-110'
            }`}
          >
            {exportedIcs ? (
              <>
                <IconCheck className="w-3.5 h-3.5" />
                <span>已导出 .ics</span>
              </>
            ) : (
              <>
                <IconDownload className="w-3.5 h-3.5" />
                <span>导出我的赛程 .ics ({totalSaved})</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3-Column Kanban */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {COLUMNS.map((col) => {
          const list = byState[col.state];
          return (
            <section key={col.state} className="glass-panel overflow-hidden">
              <div className={`h-[3px] w-full bg-gradient-to-r ${col.accent}`} />
              <div className="p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[14px] font-bold text-ink">{col.title}</h2>
                    <p className="text-[11px] text-muted">{col.desc}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-[2px] font-mono tabular-nums text-[11px] font-semibold ${col.badgeClass}`}
                  >
                    {list.length}
                  </span>
                </div>

                {list.length === 0 ? (
                  <div className="glass-sub p-5 text-center text-[11.5px] text-muted">
                    暂无该阶段赛事
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {list.map((item) => (
                      <div
                        key={item.contest.id}
                        onClick={() => onOpenDetail(item.contest.id)}
                        className="glass-sub border-l-2 border-l-sky-400/55 p-3 space-y-2 hover:border-sky-400/60 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-1.5 py-[1px] rounded-[2px] font-mono tabular-nums text-[10.5px] font-semibold ${
                              item.isUrgent ? 'badge-urgent' : 'badge-open'
                            }`}
                          >
                            {item.countdown.label}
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
                              className="text-left text-[13px] font-bold text-ink title-link line-clamp-2 leading-snug cursor-pointer"
                            >
                              {item.contest.title}
                            </button>
                            <div className="text-[11px] text-muted truncate mt-0.5">
                              {item.contest.organizer} · {CATEGORY_LABEL[item.contest.category]}
                            </div>
                          </div>
                        </div>

                        <div
                          className="text-[11px] text-body line-clamp-1"
                          title={item.contest.deliverables}
                        >
                          交付：{item.contest.deliverables}
                        </div>

                        <div
                          className="pt-1.5 border-t border-slate-400/15 flex items-center justify-between text-[11px]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="font-mono tabular-nums font-bold prize-accent">
                            {formatShortPrize(item.contest.prizeHeadline, item.contest.prizeValueUsd)}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono tabular-nums text-muted">
                              {formatFullDate(item.contest.submissionDeadline)}
                            </span>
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
          );
        })}
      </div>
    </div>
  );
}
