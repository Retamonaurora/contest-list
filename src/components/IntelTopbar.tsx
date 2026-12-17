import { useState, type ReactNode } from 'react';
import type { AuroraTheme } from '../hooks/useTheme';
import type { DirectoryTab, TopMetrics, ViewMode } from '../utils/filter';
import {
  HackRadarLogo,
  IconActivity,
  IconCalendar,
  IconCards,
  IconCheck,
  IconCompass,
  IconGift,
  IconGraduationCap,
  IconKanban,
  IconLink,
  IconMoon,
  IconSun,
  IconTable,
  IconTrophy,
} from './Icons';

interface IntelTopbarProps {
  metrics: TopMetrics;
  industryCount: number;
  researchCount: number;
  perksCount: number;
  tab: DirectoryTab;
  view: ViewMode;
  theme: AuroraTheme;
  onSelectTab: (tab: DirectoryTab) => void;
  onChangeView: (view: ViewMode) => void;
  onToggleTheme: () => void;
  onGoHome: () => void;
}

async function copyCurrentUrl(): Promise<boolean> {
  const url = window.location.href;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function IntelTopbar({
  metrics,
  industryCount,
  researchCount,
  perksCount,
  tab,
  view,
  theme,
  onSelectTab,
  onChangeView,
  onToggleTheme,
  onGoHome,
}: IntelTopbarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyCurrentUrl();
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const navItems: Array<{
    key: DirectoryTab;
    label: string;
    count: string;
    desc: string;
    icon: ReactNode;
    accent: string;
  }> = [
    {
      key: 'contests',
      label: '赛事大厅',
      count: `${industryCount}`,
      desc: '企业与开发者社区挑战赛全量检索',
      icon: <IconCompass className="w-3.5 h-3.5" />,
      accent: 'from-sky-400 via-indigo-400 to-violet-400',
    },
    {
      key: 'research',
      label: '顶会 Workshop',
      count: `${researchCount}`,
      desc: '硕博顶会科研挑战赛（CVPR/ICRA/NeurIPS等）',
      icon: <IconGraduationCap className="w-3.5 h-3.5" />,
      accent: 'from-cyan-400 via-sky-400 to-indigo-500',
    },
    {
      key: 'pulse',
      label: '热度动态',
      count: `${metrics.communityCount}`,
      desc: '社区活跃追踪与赛道风向',
      icon: <IconActivity className="w-3.5 h-3.5" />,
      accent: 'from-rose-400 via-fuchsia-400 to-violet-400',
    },
    {
      key: 'rankings',
      label: '社区榜单',
      count: '15',
      desc: '综合热度、大厂实力与高额奖金榜',
      icon: <IconTrophy className="w-3.5 h-3.5" />,
      accent: 'from-amber-400 via-orange-400 to-rose-400',
    },
    {
      key: 'timeline',
      label: '赛程雷达',
      count: `${metrics.urgentCount}`,
      desc: '按截止窗口排期冲刺并导出 .ics',
      icon: <IconCalendar className="w-3.5 h-3.5" />,
      accent: 'from-emerald-400 via-teal-400 to-sky-400',
    },
    {
      key: 'perks',
      label: '福利资源池',
      count: `${perksCount}`,
      desc: '按算力券、API额度、开发板与内推找高福利赛',
      icon: <IconGift className="w-3.5 h-3.5" />,
      accent: 'from-fuchsia-400 via-violet-400 to-sky-400',
    },
    {
      key: 'workspace',
      label: '我的工作台',
      count: `${metrics.savedCount}`,
      desc: '关注 / 备赛 / 已报名三栏看板',
      icon: <IconKanban className="w-3.5 h-3.5" />,
      accent: 'from-violet-400 via-purple-400 to-sky-400',
    },
  ];

  return (
    <header className="glass-bar">
      <div className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 lg:px-5 min-h-[48px] flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-2.5 2xl:gap-x-4 gap-y-1">
        {/* Left: Compact Architectural Brand Lockup (#01 棱镜脉波 untouched) */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 py-1.5 shrink-0 text-left group cursor-pointer"
        >
          <span className="logo-frame rounded-[2px] w-7 h-7 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
            <HackRadarLogo className="w-[20px] h-[20px]" />
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[15px] font-bold tracking-tight text-ink leading-none">
              赛脉
            </span>
            <span className="hidden 2xl:inline-block px-1.5 py-[2px] rounded-[2px] glass-sub font-mono text-[9.5px] font-semibold tracking-widest text-muted leading-none">
              HACKRADAR
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-[2px] rounded-[2px] badge-open font-mono tabular-nums text-[9.5px] font-semibold leading-none">
              <span className="w-1.5 h-1.5 bg-emerald-400 animate-pulse" />
              LIVE
            </span>
          </div>
        </button>

        {/* Center: Unified 7-Tab Architectural Rail Nav (zero clipping at 1280px / 1440px / 1600px!) */}
        <nav
          aria-label="主目录导航"
          className="order-3 xl:order-2 w-full xl:w-auto xl:flex-1 min-w-0 flex items-center xl:justify-center overflow-x-auto no-scrollbar border-t border-slate-400/15 xl:border-t-0"
        >
          <div className="flex items-stretch h-[42px] xl:h-[48px] gap-0.5">
            {navItems.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onSelectTab(item.key)}
                  aria-current={active ? 'page' : undefined}
                  title={item.desc}
                  className={`relative inline-flex items-center gap-1 px-2 xl:px-2 2xl:px-3 text-[11.5px] 2xl:text-[12.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'text-ink bg-sky-500/[0.08]'
                      : 'text-muted hover:text-ink hover:bg-slate-400/[0.07]'
                  }`}
                >
                  <span
                    className={
                      active ? 'text-sky-400 [html[data-theme=light]_&]:text-indigo-600' : ''
                    }
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  <span
                    className={`font-mono tabular-nums text-[10px] px-1 py-[0.5px] rounded-[2px] ${
                      active
                        ? 'bg-sky-500/20 text-ink border border-sky-400/35'
                        : 'glass-sub text-muted'
                    }`}
                  >
                    {item.count}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r ${item.accent}`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right: Compact Telemetry Strip + Sharp Segmented Controls */}
        <div className="order-2 xl:order-3 flex items-center gap-1.5 py-1.5 shrink-0">
          <div className="hidden 2xl:inline-flex items-center gap-2 h-7 px-2 rounded-[2px] glass-sub font-mono tabular-nums text-[11px] text-muted">
            <span>
              在报{' '}
              <strong className="text-emerald-400 [html[data-theme=light]_&]:text-emerald-700">
                {metrics.openCount}
              </strong>
            </span>
            <span className="opacity-35">|</span>
            <span>
              均热 <strong className="text-ink">{metrics.avgHeat}</strong>
            </span>
          </div>

          {tab === 'contests' && (
            <div
              role="group"
              aria-label="视图切换"
              className="glass-pill inline-flex items-center rounded-[2px] p-0.5"
            >
              <button
                type="button"
                onClick={() => onChangeView('cards')}
                aria-pressed={view === 'cards'}
                className={`inline-flex items-center gap-1 h-6 px-1.5 2xl:px-2 rounded-[1px] text-[11px] font-medium transition-all cursor-pointer ${
                  view === 'cards'
                    ? 'bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white'
                    : 'text-body hover:text-ink'
                }`}
              >
                <IconCards className="w-3 h-3" />
                <span className="hidden sm:inline">情报卡</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeView('table')}
                aria-pressed={view === 'table'}
                className={`inline-flex items-center gap-1 h-6 px-1.5 2xl:px-2 rounded-[1px] text-[11px] font-medium transition-all cursor-pointer ${
                  view === 'table'
                    ? 'bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white'
                    : 'text-body hover:text-ink'
                }`}
              >
                <IconTable className="w-3 h-3" />
                <span className="hidden sm:inline">对比表</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? '切换浅色极光毛玻璃' : '切换深色极光毛玻璃'}
            aria-label={theme === 'dark' ? '切换浅色极光主题' : '切换深色极光主题'}
            className="glass-pill inline-flex items-center gap-1 h-7 px-2 rounded-[2px] text-[11px] font-medium text-ink cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <IconSun className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden 2xl:inline">极光浅</span>
              </>
            ) : (
              <>
                <IconMoon className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden 2xl:inline">极光深</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className={`inline-flex items-center gap-1 h-7 px-2 rounded-[2px] text-[11px] font-medium transition-all cursor-pointer ${
              copied ? 'badge-open' : 'glass-pill text-ink'
            }`}
          >
            {copied ? (
              <>
                <IconCheck className="w-3 h-3" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <IconLink className="w-3 h-3 text-sky-400" />
                <span className="hidden 2xl:inline">分享</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
