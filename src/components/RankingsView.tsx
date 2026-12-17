import { useMemo } from 'react';
import type { ContestCategory } from '../shared/schema';
import type { CommunityPulseStat, EnrichedContest } from '../utils/filter';
import {
  CATEGORY_ACCENT_BAR,
  CATEGORY_LABEL,
  CATEGORY_ORDER,
  formatFullDate,
  formatShortPrize,
  formatUsdPool,
} from '../utils/format';
import { preprocessContestIntel } from '../utils/preprocess';
import { BrandLogoBadge, ContestCoverBanner } from './ContestVisuals';
import { IconArrowRight, IconExternalLink, IconFlame, IconTrophy } from './Icons';

interface RankingsViewProps {
  items: EnrichedContest[];
  communityStats: CommunityPulseStat[];
  onSelectBrand: (brandKey: string) => void;
  onSelectCategory: (cat: ContestCategory) => void;
  onOpenDetail: (contestId: string) => void;
}

function RankMedal({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="chamfer-tag w-6 h-6 bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 text-slate-950 font-mono text-[12px] font-extrabold inline-flex items-center justify-center shrink-0">
        1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="chamfer-tag w-6 h-6 bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400 text-slate-950 font-mono text-[12px] font-extrabold inline-flex items-center justify-center shrink-0">
        2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="chamfer-tag w-6 h-6 bg-gradient-to-br from-orange-300 via-amber-500 to-amber-700 text-white font-mono text-[12px] font-extrabold inline-flex items-center justify-center shrink-0">
        3
      </span>
    );
  }
  return (
    <span className="w-6 h-6 rounded-[2px] glass-sub font-mono text-[11.5px] font-semibold text-muted inline-flex items-center justify-center shrink-0">
      {rank}
    </span>
  );
}

export function RankingsView({
  items,
  communityStats,
  onSelectBrand,
  onSelectCategory,
  onOpenDetail,
}: RankingsViewProps) {
  const topHeat = useMemo(
    () =>
      [...items]
        .sort((a, b) => b.heatScore - a.heatScore || b.contest.prizeValueUsd - a.contest.prizeValueUsd)
        .slice(0, 15),
    [items]
  );

  const topBrands = useMemo(
    () => communityStats.filter((c) => c.brandKey !== 'generic').slice(0, 12),
    [communityStats]
  );

  const topPrizes = useMemo(
    () =>
      [...items]
        .filter((x) => x.contest.prizeValueUsd > 0)
        .sort((a, b) => b.contest.prizeValueUsd - a.contest.prizeValueUsd)
        .slice(0, 10),
    [items]
  );

  const categoryMatrix = useMemo(() => {
    const rows = CATEGORY_ORDER.map((cat) => {
      const catItems = items.filter((x) => x.contest.category === cat);
      const openCount = catItems.filter((x) => x.effectiveStatus === 'open').length;
      const avgHeat =
        catItems.length > 0
          ? Math.round(catItems.reduce((acc, x) => acc + x.heatScore, 0) / catItems.length)
          : 0;
      const totalPrizeUsd = catItems.reduce((acc, x) => acc + (x.contest.prizeValueUsd || 0), 0);
      return {
        category: cat,
        label: CATEGORY_LABEL[cat],
        count: catItems.length,
        openCount,
        avgHeat,
        totalPrizeUsd,
      };
    });
    return rows.sort((a, b) => b.totalPrizeUsd - a.totalPrizeUsd || b.count - a.count);
  }, [items]);

  const maxCategoryPrize = Math.max(...categoryMatrix.map((r) => r.totalPrizeUsd), 1);

  const soloDarkHorses = useMemo(() => {
    return items
      .filter((x) => x.effectiveStatus === 'open')
      .map((item) => {
        const intel = preprocessContestIntel(item);
        return { item, intel };
      })
      .filter(({ intel }) => intel.fit.openToIndividuals)
      .sort((a, b) => {
        const scoreA =
          a.item.heatScore +
          (a.item.contest.perks.length >= 2 ? 6 : 0) -
          a.intel.deliverablesList.length * 2;
        const scoreB =
          b.item.heatScore +
          (b.item.contest.perks.length >= 2 ? 6 : 0) -
          b.intel.deliverablesList.length * 2;
        return scoreB - scoreA || b.item.contest.prizeValueUsd - a.item.contest.prizeValueUsd;
      })
      .slice(0, 5);
  }, [items]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
      {/* Main Left Column (7 cols): Top 15 Heat + 6-Track Matrix + Solo Dark Horses */}
      <div className="xl:col-span-7 space-y-4">
        <section className="glass-panel border-t-2 border-t-amber-400/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15.5px] font-bold text-ink flex items-center gap-2">
                <IconFlame className="w-4 h-4 text-amber-400" />
                <span>综合热度 Top 15 赛事榜</span>
              </h2>
              <p className="text-[11.5px] text-muted mt-0.5">
                综合奖金规模、实时报名热度、截止紧迫度与大厂生态权重排序
              </p>
            </div>
            <span className="badge-urgent px-2 py-0.5 rounded-[2px] font-mono text-[10.5px] font-semibold">
              HOT 15
            </span>
          </div>

          <div className="space-y-2">
            {topHeat.map((item, idx) => {
              const rank = idx + 1;
              return (
                <div
                  key={item.contest.id}
                  onClick={() => onOpenDetail(item.contest.id)}
                  className="glass-sub border-l-2 border-l-transparent hover:border-l-sky-400 p-2.5 flex items-center gap-3 hover:border-sky-400/50 transition-all cursor-pointer"
                >
                  <RankMedal rank={rank} />

                  <div className="hidden sm:block w-16 h-11 rounded-[2px] overflow-hidden shrink-0 border border-white/15">
                    <ContestCoverBanner
                      coverImage={item.contest.coverImage}
                      brandKey={item.brandKey}
                      category={item.contest.category}
                      title={item.contest.title}
                      heightClass="h-full"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <BrandLogoBadge
                        brandKey={item.brandKey}
                        organizerLogo={item.contest.organizerLogo}
                        size="xs"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetail(item.contest.id);
                        }}
                        className="text-left text-[13px] font-bold text-ink title-link truncate cursor-pointer"
                      >
                        {item.contest.title}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted">
                      <span className="truncate max-w-[160px]">{item.contest.organizer}</span>
                      <span>·</span>
                      <span>{CATEGORY_LABEL[item.contest.category]}</span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">
                        截稿 {formatFullDate(item.contest.submissionDeadline)}
                      </span>
                    </div>
                  </div>

                  <div className="hidden md:flex flex-col items-end gap-1 w-24 shrink-0">
                    <div className="font-mono tabular-nums text-[11.5px] font-bold text-amber-400 [html[data-theme=light]_&]:text-amber-700">
                      🔥 {item.heatScore}
                    </div>
                    <div className="w-full h-1.5 bg-slate-500/20 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-500"
                        style={{ width: `${item.heatScore}%` }}
                      />
                    </div>
                  </div>

                  <div
                    className="flex flex-col items-end gap-1 shrink-0 min-w-[90px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="font-mono tabular-nums text-[12px] font-bold prize-accent">
                      {formatShortPrize(item.contest.prizeHeadline, item.contest.prizeValueUsd)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(item.contest.id)}
                        className="text-[11px] font-medium table-ext-link hover:underline cursor-pointer"
                      >
                        详情
                      </button>
                      <a
                        href={item.contest.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[11px] text-muted hover:text-ink"
                      >
                        <span>官网</span>
                        <IconExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom-Left Balance Module 1: 6-Track Heat & Prize Density Matrix */}
        <section className="glass-panel border-t-2 border-t-violet-400/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-bold text-ink">6 大赛道热度与奖金密度矩阵</h2>
              <p className="text-[11px] text-muted mt-0.5">
                点击任意赛道行，直接跳转赛事大厅筛选该分类全部挑战赛
              </p>
            </div>
            <span className="glass-sub px-2 py-0.5 rounded-[2px] font-mono text-[10.5px] text-muted">
              6 TRACKS
            </span>
          </div>

          <div className="space-y-2">
            {categoryMatrix.map((row) => {
              const prizePct = Math.max(12, Math.round((row.totalPrizeUsd / maxCategoryPrize) * 100));
              return (
                <button
                  key={row.category}
                  type="button"
                  onClick={() => onSelectCategory(row.category)}
                  className="w-full glass-sub rounded-[2px] px-3 py-2 text-left hover:border-sky-400/55 transition-colors space-y-1.5 group cursor-pointer"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 bg-gradient-to-r ${CATEGORY_ACCENT_BAR[row.category]}`}
                      />
                      <span className="font-bold text-ink group-hover:text-sky-400 transition-colors">
                        {row.label}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-muted">
                        在报 {row.openCount}/{row.count}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono tabular-nums text-[11px]">
                      <span className="text-amber-400 [html[data-theme=light]_&]:text-amber-700 font-semibold">
                        均热 {row.avgHeat}
                      </span>
                      <span className="prize-accent font-bold">
                        {formatUsdPool(row.totalPrizeUsd)}
                      </span>
                      <IconArrowRight className="w-3 h-3 text-muted group-hover:text-ink" />
                    </div>
                  </div>
                  <div className="h-1.5 bg-slate-500/20 overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${CATEGORY_ACCENT_BAR[row.category]}`}
                      style={{ width: `${prizePct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom-Left Balance Module 2: Solo-Friendly / Low-Barrier Dark Horses Top 5 */}
        <section className="glass-panel border-t-2 border-t-emerald-400/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-bold text-ink">
                单人可报 / 低门槛黑马速览 Top 5
              </h2>
              <p className="text-[11px] text-muted mt-0.5">
                筛选正在报名、支持个人参赛且交付轻便 / 福利丰厚的高性价比赛题
              </p>
            </div>
            <span className="badge-open px-2 py-0.5 rounded-[2px] font-mono text-[10.5px] font-semibold">
              SOLO READY
            </span>
          </div>

          <div className="space-y-1.5">
            {soloDarkHorses.map(({ item, intel }, idx) => (
              <button
                key={item.contest.id}
                type="button"
                onClick={() => onOpenDetail(item.contest.id)}
                className="w-full text-left glass-sub rounded-[2px] px-3 py-2 flex items-center justify-between gap-2.5 hover:border-emerald-400/55 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono tabular-nums text-[11px] font-bold text-emerald-400 [html[data-theme=light]_&]:text-emerald-700 w-5 shrink-0">
                    0{idx + 1}
                  </span>
                  <BrandLogoBadge
                    brandKey={item.brandKey}
                    organizerLogo={item.contest.organizerLogo}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-bold text-ink group-hover:text-sky-400 truncate transition-colors">
                      {item.contest.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-muted font-mono">
                      <span>{item.contest.teamSize}</span>
                      <span>·</span>
                      <span>交付 {intel.deliverablesList.length} 项</span>
                      {item.contest.perks[0] && (
                        <>
                          <span>·</span>
                          <span>{item.contest.perks[0]}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                  <span className="text-[12px] font-bold prize-accent">
                    {formatShortPrize(item.contest.prizeHeadline, item.contest.prizeValueUsd)}
                  </span>
                  <span className="text-[10.5px] text-muted hidden sm:inline">
                    {item.countdown.compactLabel}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Right Column (5 cols): Brand Power Ranking + Top 10 Prize Pool */}
      <div className="xl:col-span-5 space-y-4">
        <section className="glass-panel border-t-2 border-t-sky-400/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-bold text-ink flex items-center gap-1.5">
                <IconTrophy className="w-4 h-4 text-sky-400" />
                <span>企业与社区实力排行榜</span>
              </h2>
              <p className="text-[11px] text-muted mt-0.5">
                点击任意企业或社区行，跳转赛事大厅查看其全部赛题
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            {topBrands.map((brand, idx) => (
              <button
                key={brand.brandKey}
                type="button"
                onClick={() => onSelectBrand(brand.brandKey)}
                className="w-full glass-sub rounded-[2px] px-2.5 py-2 flex items-center justify-between gap-2 hover:border-sky-400/55 transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <RankMedal rank={idx + 1} />
                  <BrandLogoBadge
                    brandKey={brand.brandKey}
                    organizerLogo={brand.sampleLogo}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-ink group-hover:text-sky-400 truncate transition-colors">
                      {brand.label}
                    </div>
                    <div className="text-[10.5px] text-muted font-mono tabular-nums">
                      在报 {brand.openCount} · 共 {brand.totalCount} 场 · 均热 {brand.avgHeat}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono tabular-nums text-[11.5px] font-semibold prize-accent">
                    {formatUsdPool(brand.totalPrizeUsd)}
                  </span>
                  <IconArrowRight className="w-3.5 h-3.5 text-muted group-hover:text-ink transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="glass-panel border-t-2 border-t-emerald-400/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14.5px] font-bold text-ink">高额奖金榜 Top 10</h2>
            <span className="glass-sub px-2 py-0.5 rounded-[2px] font-mono text-[10.5px] text-muted">
              按 USD 等值
            </span>
          </div>

          <div className="space-y-1.5">
            {topPrizes.map((item, idx) => (
              <button
                key={item.contest.id}
                type="button"
                onClick={() => onOpenDetail(item.contest.id)}
                className="w-full text-left glass-sub rounded-[2px] px-2.5 py-2 flex items-center justify-between gap-2 hover:border-amber-400/55 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono tabular-nums text-[11px] font-bold text-muted w-5 text-center shrink-0">
                    #{idx + 1}
                  </span>
                  <BrandLogoBadge
                    brandKey={item.brandKey}
                    organizerLogo={item.contest.organizerLogo}
                    size="xs"
                  />
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-ink group-hover:text-sky-400 truncate transition-colors">
                      {item.contest.title}
                    </div>
                    <div className="text-[10.5px] text-muted truncate">
                      {item.contest.organizer}
                    </div>
                  </div>
                </div>

                <span className="font-mono tabular-nums text-[12px] font-bold text-amber-400 [html[data-theme=light]_&]:text-amber-700 shrink-0">
                  {formatShortPrize(item.contest.prizeHeadline, item.contest.prizeValueUsd)}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
