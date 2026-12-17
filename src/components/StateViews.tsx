import type { ContestsDataset } from '../shared/schema';
import type { ViewMode } from '../utils/filter';
import { formatUpdatedAt } from '../utils/format';
import { IconAlertCircle, IconRotateCcw } from './Icons';

export function LoadingSkeleton({ view }: { view: ViewMode }) {
  if (view === 'table') {
    return (
      <div className="glass-panel rounded-[2px] overflow-hidden">
        <div className="h-9 glass-table-head" />
        <div className="divide-y divide-slate-400/15">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="px-4 py-2.5 flex items-center gap-4 animate-pulse">
              <div className="w-1/3 space-y-1.5">
                <div className="h-3.5 bg-slate-400/20 w-3/4" />
                <div className="h-3 bg-slate-400/15 w-full" />
              </div>
              <div className="w-1/6 h-3 bg-slate-400/15" />
              <div className="w-1/6 h-3 bg-slate-400/15" />
              <div className="w-1/6 h-3 bg-slate-400/20" />
              <div className="w-1/6 h-6 bg-slate-400/15" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div key={idx} className="chamfer-card animate-pulse">
          <div className="chamfer-card-inner overflow-hidden">
            <div className="h-[96px] bg-slate-500/20" />
            <div className="p-3 space-y-2">
              <div className="h-4 w-4/5 bg-slate-400/20" />
              <div className="h-3 w-full bg-slate-400/15" />
              <div className="h-3 w-3/4 bg-slate-400/15" />
              <div className="h-10 glass-sub" />
              <div className="flex justify-between pt-1">
                <div className="h-4 w-28 bg-slate-400/15" />
                <div className="h-6 w-16 bg-slate-400/20" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="chamfer-card max-w-lg mx-auto my-8">
      <div className="chamfer-card-inner p-8 text-center space-y-3">
        <div className="inline-flex items-center justify-center w-9 h-9 rounded-[2px] badge-urgent">
          <IconAlertCircle className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[15px] font-semibold text-ink">无法加载赛事数据</h2>
          <p className="text-[12.5px] text-muted font-mono break-all">{message}</p>
        </div>
        <div className="pt-1">
          <button
            type="button"
            onClick={onRetry}
            className="chamfer-btn inline-flex items-center gap-1.5 h-8 px-4 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white text-[12.5px] font-medium hover:brightness-110 transition-all cursor-pointer"
          >
            <IconRotateCcw className="w-3.5 h-3.5" />
            <span>重新加载</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  hasFilters,
  savedOnly,
  onReset,
}: {
  hasFilters: boolean;
  savedOnly: boolean;
  onReset: () => void;
}) {
  return (
    <div className="chamfer-card">
      <div className="chamfer-card-inner p-10 text-center space-y-3">
        <div className="space-y-1">
          <h2 className="text-[15px] font-semibold text-ink">
            {savedOnly ? '还没有符合当前筛选条件的收藏赛事' : '没有找到匹配的挑战赛'}
          </h2>
          <p className="text-[12.5px] text-muted">
            {savedOnly
              ? '可在赛事卡片右上角将其标记为「关注」「准备参加」或「已报名」。'
              : '尝试放宽关键词、切换生态或重置筛选条件。'}
          </p>
        </div>
        {hasFilters && (
          <div>
            <button
              type="button"
              onClick={onReset}
              className="chamfer-btn inline-flex items-center gap-1.5 h-8 px-4 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white text-[12.5px] font-medium hover:brightness-110 transition-all cursor-pointer"
            >
              <IconRotateCcw className="w-3.5 h-3.5" />
              <span>重置全部筛选</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function DataSourceFooter({ dataset }: { dataset: ContestsDataset | null }) {
  if (!dataset) return null;

  return (
    <footer className="w-full max-w-[1920px] mx-auto px-3 sm:px-5 lg:px-6 pt-3 pb-7">
      <div className="glass-panel rounded-[2px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-[11px] text-muted">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-body">赛脉 HackRadar 数据源</span>
          {dataset.sources.map((src) => {
            const dotClass =
              src.status === 'ok'
                ? 'bg-emerald-500'
                : src.status === 'partial'
                  ? 'bg-amber-500'
                  : 'bg-slate-400';
            return (
              <span
                key={src.name}
                title={
                  src.note ||
                  `${src.name}: 采集 ${src.fetchedCount}, 收录 ${src.acceptedCount}, 过滤 ${src.filteredOutCount}`
                }
                className="glass-sub inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] font-mono tabular-nums"
              >
                <span className={`w-1.5 h-1.5 ${dotClass}`} />
                <span className="text-ink">{src.name}</span>
                <span>{src.acceptedCount}</span>
              </span>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono tabular-nums">
          <span>同步 {formatUpdatedAt(dataset.generatedAt)}</span>
          <span className="hidden sm:inline opacity-40">|</span>
          <span className="font-sans">
            更新：<code className="font-mono text-ink">npm run sync</code> · 导入：
            <code className="font-mono text-ink">npm run add-url -- &lt;url&gt;</code>
          </span>
        </div>
      </div>
    </footer>
  );
}
