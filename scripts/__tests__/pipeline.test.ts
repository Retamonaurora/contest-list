import { describe, expect, it } from 'vitest';
import type { Contest, ContestsDataset } from '../../src/shared/schema';
import {
  addContestFromUrl,
  extractContestFromHtml,
  parseCliArgs,
} from '../add-url';
import {
  checkDatasetLinks,
  classifyHttpStatus,
  formatMarkdownReport,
} from '../check-links';
import { collectDevpostContests, parseDevpostPeriod } from '../collectors/devpost';
import {
  collectDataFountainContests,
  collectModelScopeContests,
} from '../collectors/domestic';
import type { FetchLike } from '../collectors/types';
import { truncateCleanly } from '../collectors/utils';
import { mergeContests, resolveIdempotentDataset } from '../sync';

const FIXED_NOW = new Date('2026-12-16T08:00:00Z');

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function htmlResponse(html: string, status = 200): Response {
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

describe('HTML heuristic URL parser (add-url)', () => {
  it('extracts structured Contest fields from inline HTML with JSON-LD & OpenGraph', () => {
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>2027 阿里云魔搭 AI Agent 创新挑战赛 - 魔搭社区</title>
  <meta property="og:title" content="2027 阿里云魔搭 AI Agent 创新挑战赛" />
  <meta property="og:description" content="围绕多智能体协作、MCP 工具调用与端到端工程落地，征集面向真实业务场景的开源 AI Agent 应用原型。" />
  <meta property="og:image" content="//resources.modelscope.cn/race/image/demo-banner.png" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": "2027 阿里云魔搭 AI Agent 创新挑战赛",
    "startDate": "2026-12-10",
    "endDate": "2027-02-20",
    "organizer": { "@type": "Organization", "name": "魔搭社区 × 阿里云" },
    "location": { "@type": "VirtualLocation", "name": "Online" }
  }
  </script>
</head>
<body>
  <main>
    <h1>2027 阿里云魔搭 AI Agent 创新挑战赛</h1>
    <p>总奖金池：¥50万元 + 百万级云算力券支持。</p>
    <p>参赛对象：全社会开发者、工程师及学生团队均可免费报名。</p>
    <p>团队人数：1-5人自由组队。</p>
    <p>提交内容：可运行 Agent Demo、开源 GitHub 仓库与 3 分钟演示视频。</p>
    <h2>核心赛道：多智能体工程化与 RAG 检索增强</h2>
    <h2>评审支持：提供免费 GPU 算力额度与官方商业化孵化对接</h2>
  </main>
</body>
</html>`;

    const contest = extractContestFromHtml(
      'https://modelscope.cn/competitions/999',
      html,
      { now: FIXED_NOW },
    );

    expect(contest.title).toBe('2027 阿里云魔搭 AI Agent 创新挑战赛');
    expect(contest.organizer).toBe('魔搭社区 × 阿里云');
    expect(contest.platform).toBe('魔搭社区');
    expect(contest.category).toBe('ai-llm');
    expect(contest.region).toBe('domestic');
    expect(contest.mode).toBe('online');
    expect(contest.startDate).toBe('2026-12-10');
    expect(contest.submissionDeadline).toBe('2027-02-20');
    expect(contest.status).toBe('open');
    expect(contest.prizeValueUsd).toBeGreaterThan(50000);
    expect(contest.origin).toBe('url-import');
    expect(contest.coverImage).toBe(
      'https://resources.modelscope.cn/race/image/demo-banner.png',
    );
    expect(contest.brandKey).toBeTruthy();
    expect(contest.tags).toContain('AI Agent');
    expect(contest.highlights.length).toBeGreaterThanOrEqual(2);
    expect(contest.deliverables).toContain('Demo');
  });

  it('rejects student-only contests during add-url unless --force is passed', async () => {
    const studentHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head><title>第十八届全国大学生蓝桥杯软件和信息技术专业人才大赛</title></head>
<body>
  <main>
    <h1>第十八届蓝桥杯全国软件和信息技术专业人才大赛</h1>
    <p>参赛对象：仅限全日制在校大学生报名参赛。</p>
    <p>截止时间：2027-03-01</p>
  </main>
</body>
</html>`;

    const fakeFetch: FetchLike = async () => htmlResponse(studentHtml);

    await expect(
      addContestFromUrl(
        {
          url: 'https://dasai.lanqiao.cn/2027',
          dryRun: true,
          force: false,
        },
        { fetchImpl: fakeFetch, now: FIXED_NOW },
      ),
    ).rejects.toThrow(/拒绝导入纯高校\/学生专属赛事/);

    const forced = await addContestFromUrl(
      {
        url: 'https://dasai.lanqiao.cn/2027',
        dryRun: true,
        force: true,
      },
      { fetchImpl: fakeFetch, now: FIXED_NOW },
    );
    expect(forced.contest.title).toContain('蓝桥杯');
  });

  it('parses CLI flags cleanly', () => {
    const parsed = parseCliArgs([
      'https://example.com/hack',
      '--dry-run',
      '--category=hardware-iot',
    ]);
    expect(parsed).toEqual({
      url: 'https://example.com/hack',
      dryRun: true,
      force: false,
      category: 'hardware-iot',
    });
  });
});

describe('Collectors: student-only filtering & graceful fallback', () => {
  it('filters out student-only & invite-only hackathons in Devpost collector', async () => {
    const mockPayload = {
      hackathons: [
        {
          id: 9001,
          title: 'Global Cloud Agent Hackathon 2027',
          organization_name: 'CloudCorp',
          url: 'https://cloudcorp.devpost.com/',
          thumbnail_url:
            '//d112y698adiu2z.cloudfront.net/photos/production/challenge_thumbnails/005/624/479/datas/medium_square.png',
          open_state: 'open',
          displayed_location: { location: 'Online' },
          submission_period_dates: 'Dec 01, 2026 - Jan 20, 2027',
          prize_amount: '$<span data-currency-value>50,000</span>',
          prizes_counts: { cash: 3, other: 1 },
          registrations_count: 2400,
          featured: true,
          invite_only: false,
          themes: [{ name: 'AI' }, { name: 'Cloud' }],
        },
        {
          id: 9002,
          title: 'Campus High Schoolers Only Hackathon',
          organization_name: 'State University Club',
          url: 'https://campus-hs.devpost.com/',
          open_state: 'open',
          displayed_location: { location: 'Online' },
          submission_period_dates: 'Dec 10 - 30, 2026',
          prize_amount: '$<span data-currency-value>5,000</span>',
          registrations_count: 500,
          featured: false,
          invite_only: false,
          eligibility_requirement_invite_only_description:
            'Open exclusively to university students only',
          themes: [{ name: 'Education' }],
        },
        {
          id: 9003,
          title: 'Private Partner Invite Hackathon',
          organization_name: 'BigCloud',
          url: 'https://private-partner.devpost.com/',
          open_state: 'open',
          displayed_location: { location: 'Online' },
          submission_period_dates: 'Dec 01 - 28, 2026',
          prize_amount: '$<span data-currency-value>40,000</span>',
          registrations_count: 100,
          featured: false,
          invite_only: true,
          themes: [{ name: 'Enterprise' }],
        },
        {
          id: 9004,
          title: 'Ryze Hacks 2026',
          organization_name: 'ryze',
          url: 'https://ryze-hacks.devpost.com/',
          open_state: 'open',
          displayed_location: { location: 'Online' },
          submission_period_dates: 'Dec 10 - 18, 2026',
          prize_amount: '$<span data-currency-value>3,260</span>',
          registrations_count: 688,
          featured: false,
          invite_only: false,
          themes: [{ name: 'Beginner Friendly' }],
        },
        {
          id: 9005,
          title: 'AI Agents Challenge — HETIC 2026',
          organization_name: 'HETIC',
          url: 'https://hetic-ai.devpost.com/',
          open_state: 'open',
          displayed_location: { location: 'Online' },
          submission_period_dates: 'Nov 04 - Dec 18, 2026',
          prize_amount: '€<span data-currency-value>1,000</span>',
          registrations_count: 957,
          featured: false,
          invite_only: false,
          themes: [{ name: 'AI' }],
        },
      ],
    };

    const fakeFetch: FetchLike = async () => jsonResponse(mockPayload);
    const result = await collectDevpostContests({
      fetchImpl: fakeFetch,
      now: FIXED_NOW,
    });

    expect(result.status).toBe('ok');
    expect(result.fetchedCount).toBe(5);
    expect(result.acceptedCount).toBe(1);
    expect(result.filteredOutCount).toBe(4);
    expect(result.items[0].id).toBe('devpost-9001');
    expect(result.items[0].prizeValueUsd).toBe(50000);
    expect(result.items[0].submissionDeadline).toBe('2027-01-20');
    expect(result.items[0].coverImage).toBe(
      'https://d112y698adiu2z.cloudfront.net/photos/production/challenge_thumbnails/005/624/479/datas/medium_square.png',
    );
    expect(result.items[0].participantsCount).toBe(2400);
  });

  it('filters out university contests in domestic collectors and keeps open community challenges', async () => {
    const modelScopePayload = {
      Code: 200,
      Data: {
        Races: [
          {
            Id: 501,
            Title: 'Build on SGLang 线上黑客松',
            Brief: '面向全球开发者征集 SGLang 推理优化与 Agent 实战开源项目，提供 GPU 算力与现金奖励。',
            Content:
              '[{"name":"活动介绍","content":"https://resources.modelscope.cn/race/image/sglang-banner.png"}]',
            Category: 'hackathon',
            EventType: 'competition',
            BonusDesc: '现金+显卡+AMD开发者云积分',
            PlayerNum: 890,
            RegistrationDeadline: Math.floor(
              new Date('2027-01-15T00:00:00Z').getTime() / 1000,
            ),
            SignUpStart: Math.floor(
              new Date('2026-12-01T00:00:00Z').getTime() / 1000,
            ),
            MemberLimit: 5,
            OrganizerInfo: [
              {
                Name: 'SGLang',
                Icon: 'https://resources.modelscope.cn/race/image/sglang-logo.png',
              },
              { Name: '魔搭社区' },
            ],
          },
          {
            Id: 502,
            Title: '2027全国大学生人工智能挑战赛',
            Brief: '仅限全日制在校大学生参赛。',
            Category: 'llm',
            EventType: 'competition',
            RegistrationDeadline: Math.floor(
              new Date('2027-02-01T00:00:00Z').getTime() / 1000,
            ),
          },
          {
            Id: 503,
            Title: '周末线下技术沙龙 Meetup',
            Brief: '线下分享会',
            Category: 'meetup',
            EventType: 'offline-event',
            RegistrationDeadline: Math.floor(
              new Date('2026-12-20T00:00:00Z').getTime() / 1000,
            ),
          },
          {
            Id: 504,
            Title: '组队【测试专用】',
            Brief: '内部测试',
            Category: 'application',
            EventType: 'competition',
            RegistrationDeadline: Math.floor(
              new Date('2026-12-30T00:00:00Z').getTime() / 1000,
            ),
          },
          {
            Id: 505,
            Title: '天猫 AI 黑客松·高校挑战赛',
            Brief: '面向全国高校团队的黑客松。',
            Category: 'hackathon',
            EventType: 'competition',
            RegistrationDeadline: Math.floor(
              new Date('2026-12-28T00:00:00Z').getTime() / 1000,
            ),
          },
        ],
      },
    };

    const msResult = await collectModelScopeContests({
      fetchImpl: async () => jsonResponse(modelScopePayload),
      now: FIXED_NOW,
    });

    expect(msResult.status).toBe('ok');
    expect(msResult.fetchedCount).toBe(5);
    expect(msResult.acceptedCount).toBe(1);
    expect(msResult.filteredOutCount).toBe(4);
    expect(msResult.items[0].title).toBe('Build on SGLang 线上黑客松');
    expect(msResult.items[0].coverImage).toBe(
      'https://resources.modelscope.cn/race/image/sglang-banner.png',
    );
    expect(msResult.items[0].organizerLogo).toBe(
      'https://resources.modelscope.cn/race/image/sglang-logo.png',
    );
    expect(msResult.items[0].participantsCount).toBe(890);

    const dfPayload = {
      cmpt: {
        competitions: [
          {
            id: 2001,
            title: '工业大模型多模态质检算法挑战赛',
            startTime: '2026-12-01T00:00:00.000Z',
            endTime: '2027-02-15T23:59:59.000Z',
            reward: '200000',
            maxTeamSize: 4,
            typeLabel: '智能算法',
            tags: [{ nameCn: '多模态' }],
            organizers: [{ name: '华为云 × 开放原子' }],
          },
          {
            id: 2002,
            title: '医学影像分割赛题',
            startTime: '2026-12-01T00:00:00.000Z',
            endTime: '2027-02-15T23:59:59.000Z',
            reward: '50000',
            race: { title: '第十届全国大学生数学建模竞赛' },
            organizers: [{ name: '高校联合会' }],
          },
        ],
      },
    };

    const dfResult = await collectDataFountainContests({
      fetchImpl: async () => jsonResponse(dfPayload),
      now: FIXED_NOW,
    });

    expect(dfResult.status).toBe('ok');
    expect(dfResult.fetchedCount).toBe(2);
    expect(dfResult.acceptedCount).toBe(1);
    expect(dfResult.filteredOutCount).toBe(1);
    expect(dfResult.items[0].id).toBe('datafountain-2001');
  });

  it('falls back gracefully without throwing when network fails or returns HTTP 503', async () => {
    const failingFetch: FetchLike = async () => {
      throw new Error('ECONNRESET network blocked');
    };
    const http503Fetch: FetchLike = async () =>
      new Response('Service Unavailable', { status: 503 });

    const dpFallback = await collectDevpostContests({
      fetchImpl: failingFetch,
      now: FIXED_NOW,
    });
    expect(dpFallback.status).toBe('fallback');
    expect(dpFallback.items).toEqual([]);
    expect(dpFallback.note).toContain('ECONNRESET');

    const msFallback = await collectModelScopeContests({
      fetchImpl: http503Fetch,
      now: FIXED_NOW,
    });
    expect(msFallback.status).toBe('fallback');
    expect(msFallback.items).toEqual([]);
    expect(msFallback.note).toContain('503');
  });

  it('parses cross-year and same-year Devpost date ranges', () => {
    expect(
      parseDevpostPeriod('Nov 18, 2026 - Feb 01, 2027', undefined, FIXED_NOW),
    ).toEqual({
      startDate: '2026-11-18',
      submissionDeadline: '2027-02-01',
    });

    expect(
      parseDevpostPeriod('Oct 27 - Dec 22, 2026', undefined, FIXED_NOW),
    ).toEqual({
      startDate: '2026-10-27',
      submissionDeadline: '2026-12-22',
    });
  });
});

describe('Sync deduplication and curated preference', () => {
  it('prefers rich curated metadata over sparse scraped duplicates while updating fresher deadline', () => {
    const curated: Contest = {
      id: 'atlassian-codegeist-2026',
      title: 'Atlassian Codegeist 2026',
      organizer: 'Atlassian',
      platform: 'Devpost',
      url: 'https://codegeist2026.devpost.com/',
      category: 'cloud-opensource',
      region: 'global',
      mode: 'online',
      location: '线上',
      status: 'open',
      summary:
        'Atlassian 官方年度旗舰应用开发赛，基于 Forge 平台为 Jira/Confluence 打造 AI 赋能插件，商业化变现路径极清晰。',
      highlights: [
        '三大核心赛道：AI 提效插件、团队协作工作流、企业级开发运维集成',
        '优秀作品可直接上架 Atlassian Marketplace 获取全球企业订阅分成',
        '支持免费 Forge 云托管与官方技术导师答疑',
      ],
      prizeHeadline: '$120,000 USD 总奖金池',
      prizeValueUsd: 120000,
      perks: ['现金奖金', 'Marketplace 上架流量', '官方认证'],
      eligibility: '全球开发者公开可报（不限学历与职业）',
      teamSize: '1-5人',
      deliverables: '已部署 Forge 应用 Demo + 安装链接 + 3分钟演示视频',
      startDate: '2026-10-27',
      submissionDeadline: '2026-12-22',
      tags: ['Atlassian', 'Forge', 'Cloud', 'AI插件'],
      origin: 'curated',
      updatedAt: '2026-12-16',
    };

    const sparseScraped: Contest = {
      id: 'devpost-31572',
      title: 'Codegeist 2026',
      organizer: 'Atlassian',
      platform: 'Devpost',
      url: 'https://codegeist2026.devpost.com/?utm_source=api',
      coverImage:
        'https://d112y698adiu2z.cloudfront.net/photos/production/challenge_thumbnails/005/624/479/datas/medium_square.png',
      participantsCount: 11024,
      category: 'hackathon',
      region: 'global',
      mode: 'online',
      location: '线上',
      status: 'open',
      summary: 'Scraped brief summary from Devpost API.',
      highlights: ['Generic highlight'],
      prizeHeadline: '$120,000',
      prizeValueUsd: 120000,
      perks: ['现金奖金'],
      eligibility: '全球开发者公开可报',
      teamSize: '1-4人',
      deliverables: 'Demo + Repo',
      startDate: '2026-10-27',
      submissionDeadline: '2026-12-28',
      tags: ['Devpost'],
      origin: 'auto-sync',
      updatedAt: '2026-12-16',
    };

    const result = mergeContests([curated], [sparseScraped], FIXED_NOW);

    expect(result.contests).toHaveLength(1);
    expect(result.duplicateMergedCount).toBe(1);
    const merged = result.contests[0];
    expect(merged.id).toBe('atlassian-codegeist-2026');
    expect(merged.origin).toBe('curated');
    expect(merged.summary).toBe(curated.summary);
    expect(merged.highlights).toEqual(curated.highlights);
    expect(merged.deliverables).toBe(curated.deliverables);
    // Fresher deadline, coverImage, participantsCount from auto-sync should be adopted, plus brandKey & heatScore enriched
    expect(merged.submissionDeadline).toBe('2026-12-28');
    expect(merged.coverImage).toBe(sparseScraped.coverImage);
    expect(merged.participantsCount).toBe(11024);
    expect(merged.brandKey).toBe('atlassian');
    expect(merged.heatScore).toBeGreaterThanOrEqual(55);
    expect(merged.heatScore).toBeLessThanOrEqual(99);
  });

  it('truncates long summaries cleanly at sentence or word boundaries with ellipsis', () => {
    const withSentence =
      '12.19 杭州站测试开启！在线测试提供华硕高性能 PC 和 Notebook GPU 实例，动手部署 Qwen 模型完成文本生成任务。现场还将赠送万能支架等精美周边和 Notebook 时长福利。';
    const clippedSentence = truncateCleanly(withSentence, 108);
    expect(clippedSentence.endsWith('。')).toBe(true);
    expect(clippedSentence).not.toMatch(/Noteb$/);

    const noPeriod =
      '魔搭 AI 公开赛 2027 联合 DCAI@PKU、Google LiteRT、HKUDS、LlamaFactory、OpenBMB、Qwen、SGLang 等开源社区共同发起，聚焦多模态与端侧推理创新应用落地实践';
    const clippedClause = truncateCleanly(noPeriod, 68);
    expect(clippedClause.endsWith('…')).toBe(true);
    expect(clippedClause.length).toBeLessThanOrEqual(68);
  });

  it('merges research seed contests with boardType=research and preserves all V7 academic fields', () => {
    const researchSeed: Contest = {
      id: 'cvpr-2027-autonomous-grand-challenge',
      title: 'CVPR 2027 Autonomous Grand Challenge',
      organizer: 'OpenDriveLab · CVPR 2027 Workshop',
      platform: 'OpenDriveLab / Hugging Face',
      url: 'https://opendrivelab.com/challenge2027/',
      category: 'ai-llm',
      region: 'global',
      mode: 'online',
      location: '线上评测 / CVPR 现场颁奖',
      status: 'open',
      summary: 'CVPR 官方自动驾驶端到端规划与 3D Occupancy 旗舰挑战赛，开放多传感器基准评测。',
      highlights: ['覆盖端到端规划与世界模型赛道', '优胜团队受邀 CVPR Workshop Oral'],
      prizeHeadline: '$50,000 USD + Workshop Paper',
      prizeValueUsd: 50000,
      perks: ['Workshop 论文发表', '官方证书', '顶会 Oral 展示'],
      eligibility: '面向全球高校实验室、科研人员与企业研发团队开放',
      teamSize: '不限人数（推荐 1-6 人）',
      deliverables: '评测服务器提交结果 + 技术报告 + 可复现代码仓库',
      startDate: '2026-12-01',
      submissionDeadline: '2027-04-20',
      tags: ['CVPR', '3D Occupancy', 'Autonomous Driving'],
      origin: 'curated',
      updatedAt: '2026-12-17',
      boardType: 'research',
      venue: 'CVPR 2027',
      ccfTier: 'CCF-A',
      researchArea: '3d-slam',
      paperOpportunity: 'Top-3 受邀发表 CVPR Workshop Paper + Oral',
      datasetBenchmark: 'nuScenes / OpenScene / NAVSIM',
      computeTier: '单卡 24GB 可跑基线 · 冲榜建议多卡',
    };

    const result = mergeContests([], [], FIXED_NOW, [researchSeed]);

    expect(result.researchStats.fetchedCount).toBe(1);
    expect(result.researchStats.acceptedCount).toBe(1);
    expect(result.researchStats.filteredOutCount).toBe(0);
    expect(result.contests).toHaveLength(1);

    const item = result.contests[0];
    expect(item.boardType).toBe('research');
    expect(item.venue).toBe('CVPR 2027');
    expect(item.ccfTier).toBe('CCF-A');
    expect(item.researchArea).toBe('3d-slam');
    expect(item.paperOpportunity).toBe(researchSeed.paperOpportunity);
    expect(item.datasetBenchmark).toBe(researchSeed.datasetBenchmark);
    expect(item.computeTier).toBe(researchSeed.computeTier);
    expect(item.brandKey).toBeTruthy();
    expect(item.heatScore).toBeGreaterThanOrEqual(75);
    expect(item.heatScore).toBeLessThanOrEqual(99);
  });

  it('preserves existing generatedAt when contests content is byte-for-byte identical', () => {
    const sampleContest: Contest = {
      id: 'sample-open-1',
      title: 'Sample Enterprise Challenge',
      organizer: 'OpenTech',
      platform: 'Official',
      url: 'https://opentech.example.com/challenge',
      repoUrl: 'https://github.com/opentech/baseline',
      category: 'ai-llm',
      region: 'global',
      mode: 'online',
      location: '线上',
      status: 'open',
      summary: 'Enterprise AI benchmark challenge open to all developers.',
      highlights: ['Open baseline repo provided', 'Cash prizes and credits'],
      prizeHeadline: '$20,000 USD',
      prizeValueUsd: 20000,
      perks: ['现金奖金'],
      eligibility: '全球开发者公开可报',
      teamSize: '1-4人',
      deliverables: 'Repo + Demo',
      submissionDeadline: '2027-02-15',
      tags: ['AI', 'Open Source'],
      origin: 'curated',
      updatedAt: '2026-12-17',
      boardType: 'industry',
      brandKey: 'generic',
      heatScore: 80,
    };

    const existing: ContestsDataset = {
      generatedAt: '2026-12-16T00:00:00.000Z',
      sources: [
        {
          name: '精选种子库 (Curated Seed)',
          status: 'ok',
          fetchedCount: 1,
          acceptedCount: 1,
          filteredOutCount: 0,
        },
      ],
      contests: [sampleContest],
    };

    const nextSame: ContestsDataset = {
      ...existing,
      generatedAt: '2026-12-17T12:00:00.000Z',
      contests: [{ ...sampleContest }],
    };

    const resSame = resolveIdempotentDataset(existing, nextSame);
    expect(resSame.unchanged).toBe(true);
    expect(resSame.dataset.generatedAt).toBe('2026-12-16T00:00:00.000Z');

    const nextChanged: ContestsDataset = {
      ...nextSame,
      contests: [{ ...sampleContest, prizeValueUsd: 25000 }],
    };
    const resChanged = resolveIdempotentDataset(existing, nextChanged);
    expect(resChanged.unchanged).toBe(false);
    expect(resChanged.dataset.generatedAt).toBe('2026-12-17T12:00:00.000Z');
  });
});

describe('Link Health Inspector (check-links)', () => {
  it('classifies HTTP status codes into ok / protected / broken', () => {
    expect(classifyHttpStatus(200)).toBe('ok');
    expect(classifyHttpStatus(301)).toBe('ok');
    expect(classifyHttpStatus(403)).toBe('protected');
    expect(classifyHttpStatus(429)).toBe('protected');
    expect(classifyHttpStatus(404)).toBe('broken');
    expect(classifyHttpStatus(502)).toBe('broken');
  });

  it('checks url + repoUrl offline with HEAD->GET fallback, flags stale contests, and renders Markdown', async () => {
    const dataset: ContestsDataset = {
      generatedAt: '2026-12-17T00:00:00.000Z',
      sources: [],
      contests: [
        {
          id: 'ok-and-repo',
          title: 'CVPR Autonomous Challenge',
          organizer: 'OpenDriveLab',
          platform: 'OpenDriveLab',
          url: 'https://ok.example.com/cvpr',
          repoUrl: 'https://github.com/OpenDriveLab/DriveLM',
          category: 'ai-llm',
          region: 'global',
          mode: 'online',
          status: 'open',
          summary: 'Open research challenge.',
          highlights: ['Track A'],
          prizeHeadline: '$50,000',
          prizeValueUsd: 50000,
          perks: ['Workshop Paper'],
          eligibility: 'Open to all',
          teamSize: '1-5',
          deliverables: 'Code + Paper',
          submissionDeadline: '2027-03-01',
          tags: ['CVPR'],
          origin: 'curated',
          updatedAt: '2026-12-17',
          boardType: 'research',
        },
        {
          id: 'protected-and-stale',
          title: 'Protected Old Contest',
          organizer: 'Devpost',
          platform: 'Devpost',
          url: 'https://cf.example.com/blocked',
          repoUrl: 'https://dead.example.com/missing',
          category: 'hackathon',
          region: 'global',
          mode: 'online',
          status: 'ended',
          summary: 'Old contest past deadline.',
          highlights: ['Past'],
          prizeHeadline: '$1,000',
          prizeValueUsd: 1000,
          perks: ['Badge'],
          eligibility: 'Open',
          teamSize: '1-4',
          deliverables: 'Demo',
          submissionDeadline: '2026-10-01',
          tags: ['Hack'],
          origin: 'curated',
          updatedAt: '2026-12-17',
        },
      ],
    };

    const fakeFetch: FetchLike = async (input, init) => {
      const url = String(input);
      if (url.includes('ok.example.com') && init?.method === 'HEAD') {
        return new Response(null, { status: 405 });
      }
      if (url.includes('ok.example.com') && init?.method === 'GET') {
        return new Response('ok', { status: 200 });
      }
      if (url.includes('github.com')) {
        return new Response(null, { status: 200 });
      }
      if (url.includes('cf.example.com')) {
        return new Response('Cloudflare', { status: 403 });
      }
      return new Response('Not Found', { status: 404 });
    };

    const report = await checkDatasetLinks(dataset, {
      fetchImpl: fakeFetch,
      concurrency: 2,
      now: FIXED_NOW,
    });

    expect(report.totalLinks).toBe(4);
    expect(report.okCount).toBe(2);
    expect(report.protectedCount).toBe(1);
    expect(report.brokenCount).toBe(1);
    expect(report.staleCount).toBe(1);
    expect(report.staleContests[0].id).toBe('protected-and-stale');

    const md = formatMarkdownReport(report);
    expect(md).toContain('疑似失效链接明细');
    expect(md).toContain('https://dead.example.com/missing');
    expect(md).toContain('已过期超过 30 天赛事');
  });
});
