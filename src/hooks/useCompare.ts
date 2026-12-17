import { useCallback, useEffect, useState } from 'react';

const COMPARE_STORAGE_KEY = 'contest-intel-compare-v1';
export const MAX_COMPARE_ITEMS = 4;

function readCompareIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      .slice(0, MAX_COMPARE_ITEMS);
  } catch {
    return [];
  }
}

export function useCompare() {
  const [compareIds, setCompareIds] = useState<string[]>(() => readCompareIds());

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignore storage quota/private errors
    }
  }, [compareIds]);

  const isCompared = useCallback(
    (id: string) => compareIds.includes(id),
    [compareIds]
  );

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        return prev;
      }
      return [...prev, id];
    });
  }, []);

  const removeCompare = useCallback((id: string) => {
    setCompareIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, []);

  const pruneMissing = useCallback((validIds: Set<string>) => {
    setCompareIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, []);

  const replaceCompareIds = useCallback((ids: string[]) => {
    setCompareIds(ids.slice(0, MAX_COMPARE_ITEMS));
  }, []);

  return {
    compareIds,
    isCompared,
    toggleCompare,
    removeCompare,
    clearCompare,
    pruneMissing,
    replaceCompareIds,
    maxReached: compareIds.length >= MAX_COMPARE_ITEMS,
  };
}
