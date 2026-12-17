import { describe, expect, it } from 'vitest';
import type { Contest } from '../../shared/schema';
import { enrichContest } from '../filter';
import {
  buildShareableBrief,
  extractHostname,
  findSimilarContests,
  preprocessContestIntel,
  splitDeliverables,
} from '../preprocess';

function makeContest(overrides: Partial<Contest> = {}): Contest {
  return {
    id: 'modelscope-mcp-agent-2026',
    title: '魔搭社区 MCP & AI Agent 开发者挑战赛',
    organizer: '魔搭社区 × 阿里云',
    platform: '魔搭社区',
    url: 'https://www.modelscope.cn/brand/view/mcp-agent-2026',
    category: 'ai-llm',
    region: 'domestic',
    mode: 'online',
    location: '线上',
    status: 'open',
    summary: '基于 MCP 协议构建多工具协同 AI Agent，支持开源部署与创空间体验。',
    highlights: ['提供免费 GPU 算力与 Token 额度', '优秀作品获魔搭首页流量扶持'],
    prizeHeadline: '¥30万总奖金池',
    prizeValueUsd: 42000,
    perks: ['免费 GPU 算力券', '大模型 Token 额度'],
    eligibility: '面向全球开发者、工程师与高校团队开放',
    teamSize: '1-4人',
    deliverables: '开源 GitHub 代码仓库 + 在线创空间 Demo + 3分钟演示视频 + 技术方案文档',
    startDate: '2026-12-01',
    registrationDeadline: '2026-12-19',
    submissionDeadline: '2026-12-21',
    tags: ['MCP', 'AI Agent', 'LLM'],
    origin: 'curated',
    updatedAt: '2026-12-16',
    brandKey: 'modelscope',
    heatScore: 92,
    participantsCount: 1680,
    ...overrides,
  };
}

describe('splitDeliverables & extractHostname', () => {
  it('splits deliverables by delimiters, deduplicates, and classifies effort tags', () => {
    const items = splitDeliverables(
      '开源 GitHub 代码仓库 + 在线创空间 Demo、3分钟演示视频 / 模型权重与推理脚本，技术方案白皮书 + ESP32 硬件实物; 开源 GitHub 代码仓库',
    );
    expect(items).toHaveLength(6);
    expect(items.map((d) => d.effortTag)).toEqual([
      '代码仓库',
      '在线原型',
      '演示视频',
      '代码仓库',
      '技术文档',
      '硬件/端侧',
    ]);
    expect(items[0]?.id).toBe('deliv-0');
    expect(items[5]?.id).toBe('deliv-5');

    const modelOnly = splitDeliverables('提交模型权重 Checkpoint + 评测 CSV');
    expect(modelOnly.map((d) => d.effortTag)).toEqual(['模型/算法', '模型/算法']);
  });

  it('provides a fallback item for empty deliverables and strips www from hostnames', () => {
    const fallback = splitDeliverables('   ');
    expect(fallback).toHaveLength(1);
    expect(fallback[0]?.effortTag).toBe('综合材料');

    expect(extractHostname('https://www.modelscope.cn/competitions/1')).toBe(
      'modelscope.cn',
    );
    expect(extractHostname('not-a-valid-url')).toBe('not-a-valid-url');
  });
});

describe('preprocessContestIntel', () => {
  const now = new Date('2026-12-17T08:00:00Z');

  it('assesses urgent high-prize solo-friendly contest and ordered milestones', () => {
    const enriched = enrichContest(makeContest(), now);
    const intel = preprocessContestIntel(enriched, now);

    expect(intel.hostname).toBe('modelscope.cn');
    expect(intel.deliverablesList).toHaveLength(4);
    expect(intel.fit.openToIndividuals).toBe(true);
    expect(intel.fit.individualLabel).toContain('支持单人 / 组队');
    expect(intel.fit.paceTone).toBe('urgent');
    expect(intel.fit.paceTag).toContain('紧急冲刺');
    expect(intel.fit.recommendation).toContain('奖池丰厚');

    expect(intel.milestones.map((m) => m.key)).toEqual([
      'start',
      'registration',
      'submission',
    ]);
    expect(intel.milestones[0]?.state).toBe('done');
    expect(intel.milestones[1]?.state).toBe('active');
    expect(intel.milestones[2]?.state).toBe('active');
  });

  it('assesses optimal team-required, upcoming, judging, and ended prep paces', () => {
    const optimalTeam = enrichContest(
      makeContest({
        teamSize: '2-5人',
        eligibility: '仅限团队报名',
        submissionDeadline: '2027-01-05',
      }),
      now,
    );
    const optimalIntel = preprocessContestIntel(optimalTeam, now);
    expect(optimalIntel.fit.openToIndividuals).toBe(false);
    expect(optimalIntel.fit.individualLabel).toContain('建议组队参赛');
    expect(optimalIntel.fit.paceTone).toBe('optimal');
    expect(optimalIntel.fit.paceTag).toContain('黄金备赛');

    const longHybrid = enrichContest(
      makeContest({
        mode: 'hybrid',
        submissionDeadline: '2027-03-10',
      }),
      now,
    );
    const longIntel = preprocessContestIntel(longHybrid, now);
    expect(longIntel.fit.paceTone).toBe('long');
    expect(longIntel.fit.recommendation).toContain('线下/混合路演');

    const upcoming = enrichContest(
      makeContest({
        startDate: '2027-02-01',
        submissionDeadline: '2027-04-01',
        status: 'upcoming',
      }),
      now,
    );
    expect(preprocessContestIntel(upcoming, now).fit.paceTag).toContain('即将开赛');

    const judging = enrichContest(
      makeContest({
        submissionDeadline: '2026-12-10',
        status: 'judging',
      }),
      now,
    );
    expect(preprocessContestIntel(judging, now).fit.paceTone).toBe('closed');
    expect(preprocessContestIntel(judging, now).fit.paceTag).toContain('评审公示中');

    const ended = enrichContest(
      makeContest({
        submissionDeadline: '2026-11-01',
        status: 'ended',
      }),
      now,
    );
    expect(preprocessContestIntel(ended, now).fit.paceTag).toContain('已结束');
  });
});

describe('buildShareableBrief & findSimilarContests', () => {
  const now = new Date('2026-12-17T08:00:00Z');

  it('formats complete shareable markdown/text brief with all key decision fields', () => {
    const enriched = enrichContest(makeContest(), now);
    const intel = preprocessContestIntel(enriched, now);
    const brief = buildShareableBrief(enriched, intel);

    expect(brief).toContain('【魔搭社区 MCP & AI Agent 开发者挑战赛】');
    expect(brief).toContain('魔搭社区 × 阿里云');
    expect(brief).toContain('¥30万总奖金池');
    expect(brief).toContain('免费 GPU 算力券、大模型 Token 额度');
    expect(brief).toContain('热度指数：92/100｜已报名 1,680 人');
    expect(brief).toContain('[代码仓库]');
    expect(brief).toContain('[演示视频]');
    expect(brief).toContain('官网直达：https://www.modelscope.cn/brand/view/mcp-agent-2026');
  });

  it('ranks similar contests by brand, category, tag overlap, and open status while excluding self', () => {
    const target = enrichContest(makeContest({ id: 'target' }), now);
    const sameBrandAndTag = enrichContest(
      makeContest({
        id: 'same-brand',
        title: '魔搭社区多模态 Agent 赛',
        brandKey: 'modelscope',
        category: 'ai-llm',
        tags: ['MCP', 'LLM'],
        heatScore: 88,
      }),
      now,
    );
    const sameCategoryAndTag = enrichContest(
      makeContest({
        id: 'same-cat',
        title: '腾讯云 Agent 挑战赛',
        organizer: '腾讯云',
        brandKey: 'tencent',
        category: 'ai-llm',
        tags: ['AI Agent'],
        heatScore: 86,
      }),
      now,
    );
    const unrelatedGlobal = enrichContest(
      makeContest({
        id: 'unrelated',
        title: 'Solana DeFi Hackathon',
        organizer: 'Solana',
        brandKey: 'solana',
        category: 'security-web3',
        region: 'global',
        tags: ['Web3', 'Rust'],
        status: 'ended',
        submissionDeadline: '2026-10-01',
        heatScore: 70,
      }),
      now,
    );

    const similar = findSimilarContests(
      target,
      [target, unrelatedGlobal, sameCategoryAndTag, sameBrandAndTag],
      2,
    );
    expect(similar.map((s) => s.contest.id)).toEqual(['same-brand', 'same-cat']);
  });
});
