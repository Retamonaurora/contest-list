import type { RefObject } from 'react';
import type { ContestCategory, ContestMode, ContestRegion } from '../shared/schema';
import type {
  CommunityPulseStat,
  FilterState,
  QuickPreset,
  SortOption,
  StatusFilter,
} from '../utils/filter';
import {
  CATEGORY_ACCENT_BAR,
  CATEGORY_LABEL,
  CATEGORY_ORDER,
  formatUsdPool,
} from '../utils/format';
import { IconBookmark, IconChevronDown, IconRotateCcw, IconSearch, IconX } from './Icons';

interface FilterBarProps {
  filters: FilterState;
  categoryCounts: Record<'all' | ContestCategory, number>;
  communityStats: CommunityPulseStat[];
  matchedCount: number;
  totalCount: number;
  totalPrizeUsd: number;
  savedCount: number;
  hasActiveFilters: boolean;
  searchInputRef: RefObject<HTMLInputElement>;
  onUpdate: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  onReset: () => void;
}

const PRESET_OPTIONS: Array<{ key: QuickPreset; label: string }> = [
  { key: 'high-prize', label: '高额 ≥10万' },
  { key: 'urgent', label: '7天冲刺' },
  { key: 'flagship', label: '大厂旗舰' },
  { key: 'global-hack', label: '全球黑客松' },
];

export function FilterBar({
  filters,
  categoryCounts,
  communityStats,
  matchedCount,
  totalCount,
  totalPrizeUsd,
  savedCount,
  hasActiveFilters,
  searchInputRef,
  onUpdate,
  onReset,
}: FilterBarProps) {
  const categoryOptions: Array<{ key: 'all' | ContestCategory; label: string }> = [
    { key: 'all', label: '全部' },
    ...CATEGORY_ORDER.map((cat) => ({ key: cat, label: CATEGORY_LABEL[cat] })),
  ];

  const brandOptions = communityStats;

  return (
    <section aria-label="多维筛选栏" className="sticky top-0 z-30 glass-dock">
      <div className="w-full max-w-[1920px] mx-auto px-3 sm:px-5 lg:px-6 py-2 space-y-1.5">
        {/* Sub-row A: Edge-to-Edge Category Tabs (Left) + Quick Presets & Telemetry Readout (Right) */}
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full min-w-0">
            {categoryOptions.map(({ key, label }) => {
              const active = filters.cat === key;
              const count = categoryCounts[key] ?? 0;
              const gradient =
                key === 'all'
                  ? 'from-sky-500 via-indigo-500 to-violet-500'
                  : CATEGORY_ACCENT_BAR[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdate('cat', key)}
                  aria-pressed={active}
                  className={`relative inline-flex items-center gap-1.5 h-[27px] px-2.5 rounded-[2px] text-[12px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 text-ink border border-sky-400/50 font-semibold'
                      : 'glass-pill text-body hover:text-ink'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`font-mono tabular-nums text-[10.5px] ${
                      active ? 'text-ink' : 'text-muted'
                    }`}
                  >
                    {count}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r ${gradient}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 max-w-full min-w-0">
            {PRESET_OPTIONS.map((preset) => {
              const active = filters.preset === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => onUpdate('preset', active ? 'none' : preset.key)}
                  aria-pressed={active}
                  className={`inline-flex items-center h-[27px] px-2.5 rounded-[2px] text-[11.5px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'chamfer-btn bg-gradient-to-r from-amber-500 via-rose-500 to-fuchsia-500 text-white font-semibold'
                      : 'glass-pill text-body hover:text-ink border-l-2 border-l-amber-400/60'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}

            <div className="hidden lg:inline-flex items-center gap-1.5 h-[27px] px-2.5 rounded-[2px] glass-sub font-mono tabular-nums text-[11px] text-muted">
              <span>
                <strong className="text-ink">{matchedCount}</strong>/{totalCount}
              </span>
              <span className="opacity-35">·</span>
              <span className="prize-accent font-semibold">{formatUsdPool(totalPrizeUsd)}</span>
            </div>
          </div>
        </div>

        {/* Sub-row B: Full-Width Elastic Search Input (ZERO dead void!) + Right-Anchored Crisp Controls */}
        <div className="flex flex-wrap items-center gap-1.5 w-full min-w-0">
          <div className="relative flex-1 min-w-[200px] max-w-full">
            <IconSearch className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted" />
            <input
              ref={searchInputRef}
              type="text"
              value={filters.q}
              onChange={(e) => onUpdate('q', e.target.value)}
              placeholder="搜大厂赛事、社区、技术栈、交付物、奖励…"
              aria-label="搜索赛事"
              className="glass-input w-full h-[30px] pl-8 pr-7 rounded-[2px] text-[12px] placeholder:text-slate-400"
            />
            {filters.q ? (
              <button
                type="button"
                onClick={() => onUpdate('q', '')}
                aria-label="清空搜索"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-muted hover:text-ink cursor-pointer"
              >
                <IconX className="w-3 h-3" />
              </button>
            ) : (
              <kbd className="pointer-events-none hidden sm:inline-flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 h-4 px-1 rounded-[1px] glass-sub text-[10px] font-mono text-muted">
                /
              </kbd>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto max-w-full min-w-0">
            <CompactSelect
              ariaLabel="按生态或品牌筛选"
              prefix="生态"
              value={filters.brand}
              onChange={(v) => onUpdate('brand', v)}
              options={[
                { value: 'all', label: '全部社区' },
                ...brandOptions.map((c) => ({
                  value: c.brandKey,
                  label: `${c.shortLabel} (${c.totalCount})`,
                })),
              ]}
            />

            <CompactSelect
              ariaLabel="按状态筛选"
              prefix="状态"
              value={filters.status}
              onChange={(v) => onUpdate('status', v as StatusFilter)}
              options={[
                { value: 'all', label: '全部' },
                { value: 'open', label: '正在报名' },
                { value: 'urgent', label: '≤7天截止' },
                { value: 'upcoming', label: '即将开始' },
                { value: 'closed', label: '评审/已结束' },
              ]}
            />

            <CompactSelect
              ariaLabel="按地区筛选"
              prefix="地区"
              value={filters.region}
              onChange={(v) => onUpdate('region', v as 'all' | ContestRegion)}
              options={[
                { value: 'all', label: '全部' },
                { value: 'domestic', label: '国内' },
                { value: 'global', label: '全球' },
              ]}
            />

            <CompactSelect
              ariaLabel="按形式筛选"
              prefix="形式"
              value={filters.mode}
              onChange={(v) => onUpdate('mode', v as 'all' | ContestMode)}
              options={[
                { value: 'all', label: '全部' },
                { value: 'online', label: '线上' },
                { value: 'offline', label: '线下' },
                { value: 'hybrid', label: '混合' },
              ]}
            />

            <CompactSelect
              ariaLabel="排序方式"
              prefix="排序"
              value={filters.sort}
              onChange={(v) => onUpdate('sort', v as SortOption)}
              options={[
                { value: 'deadline', label: '截止最近' },
                { value: 'heat', label: '热度最高' },
                { value: 'prize', label: '奖金最高' },
                { value: 'newest', label: '最新发布' },
              ]}
            />

            <button
              type="button"
              onClick={() => onUpdate('activeOnly', !filters.activeOnly)}
              aria-pressed={filters.activeOnly}
              className={`inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[2px] text-[11.5px] font-medium transition-all cursor-pointer ${
                filters.activeOnly ? 'badge-open' : 'glass-pill text-body hover:text-ink'
              }`}
            >
              <span>隐藏已结束</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdate('saved', !filters.saved)}
              aria-pressed={filters.saved}
              className={`inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[2px] text-[11.5px] font-medium transition-all cursor-pointer ${
                filters.saved ? 'badge-upcoming' : 'glass-pill text-body hover:text-ink'
              }`}
            >
              <IconBookmark className={`w-3 h-3 ${filters.saved ? 'fill-current' : ''}`} />
              <span>仅看收藏</span>
              {savedCount > 0 && (
                <span className="font-mono tabular-nums text-[10.5px] opacity-85">
                  {savedCount}
                </span>
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onReset}
                className="glass-pill inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[2px] text-[11.5px] text-muted hover:text-ink cursor-pointer"
              >
                <IconRotateCcw className="w-3 h-3" />
                <span>重置</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

interface CompactSelectProps {
  ariaLabel: string;
  prefix: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}

function CompactSelect({
  ariaLabel,
  prefix,
  value,
  onChange,
  options,
}: CompactSelectProps) {
  const hasMatch = options.some((opt) => opt.value === value);
  const safeValue = hasMatch ? value : (options[0]?.value ?? '');
  const isFiltered = hasMatch && safeValue !== 'all' && safeValue !== 'deadline';
  return (
    <div className="relative inline-flex items-center">
      <span className="pointer-events-none absolute left-2 text-[11px] text-muted select-none">
        {prefix}:
      </span>
      <select
        aria-label={ariaLabel}
        value={safeValue}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none h-[30px] pl-[42px] pr-6 rounded-[2px] text-[11.5px] font-medium cursor-pointer transition-all focus:outline-none focus:ring-1 focus:ring-sky-400/60 ${
          isFiltered ? 'badge-upcoming' : 'glass-pill text-ink'
        }`}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <IconChevronDown className="pointer-events-none absolute right-1.5 w-3 h-3 text-muted" />
    </div>
  );
}
