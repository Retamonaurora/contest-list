import type { ContestsDataset } from '../shared/schema';
import type {
  CommunityPulseStat,
  EnrichedContest,
  HotTagStat,
  TopMetrics,
} from '../utils/filter';
import {
  CATEGORY_LABEL,
  formatFullDate,
  formatShortPrize,
  formatUpdatedAt,
  formatUsdPool,
} from '../utils/format';
import { BrandLogoBadge } from './ContestVisuals';
import { IconArrowRight, IconExternalLink, IconFlame } from './Icons';

interface PulseViewProps {
  items: EnrichedContest[];
  dataset: ContestsDataset | null;
  metrics: TopMetrics;
  communityStats: CommunityPulseStat[];
  hotTags: HotTagStat[];
  onSelectBrand: (brandKey: string) => void;
  onSelectTag: (tag: string) => void;
  onJumpUrgent: () => void;
  onOpenDetail: (contestId: string) => void;
}

const TAG_GRADIENTS = [
  'from-sky-500 to-violet-500',
  'from-violet-500 to-fuchsia-500',
  'from-rose-500 to-amber-500',
  'from-emerald-500 to-sky-500',
  'from-indigo-500 to-cyan-400',
  'from-amber-500 to-rose-500',
];

export function PulseView({
  items,
  dataset,
  metrics,
  communityStats,
  hotTags,
  onSelectBrand,
  onSelectTag,
  onJumpUrgent,
  onOpenDetail,
}: PulseViewProps) {
  const activeCommunities = communityStats
    .filter((c) => c.brandKey !== 'generic')
    .slice(0, 14);

  const urgentItems = items
    .filter((x) => x.isUrgent)
    .sort((a, b) => a.countdown.daysLeft - b.countdown.daysLeft)
    .slice(0, 8);

  const maxTagCount = hotTags[0]?.count || 1;
  const totalFilteredOut =
    dataset?.sources.reduce((acc, s) => acc + s.filteredOutCount, 0) ?? 0;

  return (
    <div className="space-y-4">
      {/* Top KPI Strip (45° Chamfered HUD Frames) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          label="全网热榜指数"
          value={`${metrics.avgHeat}`}
          unit="/100"
          sub="综合奖金、紧迫度与大厂权重"
          accent="from-sky-500 via-violet-500 to-fuchsia-500"
        />
        <KpiCard
          label="活跃生态社区"
          value={`${metrics.communityCount}`}
          unit="个"
          sub="覆盖国内外一线企业与开源社区"
          accent="from-emerald-500 via-teal-500 to-sky-500"
        />
        <KpiCard
          label="7天冲刺赛事"
          value={`${metrics.urgentCount}`}
          unit="场"
          sub={`当前共 ${metrics.openCount} 场开放报名中`}
          accent="from-rose-500 via-orange-500 to-amber-400"
        />
        <KpiCard
          label="全网总奖金池"
          value={formatUsdPool(metrics.totalPrizeUsd)}
          unit="USD等值"
          sub={`已收录 ${metrics.total} 场非高校挑战赛`}
          accent="from-amber-400 via-fuchsia-500 to-indigo-500"
        />
      </div>

      {/* Balanced 2-Column Live Dashboard (Left & Right aligned cleanly to baseline) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left (7 cols): Community Live Activity Feed + Data Source Health Monitor */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <section className="glass-panel border-t-2 border-t-sky-400/70 p-4 space-y-3 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-bold text-ink flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-400 animate-pulse" />
                  <span>生态社区活跃动态流</span>
                </h2>
                <p className="text-[11.5px] text-muted mt-0.5">
                  追踪各大厂与开源社区最新赛题动态，点击社区直达该生态全部挑战赛
                </p>
              </div>
              <span className="glass-sub px-2 py-0.5 rounded-[2px] font-mono text-[11px] text-muted">
                TOP {activeCommunities.length}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeCommunities.map((comm) => (
                <div
                  key={comm.brandKey}
                  className="glass-sub border-l-2 border-l-sky-400/50 p-3 space-y-2 hover:border-sky-400/60 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectBrand(comm.brandKey)}
                      className="flex items-center gap-2 min-w-0 text-left group cursor-pointer"
                    >
                      <BrandLogoBadge
                        brandKey={comm.brandKey}
                        organizerLogo={comm.sampleLogo}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-ink truncate title-link">
                          {comm.label}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10.5px] text-muted font-mono tabular-nums">
                          <span>在报 {comm.openCount}/{comm.totalCount}</span>
                          {comm.urgentCount > 0 && (
                            <span className="urgent-date font-semibold">
                              · {comm.urgentCount}场紧急
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[2px] glass-pill font-mono tabular-nums text-[11px] font-semibold text-amber-400 [html[data-theme=light]_&]:text-amber-700 shrink-0">
                      <IconFlame className="w-3 h-3" />
                      {comm.avgHeat}
                    </span>
                  </div>

                  <div className="space-y-1 pt-0.5">
                    {comm.items.slice(0, 2).map((item) => (
                      <button
                        key={item.contest.id}
                        type="button"
                        onClick={() => onOpenDetail(item.contest.id)}
                        className="w-full text-left flex items-center justify-between gap-2 px-2 py-1 rounded-[2px] hover:bg-slate-400/10 transition-colors text-[11.5px] group cursor-pointer"
                      >
                        <span className="text-body group-hover:text-ink truncate">
                          {item.contest.title}
                        </span>
                        <span className="font-mono tabular-nums text-[10.5px] text-muted shrink-0">
                          {formatShortPrize(item.contest.prizeHeadline, item.contest.prizeValueUsd)}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="pt-1 flex items-center justify-between text-[11px] border-t border-slate-400/15">
                    <span className="font-mono tabular-nums text-muted">
                      奖池 {formatUsdPool(comm.totalPrizeUsd)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectBrand(comm.brandKey)}
                      className="inline-flex items-center gap-1 font-medium table-ext-link hover:underline cursor-pointer"
                    >
                      <span>查看全部 {comm.totalCount} 场</span>
                      <IconArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom-Left Balance Module: Data Source Collection & Filter Health Monitor */}
          {dataset && (
            <section className="chamfer-card">
              <div className="chamfer-card-inner p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[14px] font-bold text-ink">
                      数据源采集与过滤健康监控
                    </h2>
                    <p className="text-[11px] text-muted mt-0.5">
                      自动剔除纯高校学科赛、测试占位与过期低质条目（本次共过滤{' '}
                      <strong className="font-mono text-ink">{totalFilteredOut}</strong> 项）
                    </p>
                  </div>
                  <span className="glass-sub px-2 py-0.5 rounded-[2px] font-mono tabular-nums text-[10.5px] text-muted">
                    最近同步 {formatUpdatedAt(dataset.generatedAt)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {dataset.sources.map((src) => {
                    const statusBadge =
                      src.status === 'ok'
                        ? 'badge-open'
                        : src.status === 'partial'
                          ? 'badge-urgent'
                          : 'badge-neutral';
                    const statusText =
                      src.status === 'ok'
                        ? 'ONLINE'
                        : src.status === 'partial'
                          ? 'PARTIAL'
                          : 'FALLBACK';
                    return (
                      <div
                        key={src.name}
                        className="glass-sub border-l-2 border-l-emerald-400/60 p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-bold text-ink truncate">
                            {src.name}
                          </span>
                          <span
                            className={`px-1.5 py-[1px] rounded-[2px] font-mono text-[9.5px] font-bold ${statusBadge}`}
                          >
                            {statusText}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 font-mono tabular-nums text-[11px] text-muted">
                          <span>
                            抓取 <strong className="text-ink">{src.fetchedCount}</strong>
                          </span>
                          <span>
                            收录 <strong className="text-emerald-400 [html[data-theme=light]_&]:text-emerald-700">{src.acceptedCount}</strong>
                          </span>
                          <span>
                            过滤 <strong className="text-rose-400 [html[data-theme=light]_&]:text-rose-600">{src.filteredOutCount}</strong>
                          </span>
                        </div>
                        {src.note && (
                          <div className="text-[10.5px] text-muted truncate" title={src.note}>
                            {src.note}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right (5 cols): Hot Tech Track Windvane + 7-Day Sprint Countdown Radar */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <section className="glass-panel border-t-2 border-t-violet-400/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[14.5px] font-bold text-ink">热门技术赛道风向标</h2>
                <p className="text-[11px] text-muted mt-0.5">
                  点击标签即刻筛选对应技术方向挑战赛
                </p>
              </div>
              <span className="glass-sub px-2 py-0.5 rounded-[2px] font-mono text-[10.5px] text-muted">
                按赛题密度与热度
              </span>
            </div>

            <div className="space-y-2.5">
              {hotTags.map((tagStat, idx) => {
                const widthPct = Math.max(18, Math.round((tagStat.count / maxTagCount) * 100));
                const barGradient = TAG_GRADIENTS[idx % TAG_GRADIENTS.length];
                return (
                  <button
                    key={tagStat.tag}
                    type="button"
                    onClick={() => onSelectTag(tagStat.tag)}
                    className="w-full text-left group space-y-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-mono font-semibold text-ink group-hover:text-sky-400 transition-colors">
                        #{tagStat.tag}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-muted">
                        <strong className="text-ink">{tagStat.count}</strong> 场 · 均热{' '}
                        <strong className="text-amber-400 [html[data-theme=light]_&]:text-amber-700">
                          {tagStat.avgHeat}
                        </strong>
                      </span>
                    </div>
                    <div className="h-2 bg-slate-500/20 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${barGradient} transition-all duration-300 group-hover:brightness-110`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="glass-panel border-t-2 border-t-rose-400/70 p-4 space-y-3 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14.5px] font-bold text-ink flex items-center gap-1.5">
                <span>⚡ 7天冲刺倒计时雷达</span>
              </h2>
              <button
                type="button"
                onClick={onJumpUrgent}
                className="text-[11.5px] font-medium table-ext-link hover:underline cursor-pointer"
              >
                全部冲刺 →
              </button>
            </div>

            {urgentItems.length === 0 ? (
              <p className="text-[12px] text-muted py-4 text-center">
                暂无 7 天内截止的紧急赛题
              </p>
            ) : (
              <div className="space-y-2">
                {urgentItems.map((item) => (
                  <div
                    key={item.contest.id}
                    onClick={() => onOpenDetail(item.contest.id)}
                    className="glass-sub border-l-2 border-l-rose-500/75 p-2.5 flex items-center justify-between gap-2.5 hover:border-sky-400/55 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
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
                          className="text-left text-[12.5px] font-semibold text-ink title-link truncate block max-w-full cursor-pointer"
                        >
                          {item.contest.title}
                        </button>
                        <div className="text-[10.5px] text-muted flex items-center gap-1.5 font-mono tabular-nums">
                          <span>{CATEGORY_LABEL[item.contest.category]}</span>
                          <span>·</span>
                          <span>{formatFullDate(item.contest.submissionDeadline)}</span>
                          <span>·</span>
                          <span className="prize-accent font-semibold">
                            {formatShortPrize(item.contest.prizeHeadline, item.contest.prizeValueUsd)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="badge-urgent px-1.5 py-0.5 rounded-[2px] font-mono tabular-nums text-[10.5px] font-bold">
                        {item.countdown.compactLabel}
                      </span>
                      <a
                        href={item.contest.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="直达官网"
                        aria-label={`打开 ${item.contest.title}`}
                        className="glass-pill p-1 rounded-[2px] text-ink"
                      >
                        <IconExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  unit,
  sub,
  accent,
}: {
  label: string;
  value: string;
  unit: string;
  sub: string;
  accent: string;
}) {
  return (
    <div className="chamfer-card">
      <div className="chamfer-card-inner relative overflow-hidden">
        <div className={`h-[3px] w-full bg-gradient-to-r ${accent}`} />
        <div className="p-3.5 space-y-1">
          <div className="text-[11px] font-medium text-muted uppercase tracking-wider">{label}</div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-[24px] font-bold tracking-tight text-ink leading-none">
              {value}
            </span>
            <span className="text-[11px] text-muted font-mono">{unit}</span>
          </div>
          <div className="text-[11px] text-muted truncate">{sub}</div>
        </div>
      </div>
    </div>
  );
}
