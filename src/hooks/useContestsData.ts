import { useCallback, useEffect, useState } from 'react';
import type { ContestsDataset } from '../shared/schema';
import { enrichContest, type EnrichedContest } from '../utils/filter';

export interface UseContestsDataResult {
  items: EnrichedContest[];
  dataset: ContestsDataset | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

const LAST_VISIT_KEY = 'contest-intel-last-visit-v1';

function readAndRefreshLastVisit(todayIso: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const prev = window.localStorage.getItem(LAST_VISIT_KEY);
    window.localStorage.setItem(LAST_VISIT_KEY, todayIso);
    return prev;
  } catch {
    return null;
  }
}

function markNewArrivals(items: EnrichedContest[], lastVisit: string | null): EnrichedContest[] {
  const candidates = items.filter((item) => item.effectiveStatus !== 'ended');

  if (lastVisit) {
    const newer = candidates
      .filter((item) => item.contest.updatedAt.slice(0, 10) > lastVisit.slice(0, 10))
      .sort(
        (a, b) =>
          b.contest.updatedAt.localeCompare(a.contest.updatedAt) || b.heatScore - a.heatScore
      )
      .slice(0, 12);
    if (newer.length > 0) {
      const newIds = new Set(newer.map((x) => x.contest.id));
      return items.map((item) =>
        newIds.has(item.contest.id) ? { ...item, isNewArrival: true } : item
      );
    }
  }

  // First-time visitor (or same-day revisit): highlight top 8 newest active contests cleanly
  const topNewest = [...candidates]
    .filter((item) => item.effectiveStatus === 'open')
    .sort(
      (a, b) =>
        b.contest.updatedAt.localeCompare(a.contest.updatedAt) || b.heatScore - a.heatScore
    )
    .slice(0, 8);

  const newIds = new Set(topNewest.map((x) => x.contest.id));
  return items.map((item) =>
    newIds.has(item.contest.id) ? { ...item, isNewArrival: true } : item
  );
}

export function useContestsData(): UseContestsDataResult {
  const [dataset, setDataset] = useState<ContestsDataset | null>(null);
  const [items, setItems] = useState<EnrichedContest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const reload = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const dataUrl = `${import.meta.env.BASE_URL}data/contests.json`;
        const res = await fetch(dataUrl, {
          signal: controller.signal,
          cache: 'no-cache',
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: 无法读取 ${dataUrl}`);
        }
        const json: unknown = await res.json();
        if (
          !json ||
          typeof json !== 'object' ||
          !Array.isArray((json as ContestsDataset).contests)
        ) {
          throw new Error('赛事数据格式无效，请运行 npm run sync 重新生成');
        }
        const parsed = json as ContestsDataset;
        const now = new Date();
        const todayIso = now.toISOString().slice(0, 10);
        const lastVisit = readAndRefreshLastVisit(todayIso);
        const enriched = markNewArrivals(
          parsed.contests.map((contest) => enrichContest(contest, now)),
          lastVisit
        );
        if (!cancelled) {
          setDataset(parsed);
          setItems(enriched);
          setLoading(false);
        }
      } catch (err) {
        if (cancelled || (err instanceof Error && err.name === 'AbortError')) return;
        const message = err instanceof Error ? err.message : '加载赛事数据时发生未知错误';
        setError(message);
        setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [reloadNonce]);

  return { items, dataset, loading, error, reload };
}
