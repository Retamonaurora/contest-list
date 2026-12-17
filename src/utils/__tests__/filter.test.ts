import { describe, expect, it } from 'vitest';
import type { Contest } from '../../shared/schema';
import {
  DEFAULT_FILTER_STATE,
  computeCategoryCounts,
  computeCommunityStats,
  computeHotTags,
  computeTopMetrics,
  enrichContest,
  filterAndSortContests,
  parseFiltersFromSearch,
  sanitizeBrandFilter,
  serializeFiltersToSearch,
} from '../filter';
import {
  buildShareableBrief,
  findSimilarContests,
  preprocessContestIntel,
  splitDeliverables,
} from '../preprocess';
import { importUserProfileJson } from '../profileBackup';

const NOW = new Date('2026-12-16T00:00:00Z');

function makeContest(overrides: Partial<Contest>): Contest {
  return {
    id: 'sample-1',
    title: '默认测试挑战赛',
    organizer: '华为开发者联盟',
    platform: '华为开发者官网',
    url: 'https://developer.huawei.com/contest',
    category: 'ai-llm',
    region: 'domestic',
    mode: 'online',
    status: 'open',
    summary: '这是一个面向全体开发者的实战挑战赛。',
    highlights: ['亮点一：提供免费 API 额度', '亮点二：开源项目优先'],
    prizeHeadline: '¥10万总奖金',
    prizeValueUsd: 14000,
    perks: ['云算力券', '官方认证'],
    eligibility: '不限身份，全员开发者可报',
    teamSize: '1-5人',
    deliverables: '开源代码仓库 + 在线 Demo + 3分钟演示视频',
    submissionDeadline: '2026-12-20',
    tags: ['AI', 'Agent'],
    origin: 'curated',
    updatedAt: '2026-12-16',
    ...overrides,
  };
}

describe('frontend V4 filter, brand sanitization, URL & preprocessing utilities', () => {
  it('round-trips V4 directory tab, contest detail param, brand, preset and filter params cleanly', () => {
    const query = serializeFiltersToSearch({
      ...DEFAULT_FILTER_STATE,
      tab: 'rankings',
      contest: 'harmony-app-2026',
      q: 'HarmonyOS',
      cat: 'harmony-eco',
      brand: 'harmonyos',
      preset: 'high-prize',
      status: 'urgent',
      region: 'domestic',
      mode: 'hybrid',
      sort: 'heat',
      view: 'table',
      saved: true,
      activeOnly: true,
    });
    expect(query).toContain('tab=rankings');
    expect(query).toContain('contest=harmony-app-2026');
    expect(query).toContain('brand=harmonyos');
    expect(query).toContain('preset=high-prize');
    expect(query).toContain('sort=heat');
    expect(query).toContain('saved=1');
    expect(query).toContain('activeOnly=1');

    const parsed = parseFiltersFromSearch(query);
    expect(parsed).toEqual({
      tab: 'rankings',
      contest: 'harmony-app-2026',
      q: 'HarmonyOS',
      cat: 'harmony-eco',
      brand: 'harmonyos',
      preset: 'high-prize',
      status: 'urgent',
      region: 'domestic',
      mode: 'hybrid',
      sort: 'heat',
      view: 'table',
      saved: true,
      activeOnly: true,
    });
  });

  it('produces empty query string for default state and normalizes invalid/stale brand values', () => {
    expect(serializeFiltersToSearch(DEFAULT_FILTER_STATE)).toBe('');
    const parsed = parseFiltersFromSearch('?tab=bad&cat=invalid&preset=nope&sort=foo&brand=Huawei');
    expect(parsed.tab).toBe('contests');
    expect(parsed.brand).toBe('huawei');

    const items = [
      enrichContest(makeContest({ id: 'a', brandKey: 'huawei' }), NOW),
      enrichContest(makeContest({ id: 'b', brandKey: 'generic' }), NOW),
    ];

    expect(sanitizeBrandFilter('huawei', items)).toBe('huawei');
    expect(sanitizeBrandFilter('generic', items)).toBe('generic');
    expect(sanitizeBrandFilter('nonexistent-brand', items)).toBe('all');
    expect(sanitizeBrandFilter('华为', items)).toBe('all');
    expect(sanitizeBrandFilter('all', items)).toBe('all');
  });

  it('filters by brand, preset, search, bookmarks, sorts by heat/prize/deadline, and aggregates community pulse', () => {
    const urgentItem = enrichContest(
      makeContest({
        id: 'urgent-1',
        title: '鸿蒙元服务创新赛',
        organizer: '华为开发者联盟',
        brandKey: 'harmonyos',
        heatScore: 95,
        category: 'harmony-eco',
        submissionDeadline: '2026-12-20',
        prizeValueUsd: 50000,
        tags: ['HarmonyOS', 'ArkTS'],
      }),
      NOW
    );
    const laterHighPrize = enrichContest(
      makeContest({
        id: 'open-high-prize',
        title: 'Google Cloud AI Agent Hackathon',
        organizer: 'Google Cloud',
        platform: 'Devpost',
        url: 'https://googlecloud.devpost.com/',
        brandKey: 'google',
        heatScore: 98,
        category: 'ai-llm',
        region: 'global',
        submissionDeadline: '2027-02-01',
        prizeValueUsd: 100000,
        tags: ['AI Agent', 'MCP'],
      }),
      NOW
    );
    const upcomingItem = enrichContest(
      makeContest({
        id: 'upcoming-1',
        title: '阿里云原生挑战赛',
        organizer: '阿里云天池',
        brandKey: 'alibaba',
        heatScore: 82,
        category: 'cloud-opensource',
        startDate: '2027-01-10',
        submissionDeadline: '2027-03-01',
        status: 'upcoming',
        prizeValueUsd: 5000,
        tags: ['AI Agent', 'Kubernetes'],
      }),
      NOW
    );

    const all = [laterHighPrize, upcomingItem, urgentItem];
    const bookmarks = { 'urgent-1': 'planning' as const };

    const heatSorted = filterAndSortContests(
      all,
      { ...DEFAULT_FILTER_STATE, sort: 'heat' },
      bookmarks
    );
    expect(heatSorted.map((x) => x.contest.id)).toEqual([
      'open-high-prize',
      'urgent-1',
      'upcoming-1',
    ]);

    const googleOnly = filterAndSortContests(
      all,
      { ...DEFAULT_FILTER_STATE, brand: 'google' },
      bookmarks
    );
    expect(googleOnly.map((x) => x.contest.id)).toEqual(['open-high-prize']);

    const highPrize = filterAndSortContests(
      all,
      { ...DEFAULT_FILTER_STATE, preset: 'high-prize' },
      bookmarks
    );
    expect(highPrize.map((x) => x.contest.id)).toEqual(['urgent-1', 'open-high-prize']);

    const metrics = computeTopMetrics(all, bookmarks);
    expect(metrics.total).toBe(3);
    expect(metrics.communityCount).toBe(3);
    expect(metrics.avgHeat).toBe(92);

    const communities = computeCommunityStats(all);
    expect(communities.length).toBe(3);

    const tags = computeHotTags(all, 5);
    expect(tags[0]?.tag).toBe('AI Agent');
    expect(tags[0]?.count).toBe(2);

    const counts = computeCategoryCounts(
      all,
      { ...DEFAULT_FILTER_STATE, region: 'domestic' },
      bookmarks
    );
    expect(counts.all).toBe(2);
    expect(counts['harmony-eco']).toBe(1);
  });

  it('preprocesses deliverables, fit assessment, milestones, brief, and similar contests deterministically', () => {
    const target = enrichContest(
      makeContest({
        id: 'target-1',
        brandKey: 'modelscope',
        category: 'ai-llm',
        startDate: '2026-12-01',
        registrationDeadline: '2026-12-18',
        submissionDeadline: '2026-12-20',
        deliverables: '魔搭创空间在线 Demo + Git 开源代码 + 3分钟演示视频',
        tags: ['MCP', 'AI Agent', 'Qwen'],
      }),
      NOW
    );
    const sameBrand = enrichContest(
      makeContest({
        id: 'sim-brand',
        brandKey: 'modelscope',
        category: 'ai-llm',
        tags: ['MCP', 'LLM'],
      }),
      NOW
    );
    const sameTag = enrichContest(
      makeContest({
        id: 'sim-tag',
        brandKey: 'alibaba',
        category: 'ai-llm',
        tags: ['AI Agent'],
      }),
      NOW
    );
    const unrelated = enrichContest(
      makeContest({
        id: 'other',
        brandKey: 'solana',
        category: 'security-web3',
        region: 'global',
        tags: ['Rust'],
      }),
      NOW
    );

    const deliverables = splitDeliverables(target.contest.deliverables);
    expect(deliverables.length).toBe(3);
    expect(deliverables.map((d) => d.effortTag)).toEqual(['在线原型', '代码仓库', '演示视频']);

    const intel = preprocessContestIntel(target, NOW);
    expect(intel.fit.openToIndividuals).toBe(true);
    expect(intel.fit.paceTone).toBe('urgent');
    expect(intel.milestones.map((m) => m.key)).toEqual(['start', 'registration', 'submission']);
    expect(intel.hostname).toBe('developer.huawei.com');

    const brief = buildShareableBrief(target, intel);
    expect(brief).toContain(target.contest.title);
    expect(brief).toContain(target.contest.url);

    const similar = findSimilarContests(target, [target, unrelated, sameTag, sameBrand], 2);
    expect(similar.map((s) => s.contest.id)).toEqual(['sim-brand', 'sim-tag']);
  });

  it('filters out ended contests when activeOnly is enabled and validates profile JSON backup imports', () => {
    const openItem = enrichContest(
      makeContest({ id: 'open-1', submissionDeadline: '2026-12-22', status: 'open' }),
      NOW
    );
    const endedItem = enrichContest(
      makeContest({ id: 'ended-1', submissionDeadline: '2026-11-01', status: 'ended' }),
      NOW
    );
    const active = filterAndSortContests(
      [openItem, endedItem],
      { ...DEFAULT_FILTER_STATE, activeOnly: true },
      {}
    );
    expect(active.map((x) => x.contest.id)).toEqual(['open-1']);

    // Profile JSON import validation
    expect(importUserProfileJson('{bad json').ok).toBe(false);
    expect(importUserProfileJson(JSON.stringify({ schema: 'wrong' })).ok).toBe(false);

    const validImport = importUserProfileJson(
      JSON.stringify({
        schema: 'hackradar-profile-v1',
        theme: 'light',
        bookmarks: { 'open-1': 'registered', 'bad-1': 'invalid-state' },
        checklists: { 'open-1': { 'deliv-0': true } },
        compareIds: ['open-1', 'ended-1', 'open-1'],
      })
    );
    expect(validImport.ok).toBe(true);
    expect(validImport.bookmarkCount).toBe(1);
    expect(validImport.checklistCount).toBe(1);
    expect(validImport.compareCount).toBe(2);
    expect(validImport.profile?.theme).toBe('light');
  });
});
