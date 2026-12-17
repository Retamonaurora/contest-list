import { describe, expect, it } from 'vitest';
import type { Contest } from '../../shared/schema';
import {
  PERK_BUCKETS,
  buildPerksSummary,
  getContestPerkBuckets,
} from '../perks';

function makeContest(overrides: Partial<Contest> = {}): Contest {
  return {
    id: 'base-contest',
    title: '开发者创新挑战赛',
    organizer: '某技术社区',
    platform: '官网',
    url: 'https://example.com/contest',
    category: 'ai-llm',
    region: 'domestic',
    mode: 'online',
    status: 'open',
    summary: '面向开发者征集开源工具与应用原型。',
    highlights: ['开放命题', '社区评审'],
    prizeHeadline: '¥10万奖金池',
    prizeValueUsd: 14000,
    perks: [],
    eligibility: '全员开发者可报',
    teamSize: '1-4人',
    deliverables: '代码仓库 + Demo',
    submissionDeadline: '2027-01-20',
    tags: ['OpenSource'],
    origin: 'curated',
    updatedAt: '2026-12-16',
    ...overrides,
  };
}

describe('perks classification utility', () => {
  it('defines all 6 perk buckets with metadata', () => {
    expect(PERK_BUCKETS.map((b) => b.id)).toEqual([
      'compute',
      'api-token',
      'hardware',
      'career',
      'incubation',
      'cert',
    ]);
    for (const bucket of PERK_BUCKETS) {
      expect(bucket.label).toBeTruthy();
      expect(bucket.shortLabel).toBeTruthy();
      expect(bucket.description).toBeTruthy();
      expect(bucket.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it('classifies contests accurately across all 6 developer perk buckets', () => {
    const computeContest = makeContest({
      id: 'c-compute',
      perks: ['免费 A100 GPU 算力券', '云资源代金券'],
    });
    expect(getContestPerkBuckets(computeContest)).toContain('compute');

    const apiContest = makeContest({
      id: 'c-api',
      perks: ['千万级大模型 Token 额度', 'API Credits'],
    });
    expect(getContestPerkBuckets(apiContest)).toContain('api-token');

    const hardwareContest = makeContest({
      id: 'c-hw',
      perks: ['地瓜 RDK 开发板套件', '真机测试设备'],
      tags: ['Robotics', 'ESP32'],
    });
    expect(getContestPerkBuckets(hardwareContest)).toContain('hardware');

    const careerContest = makeContest({
      id: 'c-career',
      perks: ['大厂校招/社招内推', '面试绿色通道', '官方专家导师指导'],
    });
    expect(getContestPerkBuckets(careerContest)).toContain('career');

    const incubationContest = makeContest({
      id: 'c-inc',
      perks: ['商业化孵化加速营', '应用市场流量曝光与投资基金对接'],
    });
    expect(getContestPerkBuckets(incubationContest)).toContain('incubation');

    const certContest = makeContest({
      id: 'c-cert',
      perks: ['官方开发者认证', '荣誉证书与社区勋章'],
    });
    expect(getContestPerkBuckets(certContest)).toContain('cert');
  });

  it('supports multi-bucket classification and returns empty array when no perks match', () => {
    const multi = makeContest({
      id: 'c-multi',
      prizeHeadline: '¥500万 + 百万算力券',
      perks: ['昇腾 GPU 免费实例', '免费大模型 Token 额度', '大厂内推', '官方认证'],
      highlights: ['提供真机样机支持与商业化曝光扶持'],
    });
    expect(getContestPerkBuckets(multi)).toEqual([
      'compute',
      'api-token',
      'hardware',
      'career',
      'incubation',
      'cert',
    ]);

    const plain = makeContest({ id: 'c-plain' });
    expect(getContestPerkBuckets(plain)).toEqual([]);
  });

  it('builds summary with accurate openCount and priority sorting', () => {
    const contests: Contest[] = [
      makeContest({
        id: 'ended-gpu',
        status: 'ended',
        heatScore: 95,
        prizeValueUsd: 50000,
        perks: ['免费 GPU 算力券'],
      }),
      makeContest({
        id: 'open-gpu-low',
        status: 'open',
        heatScore: 72,
        prizeValueUsd: 10000,
        perks: ['云代金券'],
      }),
      makeContest({
        id: 'open-gpu-high',
        status: 'open',
        heatScore: 94,
        prizeValueUsd: 100000,
        perks: ['A100 算力节点', '官方证书'],
      }),
    ];

    const summary = buildPerksSummary(contests);
    expect(summary).toHaveLength(6);

    const computeSummary = summary.find((s) => s.meta.id === 'compute');
    expect(computeSummary?.contests.map((c) => c.id)).toEqual([
      'open-gpu-high',
      'open-gpu-low',
      'ended-gpu',
    ]);
    expect(computeSummary?.openCount).toBe(2);

    const certSummary = summary.find((s) => s.meta.id === 'cert');
    expect(certSummary?.contests.map((c) => c.id)).toEqual(['open-gpu-high']);
    expect(certSummary?.openCount).toBe(1);
  });
});
