import {
  CATEGORY_LABELS,
  CONTEST_CATEGORIES,
  MODE_LABELS,
  ORIGIN_LABELS,
  REGION_LABELS,
  STATUS_LABELS,
  computeContestStatus,
  daysUntilDeadline,
  type Contest,
  type ContestCategory,
  type ContestStatus,
} from '../shared/schema';

export type BookmarkState = 'watching' | 'planning' | 'registered';

export const CATEGORY_ORDER: readonly ContestCategory[] = CONTEST_CATEGORIES;
export const CATEGORY_LABEL = CATEGORY_LABELS;
export const STATUS_LABEL = STATUS_LABELS;
export const REGION_LABEL = REGION_LABELS;
export const MODE_LABEL = MODE_LABELS;
export const ORIGIN_LABEL = ORIGIN_LABELS;

export const BOOKMARK_LABEL: Record<BookmarkState, string> = {
  watching: '关注',
  planning: '准备参加',
  registered: '已报名',
};

export const STATUS_BADGE_CLASS: Record<ContestStatus, string> = {
  open: 'badge-open',
  upcoming: 'badge-upcoming',
  judging: 'badge-neutral',
  ended: 'badge-neutral',
};

export const URGENT_BADGE_CLASS = 'badge-urgent';

export const CATEGORY_ACCENT_BAR: Record<ContestCategory, string> = {
  hackathon: 'from-rose-500 via-fuchsia-500 to-amber-400',
  'harmony-eco': 'from-sky-500 via-blue-500 to-indigo-500',
  'ai-llm': 'from-violet-500 via-fuchsia-500 to-cyan-400',
  'cloud-opensource': 'from-emerald-500 via-teal-500 to-sky-500',
  'hardware-iot': 'from-amber-500 via-orange-500 to-rose-400',
  'security-web3': 'from-indigo-500 via-cyan-500 to-emerald-400',
};

export const CATEGORY_CHIP_CLASS: Record<ContestCategory, string> = {
  hackathon: 'cat-chip-hackathon',
  'harmony-eco': 'cat-chip-harmony-eco',
  'ai-llm': 'cat-chip-ai-llm',
  'cloud-opensource': 'cat-chip-cloud-opensource',
  'hardware-iot': 'cat-chip-hardware-iot',
  'security-web3': 'cat-chip-security-web3',
};

export const BOOKMARK_SELECT_CLASS: Record<BookmarkState | 'none', string> = {
  none: 'glass-pill text-muted',
  watching: 'bm-watching',
  planning: 'bm-planning',
  registered: 'bm-registered',
};

export function formatShortDate(dateStr?: string, referenceYear?: number): string {
  if (!dateStr) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return dateStr;
  const [, year, month, day] = match;
  const refYear = referenceYear ?? new Date().getFullYear();
  if (Number(year) === refYear) {
    return `${month}-${day}`;
  }
  return `${year.slice(2)}-${month}-${day}`;
}

export function formatFullDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(dateStr.trim());
  return match ? match[1] : dateStr;
}

export function formatShortPrize(prizeHeadline: string, prizeValueUsd?: number): string {
  const trimmed = prizeHeadline.trim();
  const rmbMatch = /(¥|￥|人民币)\s*[\d,.]+\s*[万千百亿]?/.exec(trimmed);
  if (rmbMatch) {
    return rmbMatch[0].replace(/人民币\s*/, '¥').replace(/\s+/g, '');
  }
  const usdMatch = /\$\s*[\d,.]+\s*[kKmM]?/.exec(trimmed);
  if (usdMatch) {
    return usdMatch[0].replace(/\s+/g, '');
  }
  if (trimmed.length <= 12) return trimmed;
  if (prizeValueUsd && prizeValueUsd >= 1000) {
    return `$${Math.round(prizeValueUsd / 1000)}K`;
  }
  return `${trimmed.slice(0, 11)}…`;
}

export function formatUsdPool(totalUsd: number): string {
  if (totalUsd >= 1_000_000) {
    return `$${(totalUsd / 1_000_000).toFixed(1)}M+`;
  }
  if (totalUsd >= 1000) {
    return `$${Math.round(totalUsd / 1000)}K+`;
  }
  return `$${totalUsd}`;
}

export function formatUpdatedAt(isoString?: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return formatShortDate(isoString);
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export interface CountdownDisplay {
  label: string;
  compactLabel: string;
  isUrgent: boolean;
  daysLeft: number;
}

export function getEffectiveStatus(contest: Contest, now: Date = new Date()): ContestStatus {
  return computeContestStatus(
    {
      startDate: contest.startDate,
      submissionDeadline: contest.submissionDeadline,
      status: contest.status,
    },
    now
  );
}

export function formatCountdown(
  contest: Contest,
  effectiveStatus: ContestStatus,
  now: Date = new Date()
): CountdownDisplay {
  const daysLeft = daysUntilDeadline(contest.submissionDeadline, now);
  const shortDeadline = formatShortDate(contest.submissionDeadline, now.getFullYear());

  if (effectiveStatus === 'open') {
    if (Number.isNaN(daysLeft)) {
      return {
        label: `正在报名 · ${shortDeadline}`,
        compactLabel: '正在报名',
        isUrgent: false,
        daysLeft: Number.POSITIVE_INFINITY,
      };
    }
    if (daysLeft < 0) {
      return {
        label: `已截稿 · ${shortDeadline}`,
        compactLabel: '已截稿',
        isUrgent: false,
        daysLeft,
      };
    }
    if (daysLeft === 0) {
      return {
        label: `今日截稿 · ${shortDeadline}`,
        compactLabel: '今日截稿',
        isUrgent: true,
        daysLeft: 0,
      };
    }
    const isUrgent = daysLeft <= 7;
    return {
      label: `剩${daysLeft}天 · ${shortDeadline}`,
      compactLabel: `剩${daysLeft}天`,
      isUrgent,
      daysLeft,
    };
  }

  if (effectiveStatus === 'upcoming') {
    if (contest.startDate) {
      const daysToStart = daysUntilDeadline(contest.startDate, now);
      const shortStart = formatShortDate(contest.startDate, now.getFullYear());
      if (daysToStart > 0) {
        return {
          label: `${daysToStart}天后开 · ${shortStart}`,
          compactLabel: `${daysToStart}天后开启`,
          isUrgent: false,
          daysLeft,
        };
      }
      return {
        label: `${shortStart} 开启`,
        compactLabel: `${shortStart} 开启`,
        isUrgent: false,
        daysLeft,
      };
    }
    return {
      label: `即将开始 · ${shortDeadline}`,
      compactLabel: '即将开始',
      isUrgent: false,
      daysLeft,
    };
  }

  if (effectiveStatus === 'judging') {
    return {
      label: `评审中 · ${shortDeadline}`,
      compactLabel: '评审中',
      isUrgent: false,
      daysLeft,
    };
  }

  return {
    label: `已结束 · ${shortDeadline}`,
    compactLabel: '已结束',
    isUrgent: false,
    daysLeft,
  };
}
