import { BOOKMARK_LABEL, BOOKMARK_SELECT_CLASS, type BookmarkState } from '../utils/format';
import { IconBookmark, IconChevronDown } from './Icons';

interface BookmarkSelectProps {
  value?: BookmarkState;
  onChange: (next: BookmarkState | null) => void;
  compact?: boolean;
  onCover?: boolean;
  contestTitle: string;
}

const COVER_BOOKMARK_CLASS: Record<BookmarkState | 'none', string> = {
  none: 'bg-slate-950/80 text-slate-100 border border-white/25 hover:bg-slate-900/95',
  watching: 'bg-sky-600/95 text-white border border-sky-300/50 hover:bg-sky-600',
  planning: 'bg-amber-600/95 text-white border border-amber-300/50 hover:bg-amber-600',
  registered: 'bg-emerald-600/95 text-white border border-emerald-300/50 hover:bg-emerald-600',
};

export function BookmarkSelect({
  value,
  onChange,
  compact = false,
  onCover = false,
  contestTitle,
}: BookmarkSelectProps) {
  const styleKey = value ?? 'none';
  const selectStyle = onCover ? COVER_BOOKMARK_CLASS[styleKey] : BOOKMARK_SELECT_CLASS[styleKey];
  const iconTone = onCover ? 'text-white' : '';

  return (
    <div className="relative inline-flex items-center shrink-0">
      <IconBookmark
        className={`pointer-events-none absolute left-1.5 w-3 h-3 ${iconTone} ${
          value ? 'fill-current opacity-95' : onCover ? 'opacity-85' : 'opacity-65'
        }`}
      />
      <select
        aria-label={`标记赛事：${contestTitle}`}
        value={value ?? ''}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v ? (v as BookmarkState) : null);
        }}
        className={`appearance-none cursor-pointer rounded-[2px] font-medium transition-colors focus:outline-none focus:ring-1 focus:ring-sky-400/60 ${
          compact
            ? 'h-[22px] pl-5 pr-4 text-[10.5px]'
            : 'h-[26px] pl-5 pr-[18px] text-[11px]'
        } ${selectStyle}`}
      >
        <option value="">收藏</option>
        <option value="watching">{BOOKMARK_LABEL.watching}</option>
        <option value="planning">{BOOKMARK_LABEL.planning}</option>
        <option value="registered">{BOOKMARK_LABEL.registered}</option>
      </select>
      <IconChevronDown
        className={`pointer-events-none absolute right-1 w-2.5 h-2.5 ${
          onCover ? 'text-white opacity-85' : 'opacity-60'
        }`}
      />
    </div>
  );
}
