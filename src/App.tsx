import {
  Suspense,
  lazy,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ContestCategory } from './shared/schema';
import { CompareTray } from './components/CompareTray';
import { ContestCard } from './components/ContestCard';
import { ContestTable } from './components/ContestTable';
import { FilterBar } from './components/FilterBar';
import { IntelTopbar } from './components/IntelTopbar';
import {
  DataSourceFooter,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from './components/StateViews';
import { useBookmarks } from './hooks/useBookmarks';
import { useCompare } from './hooks/useCompare';
import { useContestsData } from './hooks/useContestsData';
import { useTheme } from './hooks/useTheme';
import { useUrlFilters } from './hooks/useUrlFilters';
import {
  DEFAULT_FILTER_STATE,
  computeCategoryCounts,
  computeCommunityStats,
  computeHotTags,
  computeTopMetrics,
  filterAndSortContests,
  sanitizeBrandFilter,
} from './utils/filter';
import { getContestPerkBuckets } from './utils/perks';
import type { UserProfileBackup } from './utils/profileBackup';

// Code-split non-default tabs & modals so initial Contest Hall bundle stays lean
const ResearchView = lazy(() =>
  import('./components/ResearchView').then((m) => ({ default: m.ResearchView }))
);
const PulseView = lazy(() =>
  import('./components/PulseView').then((m) => ({ default: m.PulseView }))
);
const RankingsView = lazy(() =>
  import('./components/RankingsView').then((m) => ({ default: m.RankingsView }))
);
const TimelineView = lazy(() =>
  import('./components/TimelineView').then((m) => ({ default: m.TimelineView }))
);
const PerksView = lazy(() =>
  import('./components/PerksView').then((m) => ({ default: m.PerksView }))
);
const WorkspaceView = lazy(() =>
  import('./components/WorkspaceView').then((m) => ({ default: m.WorkspaceView }))
);
const ContestDetailModal = lazy(() =>
  import('./components/ContestDetailModal').then((m) => ({ default: m.ContestDetailModal }))
);
const CompareModal = lazy(() =>
  import('./components/CompareModal').then((m) => ({ default: m.CompareModal }))
);

function ViewChunkFallback() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="chamfer-card animate-pulse">
          <div className="chamfer-card-inner p-4 space-y-2.5">
            <div className="h-4 w-2/3 bg-slate-400/20" />
            <div className="h-3 w-full bg-slate-400/15" />
            <div className="h-12 glass-sub" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const { items, dataset, loading, error, reload } = useContestsData();
  const { filters, updateFilter, patchFilters, resetFilters, hasActiveFilters } = useUrlFilters();
  const { bookmarks, setBookmark, replaceBookmarks } = useBookmarks();
  const { theme, setTheme, toggleTheme } = useTheme();
  const {
    compareIds,
    isCompared,
    toggleCompare,
    removeCompare,
    clearCompare,
    pruneMissing,
    replaceCompareIds,
    maxReached: compareMaxReached,
  } = useCompare();

  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const deferredQuery = useDeferredValue(filters.q);

  // Partition Industry vs Dedicated Research Workshop Boards cleanly
  const industryItems = useMemo(
    () => items.filter((x) => x.contest.boardType !== 'research'),
    [items]
  );
  const researchItems = useMemo(
    () => items.filter((x) => x.contest.boardType === 'research'),
    [items]
  );

  // Defensive guard: normalize stale/invalid brand filter once industry contests finish loading
  useEffect(() => {
    if (loading || industryItems.length === 0) return;
    const safeBrand = sanitizeBrandFilter(filters.brand, industryItems);
    if (safeBrand !== filters.brand) {
      updateFilter('brand', safeBrand);
    }
  }, [loading, industryItems, filters.brand, updateFilter]);

  // Defensive guard: clear stale ?contest=<id> if not found in loaded dataset
  useEffect(() => {
    if (loading || items.length === 0 || !filters.contest) return;
    const found = items.some((x) => x.contest.id === filters.contest);
    if (!found) {
      updateFilter('contest', null);
    }
  }, [loading, items, filters.contest, updateFilter]);

  // Prune stale compare IDs once loaded
  useEffect(() => {
    if (loading || items.length === 0) return;
    pruneMissing(new Set(items.map((x) => x.contest.id)));
  }, [loading, items, pruneMissing]);

  useEffect(() => {
    if (compareIds.length < 2 && compareModalOpen) {
      setCompareModalOpen(false);
    }
  }, [compareIds.length, compareModalOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        if (filters.contest || compareModalOpen) return;
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag !== 'INPUT' &&
          tag !== 'TEXTAREA' &&
          tag !== 'SELECT' &&
          !target?.isContentEditable
        ) {
          event.preventDefault();
          if (filters.tab !== 'contests') {
            updateFilter('tab', 'contests');
          }
          window.setTimeout(() => searchInputRef.current?.focus(), 0);
        }
      } else if (event.key === 'Escape' && document.activeElement === searchInputRef.current) {
        if (filters.q) {
          updateFilter('q', '');
        } else {
          searchInputRef.current?.blur();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [compareModalOpen, filters.contest, filters.q, filters.tab, updateFilter]);

  const metrics = useMemo(() => computeTopMetrics(items, bookmarks), [items, bookmarks]);
  const industryMetrics = useMemo(
    () => computeTopMetrics(industryItems, bookmarks),
    [industryItems, bookmarks]
  );
  const communityStats = useMemo(() => computeCommunityStats(industryItems), [industryItems]);
  const hotTags = useMemo(() => computeHotTags(industryItems, 10), [industryItems]);

  const perksCount = useMemo(
    () =>
      industryItems.filter(
        (x) => getContestPerkBuckets(x.contest).length > 0 || x.contest.perks.length > 0
      ).length,
    [industryItems]
  );

  const effectiveFilters = useMemo(() => {
    const base = { ...filters, q: deferredQuery };
    if (industryItems.length === 0) return base;
    const safeBrand = sanitizeBrandFilter(base.brand, industryItems);
    return safeBrand === base.brand ? base : { ...base, brand: safeBrand };
  }, [filters, deferredQuery, industryItems]);

  const categoryCounts = useMemo(
    () => computeCategoryCounts(industryItems, effectiveFilters, bookmarks),
    [industryItems, effectiveFilters, bookmarks]
  );

  const visibleItems = useMemo(
    () => filterAndSortContests(industryItems, effectiveFilters, bookmarks),
    [industryItems, effectiveFilters, bookmarks]
  );

  const selectedItem = useMemo(() => {
    if (!filters.contest) return null;
    return items.find((x) => x.contest.id === filters.contest) ?? null;
  }, [filters.contest, items]);

  // Active navigation list for modal Prev / Next keyboard & button cycling
  const detailNavList = useMemo(() => {
    if (!selectedItem) return [];
    if (filters.tab === 'contests' && visibleItems.some((x) => x.contest.id === selectedItem.contest.id)) {
      return visibleItems;
    }
    if (filters.tab === 'research' && researchItems.some((x) => x.contest.id === selectedItem.contest.id)) {
      return researchItems;
    }
    return selectedItem.contest.boardType === 'research' ? researchItems : industryItems;
  }, [selectedItem, filters.tab, visibleItems, researchItems, industryItems]);

  const detailIndex = useMemo(() => {
    if (!selectedItem) return -1;
    return detailNavList.findIndex((x) => x.contest.id === selectedItem.contest.id);
  }, [detailNavList, selectedItem]);

  const handleDetailPrev = useCallback(() => {
    if (detailNavList.length <= 1 || detailIndex < 0) return;
    const prevIdx = (detailIndex - 1 + detailNavList.length) % detailNavList.length;
    const nextContest = detailNavList[prevIdx];
    if (nextContest) updateFilter('contest', nextContest.contest.id);
  }, [detailNavList, detailIndex, updateFilter]);

  const handleDetailNext = useCallback(() => {
    if (detailNavList.length <= 1 || detailIndex < 0) return;
    const nextIdx = (detailIndex + 1) % detailNavList.length;
    const nextContest = detailNavList[nextIdx];
    if (nextContest) updateFilter('contest', nextContest.contest.id);
  }, [detailNavList, detailIndex, updateFilter]);

  const comparedItems = useMemo(() => {
    const byId = new Map(items.map((x) => [x.contest.id, x]));
    return compareIds
      .map((id) => byId.get(id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [items, compareIds]);

  const handleOpenDetail = useCallback(
    (contestId: string) => {
      updateFilter('contest', contestId);
    },
    [updateFilter]
  );

  const handleCloseDetail = useCallback(() => {
    updateFilter('contest', null);
  }, [updateFilter]);

  const handleImportProfile = useCallback(
    (profile: UserProfileBackup) => {
      replaceBookmarks(profile.bookmarks);
      replaceCompareIds(profile.compareIds);
      setTheme(profile.theme);
    },
    [replaceBookmarks, replaceCompareIds, setTheme]
  );

  const handleSelectBrand = useCallback(
    (brandKey: string) => {
      patchFilters({
        ...DEFAULT_FILTER_STATE,
        tab: 'contests',
        view: filters.view,
        brand: brandKey,
      });
    },
    [filters.view, patchFilters]
  );

  const handleSelectCategory = useCallback(
    (cat: ContestCategory) => {
      patchFilters({
        ...DEFAULT_FILTER_STATE,
        tab: 'contests',
        view: filters.view,
        cat,
      });
    },
    [filters.view, patchFilters]
  );

  const handleSelectTag = useCallback(
    (tag: string) => {
      patchFilters({
        ...DEFAULT_FILTER_STATE,
        tab: 'contests',
        view: filters.view,
        q: tag,
      });
    },
    [filters.view, patchFilters]
  );

  const handleJumpUrgent = useCallback(() => {
    patchFilters({
      ...DEFAULT_FILTER_STATE,
      tab: 'contests',
      view: filters.view,
      preset: 'urgent',
    });
  }, [filters.view, patchFilters]);

  const handleGoHome = useCallback(() => {
    patchFilters({
      ...DEFAULT_FILTER_STATE,
      tab: 'contests',
      view: filters.view,
    });
  }, [filters.view, patchFilters]);

  return (
    <div className="relative min-h-screen text-ink flex flex-col">
      {/* Ambient Multi-Color Aurora Gradient + Blueprint Micro-Grid Canvas (GPU isolated) */}
      <div className="aurora-canvas" aria-hidden="true" />

      <div
        className={`relative z-10 flex flex-col flex-1 ${
          comparedItems.length > 0 ? 'pb-16' : ''
        }`}
      >
        {/* Strip 1: Unified Master Command Bar (Brand + 7 Directory Tabs + Telemetry + Controls) */}
        <IntelTopbar
          metrics={metrics}
          industryCount={industryItems.length}
          researchCount={researchItems.length}
          perksCount={perksCount}
          tab={filters.tab}
          view={filters.view}
          theme={theme}
          onSelectTab={(tab) => updateFilter('tab', tab)}
          onChangeView={(view) => updateFilter('view', view)}
          onToggleTheme={toggleTheme}
          onGoHome={handleGoHome}
        />

        {/* Strip 2: Zero-Dead-Space Filter Dock (only on Contest Hall tab) */}
        {filters.tab === 'contests' && (
          <FilterBar
            filters={{ ...effectiveFilters, q: filters.q }}
            categoryCounts={categoryCounts}
            communityStats={communityStats}
            matchedCount={visibleItems.length}
            totalCount={industryItems.length}
            totalPrizeUsd={industryMetrics.totalPrizeUsd}
            savedCount={metrics.savedCount}
            hasActiveFilters={hasActiveFilters}
            searchInputRef={searchInputRef}
            onUpdate={updateFilter}
            onReset={resetFilters}
          />
        )}

        <main className="flex-1 w-full max-w-[1920px] mx-auto px-3 sm:px-5 lg:px-6 py-4">
          {loading ? (
            <LoadingSkeleton view={filters.view} />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : filters.tab === 'research' ? (
            <Suspense fallback={<ViewChunkFallback />}>
              <ResearchView
                items={researchItems}
                bookmarks={bookmarks}
                onBookmarkChange={setBookmark}
                onOpenDetail={handleOpenDetail}
                isCompared={isCompared}
                onToggleCompare={toggleCompare}
                compareMaxReached={compareMaxReached}
              />
            </Suspense>
          ) : filters.tab === 'pulse' ? (
            <Suspense fallback={<ViewChunkFallback />}>
              <PulseView
                items={industryItems}
                dataset={dataset}
                metrics={industryMetrics}
                communityStats={communityStats}
                hotTags={hotTags}
                onSelectBrand={handleSelectBrand}
                onSelectTag={handleSelectTag}
                onJumpUrgent={handleJumpUrgent}
                onOpenDetail={handleOpenDetail}
              />
            </Suspense>
          ) : filters.tab === 'rankings' ? (
            <Suspense fallback={<ViewChunkFallback />}>
              <RankingsView
                items={industryItems}
                communityStats={communityStats}
                onSelectBrand={handleSelectBrand}
                onSelectCategory={handleSelectCategory}
                onOpenDetail={handleOpenDetail}
              />
            </Suspense>
          ) : filters.tab === 'timeline' ? (
            <Suspense fallback={<ViewChunkFallback />}>
              <TimelineView
                items={items}
                bookmarks={bookmarks}
                onBookmarkChange={setBookmark}
                onOpenDetail={handleOpenDetail}
              />
            </Suspense>
          ) : filters.tab === 'perks' ? (
            <Suspense fallback={<ViewChunkFallback />}>
              <PerksView
                items={industryItems}
                bookmarks={bookmarks}
                onBookmarkChange={setBookmark}
                onOpenDetail={handleOpenDetail}
                isCompared={isCompared}
                onToggleCompare={toggleCompare}
                compareMaxReached={compareMaxReached}
              />
            </Suspense>
          ) : filters.tab === 'workspace' ? (
            <Suspense fallback={<ViewChunkFallback />}>
              <WorkspaceView
                items={items}
                bookmarks={bookmarks}
                onBookmarkChange={setBookmark}
                onImportProfile={handleImportProfile}
                onBrowseContests={handleGoHome}
                onBrowseUrgent={handleJumpUrgent}
                onOpenDetail={handleOpenDetail}
              />
            </Suspense>
          ) : visibleItems.length === 0 ? (
            <EmptyState
              hasFilters={hasActiveFilters}
              savedOnly={filters.saved}
              onReset={resetFilters}
            />
          ) : filters.view === 'table' ? (
            <ContestTable
              items={visibleItems}
              bookmarks={bookmarks}
              onBookmarkChange={setBookmark}
              onOpenDetail={handleOpenDetail}
              isCompared={isCompared}
              compareMaxReached={compareMaxReached}
              onToggleCompare={toggleCompare}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
              {visibleItems.map((item) => (
                <ContestCard
                  key={item.contest.id}
                  item={item}
                  bookmark={bookmarks[item.contest.id]}
                  onBookmarkChange={(next) => setBookmark(item.contest.id, next)}
                  onSelectBrand={handleSelectBrand}
                  onOpenDetail={handleOpenDetail}
                  compared={isCompared(item.contest.id)}
                  compareDisabled={compareMaxReached}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          )}
        </main>

        <DataSourceFooter dataset={dataset} />
      </div>

      {/* Floating Bottom Chamfered Compare Tray (visible when >= 1 contest selected) */}
      <CompareTray
        items={comparedItems}
        onRemove={removeCompare}
        onClear={clearCompare}
        onOpenCompare={() => setCompareModalOpen(true)}
      />

      {/* Side-by-Side PK Compare Modal (code-split) */}
      {compareModalOpen && comparedItems.length >= 2 && (
        <Suspense fallback={null}>
          <CompareModal
            items={comparedItems}
            bookmarks={bookmarks}
            onBookmarkChange={setBookmark}
            onRemove={removeCompare}
            onOpenDetail={handleOpenDetail}
            onClose={() => setCompareModalOpen(false)}
          />
        </Suspense>
      )}

      {/* Intermediate Preprocessed Intel Detail Layer (?contest=<id>, code-split) */}
      {selectedItem && (
        <Suspense fallback={null}>
          <ContestDetailModal
            item={selectedItem}
            allItems={items}
            bookmark={bookmarks[selectedItem.contest.id]}
            onBookmarkChange={setBookmark}
            onSelectContest={handleOpenDetail}
            onSelectBrand={handleSelectBrand}
            compared={isCompared(selectedItem.contest.id)}
            compareDisabled={compareMaxReached}
            onToggleCompare={toggleCompare}
            currentIndex={detailIndex >= 0 ? detailIndex : undefined}
            totalCount={detailNavList.length}
            onPrev={detailNavList.length > 1 ? handleDetailPrev : undefined}
            onNext={detailNavList.length > 1 ? handleDetailNext : undefined}
            onClose={handleCloseDetail}
          />
        </Suspense>
      )}
    </div>
  );
}
