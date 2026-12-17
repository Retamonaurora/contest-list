import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_FILTER_STATE,
  hasNonDefaultFilters,
  parseFiltersFromSearch,
  serializeFiltersToSearch,
  type FilterState,
} from '../utils/filter';

export function useUrlFilters() {
  const [filters, setFilters] = useState<FilterState>(() => {
    if (typeof window === 'undefined') return DEFAULT_FILTER_STATE;
    return parseFiltersFromSearch(window.location.search);
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nextSearch = serializeFiltersToSearch(filters);
    const currentSearch = window.location.search;
    if (nextSearch !== currentSearch) {
      const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    }
  }, [filters]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setFilters(parseFiltersFromSearch(window.location.search));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const updateFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => {
        if (prev[key] === value) return prev;
        return { ...prev, [key]: value };
      });
    },
    []
  );

  const patchFilters = useCallback((patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters((prev) => ({
      ...DEFAULT_FILTER_STATE,
      tab: prev.tab,
      view: prev.view,
    }));
  }, []);

  return {
    filters,
    updateFilter,
    patchFilters,
    resetFilters,
    hasActiveFilters: hasNonDefaultFilters(filters),
  };
}
