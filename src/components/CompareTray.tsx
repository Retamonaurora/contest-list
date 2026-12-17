import { MAX_COMPARE_ITEMS } from '../hooks/useCompare';
import type { EnrichedContest } from '../utils/filter';
import { BrandLogoBadge } from './ContestVisuals';
import { IconScale, IconX } from './Icons';

interface CompareTrayProps {
  items: EnrichedContest[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onOpenCompare: () => void;
}

export function CompareTray({
  items,
  onRemove,
  onClear,
  onOpenCompare,
}: CompareTrayProps) {
  if (items.length === 0) return null;

  const canCompare = items.length >= 2;

  return (
    <div
      role="region"
      aria-label="横向对比浮动托盘"
      className="fixed inset-x-0 bottom-3 z-40 px-3 sm:px-6 pointer-events-none"
    >
      <div className="max-w-[1160px] mx-auto pointer-events-auto chamfer-tray">
        <div className="chamfer-tray-inner px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Counter + Selected Mini Chips */}
          <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[2px] glass-sub font-mono tabular-nums text-[11.5px] font-semibold text-ink shrink-0">
              <IconScale className="w-3.5 h-3.5 text-sky-400" />
              <span>
                对比台 {items.length}/{MAX_COMPARE_ITEMS}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {items.map((item) => (
                <div
                  key={item.contest.id}
                  className="inline-flex items-center gap-1.5 h-7 pl-1.5 pr-1 rounded-[2px] glass-pill text-[11.5px] text-ink max-w-[200px]"
                >
                  <BrandLogoBadge
                    brandKey={item.brandKey}
                    organizerLogo={item.contest.organizerLogo}
                    size="xs"
                  />
                  <span className="truncate" title={item.contest.title}>
                    {item.contest.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(item.contest.id)}
                    aria-label={`移出对比：${item.contest.title}`}
                    className="p-0.5 text-muted hover:text-ink cursor-pointer shrink-0"
                  >
                    <IconX className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Clear + Primary Chamfered PK Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClear}
              className="glass-pill h-7 px-2.5 rounded-[2px] text-[11.5px] text-muted hover:text-ink cursor-pointer"
            >
              清空
            </button>

            <button
              type="button"
              disabled={!canCompare}
              onClick={onOpenCompare}
              className={`chamfer-btn inline-flex items-center gap-1.5 h-8 px-3.5 text-[12px] font-semibold transition-all ${
                canCompare
                  ? 'bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-white hover:brightness-110 cursor-pointer'
                  : 'glass-sub text-muted opacity-60 cursor-not-allowed'
              }`}
            >
              <IconScale className="w-3.5 h-3.5" />
              <span>{canCompare ? '开始横向 PK 对比' : '再选 1 场即可 PK'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
