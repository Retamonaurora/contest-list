import type { AuroraTheme } from '../hooks/useTheme';
import type { BookmarksMap } from './filter';
import type { BookmarkState } from './format';

const BOOKMARKS_KEY = 'contest-intel-bookmarks-v1';
const CHECKLISTS_KEY = 'contest-intel-checklists-v1';
const COMPARE_KEY = 'contest-intel-compare-v1';
const THEME_KEY = 'contest-intel-theme-v2';

const VALID_BOOKMARK_STATES = new Set<string>(['watching', 'planning', 'registered']);

export interface UserProfileBackup {
  schema: 'hackradar-profile-v1';
  exportedAt: string;
  theme: AuroraTheme;
  bookmarks: BookmarksMap;
  checklists: Record<string, Record<string, boolean>>;
  compareIds: string[];
}

export interface ProfileImportResult {
  ok: boolean;
  error?: string;
  profile?: UserProfileBackup;
  bookmarkCount: number;
  checklistCount: number;
  compareCount: number;
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function exportUserProfileJson(): string {
  const rawTheme =
    typeof window !== 'undefined' ? window.localStorage.getItem(THEME_KEY) : 'dark';
  const theme: AuroraTheme = rawTheme === 'light' ? 'light' : 'dark';

  const bookmarks = safeReadJson<BookmarksMap>(BOOKMARKS_KEY, {});
  const checklists = safeReadJson<Record<string, Record<string, boolean>>>(CHECKLISTS_KEY, {});
  const compareIds = safeReadJson<string[]>(COMPARE_KEY, []);

  const backup: UserProfileBackup = {
    schema: 'hackradar-profile-v1',
    exportedAt: new Date().toISOString(),
    theme,
    bookmarks,
    checklists,
    compareIds,
  };

  return JSON.stringify(backup, null, 2);
}

export function downloadUserProfileJson(filename = 'hackradar-profile-backup.json'): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const json = exportUserProfileJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export function importUserProfileJson(rawText: string): ProfileImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'JSON 格式解析失败，请确认导入的是有效的配置文件',
      bookmarkCount: 0,
      checklistCount: 0,
      compareCount: 0,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: '配置文件根节点必须是 JSON 对象',
      bookmarkCount: 0,
      checklistCount: 0,
      compareCount: 0,
    };
  }

  const record = parsed as Record<string, unknown>;
  if (record.schema !== 'hackradar-profile-v1') {
    return {
      ok: false,
      error: '不支持的配置文件版本（需要 hackradar-profile-v1）',
      bookmarkCount: 0,
      checklistCount: 0,
      compareCount: 0,
    };
  }

  // Validate & sanitize bookmarks
  const bookmarks: BookmarksMap = {};
  if (record.bookmarks && typeof record.bookmarks === 'object' && !Array.isArray(record.bookmarks)) {
    for (const [id, state] of Object.entries(record.bookmarks as Record<string, unknown>)) {
      if (id.trim() && typeof state === 'string' && VALID_BOOKMARK_STATES.has(state)) {
        bookmarks[id.trim()] = state as BookmarkState;
      }
    }
  }

  // Validate & sanitize checklists
  const checklists: Record<string, Record<string, boolean>> = {};
  if (record.checklists && typeof record.checklists === 'object' && !Array.isArray(record.checklists)) {
    for (const [cid, map] of Object.entries(record.checklists as Record<string, unknown>)) {
      if (!cid.trim() || !map || typeof map !== 'object' || Array.isArray(map)) continue;
      const cleanMap: Record<string, boolean> = {};
      for (const [itemId, checked] of Object.entries(map as Record<string, unknown>)) {
        if (itemId.trim() && typeof checked === 'boolean') {
          cleanMap[itemId.trim()] = checked;
        }
      }
      if (Object.keys(cleanMap).length > 0) {
        checklists[cid.trim()] = cleanMap;
      }
    }
  }

  // Validate & sanitize compareIds (max 4)
  const compareIds: string[] = [];
  if (Array.isArray(record.compareIds)) {
    for (const item of record.compareIds) {
      if (typeof item === 'string' && item.trim() && !compareIds.includes(item.trim())) {
        compareIds.push(item.trim());
        if (compareIds.length >= 4) break;
      }
    }
  }

  const theme: AuroraTheme = record.theme === 'light' ? 'light' : 'dark';

  const profile: UserProfileBackup = {
    schema: 'hackradar-profile-v1',
    exportedAt:
      typeof record.exportedAt === 'string' ? record.exportedAt : new Date().toISOString(),
    theme,
    bookmarks,
    checklists,
    compareIds,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(profile.bookmarks));
      window.localStorage.setItem(CHECKLISTS_KEY, JSON.stringify(profile.checklists));
      window.localStorage.setItem(COMPARE_KEY, JSON.stringify(profile.compareIds));
      window.localStorage.setItem(THEME_KEY, profile.theme);
    } catch {
      // Ignore storage quota errors
    }
  }

  return {
    ok: true,
    profile,
    bookmarkCount: Object.keys(profile.bookmarks).length,
    checklistCount: Object.keys(profile.checklists).length,
    compareCount: profile.compareIds.length,
  };
}
