import { describe, expect, it } from 'vitest';
import {
  CATEGORY_LABELS,
  CCF_TIERS,
  CCF_TIER_LABELS,
  CONTEST_CATEGORIES,
  CONTEST_MODES,
  CONTEST_REGIONS,
  CONTEST_STATUSES,
  MODE_LABELS,
  REGION_LABELS,
  RESEARCH_AREA_LABELS,
  RESEARCH_AREA_ORDER,
  STATUS_LABELS,
  computeContestStatus,
  daysUntilDeadline,
  dedupeKey,
  inferBrandKey,
  isStudentOnlyContest,
  validateContest,
  validateDataset,
  type Contest,
  type ContestsDataset,
} from '../schema';

function makeValidContest(overrides: Partial<Contest> = {}): Contest {
  return {
    id: 'harmonyos-innovation-2026',
    title: '2026 华为鸿蒙应用创新赛',
    organizer: '华为开发者联盟',
    platform: '华为开发者官网',
    url: 'https://developer.huawei.com/consumer/cn/activity/harmonyos-2026',
    category: 'harmony-eco',
    region: 'domestic',
    mode: 'hybrid',
    location: '深圳 / 线上同步',
    status: 'open',
    summary: '面向全员开发者征集 HarmonyOS Next 原生应用与元服务，聚焦端侧 AI 与跨端协同体验。',
    highlights: [
      '覆盖端侧 AI、鸿蒙原生元服务与多端流转三大热门赛道',
      '提供真机云测资源、官方架构师辅导与华为应用市场流量曝光',
    ],
    prizeHeadline: '¥500万总奖金池',
    prizeValueUsd: 700000,
    perks: ['云测算力券', '应用市场流量扶持', '官方开发者认证'],
    eligibility: '全员开发者可报（不限学历与职业）',
    teamSize: '1-5人',
    deliverables: '可运行应用安装包 + 源码说明 + 3分钟功能演示视频',
    registrationDeadline: '2026-12-25',
    submissionDeadline: '2027-01-15',
    startDate: '2026-11-01',
    tags: ['HarmonyOS', 'ArkTS', '端侧AI'],
    origin: 'curated',
    updatedAt: '2026-12-16',
    ...overrides,
  };
}

describe('schema metadata maps', () => {
  it('provides Chinese labels for all enums', () => {
    for (const cat of CONTEST_CATEGORIES) {
      expect(CATEGORY_LABELS[cat]).toBeTruthy();
    }
    for (const status of CONTEST_STATUSES) {
      expect(STATUS_LABELS[status]).toBeTruthy();
    }
    for (const region of CONTEST_REGIONS) {
      expect(REGION_LABELS[region]).toBeTruthy();
    }
    for (const mode of CONTEST_MODES) {
      expect(MODE_LABELS[mode]).toBeTruthy();
    }
  });
});

describe('isStudentOnlyContest', () => {
  it('excludes known pure Chinese college/academic competitions', () => {
    const academicCases = [
      { title: '第十届中国国际“互联网+”大学生创新创业大赛' },
      { title: '第十九届“挑战杯”全国大学生课外学术科技作品竞赛' },
      { title: '第十七届蓝桥杯全国软件和信息技术专业人才大赛' },
      { title: '2026 全国大学生数学建模竞赛 (CUMCM)' },
      { title: '2026 全国大学生电子设计竞赛' },
      { title: '中国大学生计算机设计大赛' },
      { title: '2026 ICPC 亚洲区域赛' },
      {
        title: 'AI 创新挑战赛',
        organizer: '教育部高等学校计算机类专业教学指导委员会',
      },
    ];

    for (const item of academicCases) {
      const result = isStudentOnlyContest(item);
      expect(result.excluded, `Expected excluded for ${item.title}`).toBe(true);
      expect(result.reason).toBeTruthy();
    }
  });

  it('excludes contests with explicit or implicit student-only eligibility', () => {
    const studentOnlyCases = [
      {
        title: '2026 校园 AI 黑客松',
        eligibility: '仅限全国普通高校全日制在校大学生组队参赛',
      },
      {
        title: 'Campus Builders Hackathon',
        eligibility: 'University students only. Must have a valid .edu email.',
      },
      {
        title: 'Future Coders Jam',
        eligibility: 'Open exclusively to high school students.',
      },
      {
        title: 'Spring Collegiate AI Challenge',
        eligibility: 'Must be a currently enrolled college student.',
      },
      {
        title: '高校创新挑战赛',
        eligibility: '全国普通高校全日制本科生及研究生',
      },
      {
        title: 'Winter Hack',
        eligibility: 'High school and university students',
      },
    ];

    for (const item of studentOnlyCases) {
      const result = isStudentOnlyContest(item);
      expect(result.excluded, `Expected excluded for ${item.title}`).toBe(true);
    }
  });

  it('never falsely excludes open enterprise/community contests that also welcome students', () => {
    const openCases = [
      {
        title: '2026 华为鸿蒙应用创新赛',
        organizer: '华为开发者联盟',
        eligibility: '不限身份，开发者与学生均可',
      },
      {
        title: '阿里云天池 × 魔搭 AI Agent 挑战赛',
        organizer: '魔搭社区 × 阿里云',
        eligibility: '面向全球开发者、在职工程师、创业团队及高校学生开放',
      },
      {
        title: 'Google Cloud AI Agent Global Hackathon',
        organizer: 'Google Cloud',
        eligibility: 'Open to developers, professionals, and students worldwide (18+).',
      },
      {
        title: 'Tencent Hunyuan Hackathon',
        organizer: '腾讯云',
        eligibility: '企业开发者、独立开发者及在校大学生均可组队参赛，不限学历与职业',
      },
      {
        title: 'AdventureX 开发者黑客松',
        organizer: 'AdventureX 开源社区',
        eligibility: '面向全社会开发者开放，欢迎独立开发者、设计师与学生组队',
      },
    ];

    for (const item of openCases) {
      const result = isStudentOnlyContest(item);
      expect(result.excluded, `Expected NOT excluded for ${item.title}`).toBe(false);
    }
  });
});

describe('daysUntilDeadline & computeContestStatus', () => {
  const now = new Date('2026-12-16T10:00:00Z');

  it('computes exact UTC calendar day deltas', () => {
    expect(daysUntilDeadline('2026-12-20', now)).toBe(4);
    expect(daysUntilDeadline('2026-12-16', now)).toBe(0);
    expect(daysUntilDeadline('2026-12-10', now)).toBe(-6);
    expect(Number.isNaN(daysUntilDeadline('2026-02-30', now))).toBe(true);
    expect(Number.isNaN(daysUntilDeadline('not-a-date', now))).toBe(true);
  });

  it('computes open, upcoming, judging, and ended statuses accurately', () => {
    expect(
      computeContestStatus(
        { startDate: '2026-11-01', submissionDeadline: '2026-12-20' },
        now,
      ),
    ).toBe('open');

    expect(
      computeContestStatus(
        { submissionDeadline: '2026-12-16' },
        now,
      ),
    ).toBe('open');

    expect(
      computeContestStatus(
        { startDate: '2027-01-10', submissionDeadline: '2027-03-01' },
        now,
      ),
    ).toBe('upcoming');

    expect(
      computeContestStatus(
        { submissionDeadline: '2026-12-10', status: 'judging' },
        now,
      ),
    ).toBe('judging');

    expect(
      computeContestStatus(
        { submissionDeadline: '2026-12-10', status: 'open' },
        now,
      ),
    ).toBe('ended');

    expect(
      computeContestStatus(
        { submissionDeadline: '2026-09-01', status: 'judging' },
        now,
      ),
    ).toBe('ended');
  });
});

describe('validateContest & validateDataset', () => {
  it('accepts a valid contest and valid dataset', () => {
    const valid = makeValidContest();
    const res = validateContest(valid);
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual([]);
    expect(res.contest?.id).toBe(valid.id);

    const dataset: ContestsDataset = {
      generatedAt: '2026-12-16T11:30:00Z',
      sources: [
        {
          name: 'seed-curated',
          status: 'ok',
          fetchedCount: 1,
          acceptedCount: 1,
          filteredOutCount: 0,
        },
      ],
      contests: [valid],
    };
    const dsRes = validateDataset(dataset);
    expect(dsRes.valid).toBe(true);
    expect(dsRes.errors).toEqual([]);
  });

  it('rejects invalid fields and duplicate ids', () => {
    const bad = makeValidContest({
      url: 'ftp://invalid.example.com',
      prizeValueUsd: -100,
      submissionDeadline: '2026-02-30',
      category: 'unknown-cat' as Contest['category'],
    });
    const res = validateContest(bad);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(4);

    const dupDataset = {
      generatedAt: '2026-12-16T11:30:00Z',
      sources: [],
      contests: [makeValidContest(), makeValidContest()],
    };
    const dsRes = validateDataset(dupDataset);
    expect(dsRes.valid).toBe(false);
    expect(dsRes.errors.some((e) => e.includes('duplicate id'))).toBe(true);
  });
});

describe('dedupeKey', () => {
  it('canonicalizes equivalent URLs regardless of protocol, www, trailing slash, hash, or tracking params', () => {
    const a = dedupeKey({
      url: 'https://www.Devpost.com/hackathons/ai-agent-2026/?utm_source=twitter&utm_medium=social#prizes',
      title: 'AI Agent Hackathon',
      organizer: 'Google',
    });
    const b = dedupeKey({
      url: 'http://devpost.com/hackathons/ai-agent-2026',
      title: 'AI Agent 全球黑客松',
      organizer: 'Google Cloud',
    });
    expect(a).toBe(b);
  });

  it('keeps distinct URLs separate and falls back to normalized organizer+title when URL is invalid', () => {
    const x = dedupeKey({
      url: 'https://a.devpost.com/',
      title: 'Hack A',
      organizer: 'Org',
    });
    const y = dedupeKey({
      url: 'https://b.devpost.com/',
      title: 'Hack B',
      organizer: 'Org',
    });
    expect(x).not.toBe(y);

    const f1 = dedupeKey({
      url: '',
      title: '华为鸿蒙 应用创新赛',
      organizer: '华为开发者联盟',
    });
    const f2 = dedupeKey({
      url: 'not-a-url',
      title: '华为鸿蒙-应用创新赛',
      organizer: '华为开发者联盟',
    });
    expect(f1).toBe(f2);
  });
});

describe('V3 optional visual & heat fields', () => {
  it('accepts and preserves valid coverImage, organizerLogo, brandKey, heatScore, and participantsCount', () => {
    const enriched = makeValidContest({
      coverImage: 'https://cdn.example.com/banners/harmony-2026.png',
      organizerLogo: 'https://cdn.example.com/logos/huawei.svg',
      brandKey: 'harmonyos',
      heatScore: 94,
      participantsCount: 3820,
    });
    const res = validateContest(enriched);
    expect(res.valid).toBe(true);
    expect(res.contest?.coverImage).toBe(enriched.coverImage);
    expect(res.contest?.organizerLogo).toBe(enriched.organizerLogo);
    expect(res.contest?.brandKey).toBe('harmonyos');
    expect(res.contest?.heatScore).toBe(94);
    expect(res.contest?.participantsCount).toBe(3820);
  });

  it('rejects malformed optional visual/heat fields', () => {
    const bad = makeValidContest({
      coverImage: 'javascript:alert(1)',
      organizerLogo: '/relative/logo.png',
      brandKey: '   ',
      heatScore: 105,
      participantsCount: -5,
    });
    const res = validateContest(bad);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBe(5);

    const floatHeat = validateContest(makeValidContest({ heatScore: 88.5 }));
    expect(floatHeat.valid).toBe(false);
  });
});

describe('inferBrandKey', () => {
  it('resolves enterprise brands and sub-brands with accurate precedence', () => {
    expect(
      inferBrandKey({
        organizer: 'OpenHarmony 开源社区',
        platform: 'OpenHarmony 官网',
        title: 'OpenHarmony 开源鸿蒙开发者挑战赛',
        url: 'https://www.openharmony.cn/',
      }),
    ).toBe('openharmony');

    expect(
      inferBrandKey({
        organizer: '华为开发者联盟',
        platform: '华为开发者官网',
        title: '2026 华为鸿蒙应用创新赛',
        url: 'https://developer.huawei.com/',
      }),
    ).toBe('harmonyos');

    expect(
      inferBrandKey({
        organizer: '华为计算产品线',
        platform: '华为昇腾社区',
        title: '昇腾 AI 创新大赛 2026',
        url: 'https://www.hiascend.com/',
      }),
    ).toBe('huawei');

    expect(
      inferBrandKey({
        organizer: '魔搭社区 × 阿里云',
        platform: '魔搭社区',
        title: '魔搭 MCP 与 AI Agent 开发者挑战赛',
        url: 'https://modelscope.cn/brand/view/mcp',
      }),
    ).toBe('modelscope');

    expect(
      inferBrandKey({
        organizer: '蚂蚁集团 × OceanBase',
        platform: '魔搭社区',
        title: '蚂蚁 ATEC 数据库与安全挑战赛',
        url: 'https://modelscope.cn/competitions/123',
      }),
    ).toBe('ant');

    expect(
      inferBrandKey({
        organizer: 'GitHub',
        platform: 'GitHub',
        title: 'GitHub Copilot Extensions Hackathon',
        url: 'https://github.com/events',
      }),
    ).toBe('github');

    expect(
      inferBrandKey({
        organizer: 'Atlassian',
        platform: 'Devpost',
        title: 'Codegeist 2026 AI Hackathon',
        url: 'https://codegeist.devpost.com/',
      }),
    ).toBe('atlassian');

    expect(
      inferBrandKey({
        organizer: 'PICO',
        platform: 'Devpost',
        title: 'PICO Spatial Computing Hackathon',
        url: 'https://pico.devpost.com/',
      }),
    ).toBe('pico');

    expect(
      inferBrandKey({
        organizer: '地瓜机器人',
        platform: '魔搭社区',
        title: '地瓜机器人 RDK 具身智能挑战赛',
        url: 'https://modelscope.cn/competitions/450',
      }),
    ).toBe('horizon');
  });

  it('falls back to platform brand or generic when sponsor is unrecognized', () => {
    expect(
      inferBrandKey({
        organizer: 'Indie Builders Guild',
        platform: 'Devpost',
        title: 'Global Winter Makers Jam',
        url: 'https://winterjam.devpost.com/',
      }),
    ).toBe('devpost');

    expect(
      inferBrandKey({
        organizer: '某垂直科技社区',
        platform: '官方活动页',
        title: '2026 极客创造赛',
        url: 'https://geekmakers.example.com/2026',
      }),
    ).toBe('generic');
  });
});

describe('V7 academic research workshop fields & brand inference', () => {
  it('provides Chinese labels for all research areas and CCF tiers', () => {
    for (const area of RESEARCH_AREA_ORDER) {
      expect(RESEARCH_AREA_LABELS[area]).toBeTruthy();
    }
    for (const tier of CCF_TIERS) {
      expect(CCF_TIER_LABELS[tier]).toBeTruthy();
    }
  });

  it('validates and preserves V7 research fields and rejects invalid values', () => {
    const research = makeValidContest({
      id: 'cvpr-autonomous-grand-challenge-2027',
      boardType: 'research',
      venue: 'CVPR 2027',
      ccfTier: 'CCF-A',
      researchArea: '3d-slam',
      paperOpportunity: '优胜方案受邀发表 CVPR Workshop Paper + Oral',
      datasetBenchmark: 'nuScenes / OpenScene / NAVSIM',
      computeTier: '单卡 24GB 可复现基线 · 冲榜建议多卡',
      repoUrl: 'https://github.com/OpenDriveLab/DriveLM',
    });
    const res = validateContest(research);
    expect(res.valid).toBe(true);
    expect(res.contest?.boardType).toBe('research');
    expect(res.contest?.venue).toBe('CVPR 2027');
    expect(res.contest?.ccfTier).toBe('CCF-A');
    expect(res.contest?.researchArea).toBe('3d-slam');
    expect(res.contest?.paperOpportunity).toBe(research.paperOpportunity);
    expect(res.contest?.datasetBenchmark).toBe(research.datasetBenchmark);
    expect(res.contest?.computeTier).toBe(research.computeTier);
    expect(res.contest?.repoUrl).toBe(research.repoUrl);

    const bad = validateContest(
      makeValidContest({
        boardType: 'academic' as Contest['boardType'],
        ccfTier: 'CCF-Z' as Contest['ccfTier'],
        researchArea: 'quantum' as Contest['researchArea'],
        venue: '  ',
        paperOpportunity: '',
        repoUrl: 'ftp://github.com/invalid-protocol',
      }),
    );
    expect(bad.valid).toBe(false);
    expect(bad.errors.length).toBe(6);
  });

  it('never falsely excludes graduate/PhD top-conference workshop challenges in isStudentOnlyContest', () => {
    const workshopCases = [
      {
        title: 'CVPR 2027 Image Matching Challenge (IMC)',
        organizer: 'CVPR Workshop Organizers',
        eligibility: '面向全球高校实验室、科研人员及硕博研究生开放',
        boardType: 'research' as const,
        venue: 'CVPR 2027',
      },
      {
        title: 'ICRA 2027 Embodied AI Habitat Challenge',
        organizer: 'ICRA Embodied AI Workshop',
        eligibility: 'Open to university research labs, PhD students, and industry scientists',
      },
      {
        title: 'MICCAI 2027 BraTS 3D Segmentation Challenge',
        organizer: 'MICCAI Society',
        eligibility: '面向全球医学影像研究者与高校科研团队',
      },
      {
        title: 'NeurIPS 2026 LLM Efficiency Workshop Challenge',
        organizer: 'NeurIPS Competition Track',
        eligibility: 'Open to academic researchers and graduate students',
      },
    ];

    for (const item of workshopCases) {
      const res = isStudentOnlyContest(item);
      expect(res.excluded, `Expected research workshop NOT excluded: ${item.title}`).toBe(
        false,
      );
    }
  });

  it('infers academic venue and benchmark platform brand keys cleanly', () => {
    expect(
      inferBrandKey({
        organizer: 'OpenDriveLab',
        platform: 'OpenDriveLab',
        title: 'CVPR 2027 Autonomous Grand Challenge',
        venue: 'CVPR 2027',
        url: 'https://opendrivelab.com/challenge2027/',
      }),
    ).toBe('opendrivelab');

    expect(
      inferBrandKey({
        organizer: 'CVPR Image Matching Workshop',
        platform: 'Kaggle',
        title: 'CVPR 2027 Image Matching Challenge',
        venue: 'CVPR 2027',
        url: 'https://www.kaggle.com/competitions/image-matching-challenge',
      }),
    ).toBe('cvpr');

    expect(
      inferBrandKey({
        organizer: 'ICRA BARN Organizers',
        platform: 'EvalAI',
        title: 'ICRA 2027 BARN Autonomous Navigation Challenge',
        venue: 'ICRA 2027',
        url: 'https://eval.ai/web/challenges/barn',
      }),
    ).toBe('icra');

    expect(
      inferBrandKey({
        organizer: 'MICCAI BraTS Organizers',
        platform: 'CodaBench',
        title: 'MICCAI 2027 3D Brain Tumor Segmentation',
        venue: 'MICCAI 2027',
        url: 'https://www.codabench.org/competitions/brats',
      }),
    ).toBe('miccai');

    expect(
      inferBrandKey({
        organizer: 'ACM Multimedia Committee',
        platform: 'ACM MM',
        title: 'ACM MM 2027 Multimodal Video Grand Challenge',
        venue: 'ACM MM 2027',
        url: 'https://acmmm.org/',
      }),
    ).toBe('acmmm');

    expect(
      inferBrandKey({
        organizer: 'Global BioML Consortium',
        platform: 'Kaggle',
        title: 'Scientific Protein Folding Benchmark',
        url: 'https://www.kaggle.com/competitions/protein-bench',
      }),
    ).toBe('kaggle');
  });
});
