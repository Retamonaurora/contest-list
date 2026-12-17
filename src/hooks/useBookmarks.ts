import { useCallback, useEffect, useState } from 'react';
import type { BookmarkState } from '../utils/format';
import type { BookmarksMap } from '../utils/filter';

const STORAGE_KEY = 'contest-intel-bookmarks-v1';
const VALID_STATES = new Set<string>(['watching', 'planning', 'registered']);

function readStoredBookmarks(): BookmarksMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: BookmarksMap = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === 'string' && VALID_STATES.has(value)) {
        result[id] = value as BookmarkState;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarksMap>(() => readStoredBookmarks());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore quota / private browsing errors gracefully
    }
  }, [bookmarks]);

  const setBookmark = useCallback((contestId: string, nextState: BookmarkState | null) => {
    setBookmarks((prev) => {
      const next = { ...prev };
      if (!nextState) {
        delete next[contestId];
      } else {
        next[contestId] = nextState;
      }
      return next;
    });
  }, []);

  const replaceBookmarks = useCallback((nextMap: BookmarksMap) => {
    setBookmarks({ ...nextMap });
  }, []);

  return {
    bookmarks,
    setBookmark,
    replaceBookmarks,
  };
}
