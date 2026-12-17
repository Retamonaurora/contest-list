export type ContestStatus = 'open' | 'upcoming' | 'judging' | 'ended';

export type ContestCategory =
  | 'hackathon'
  | 'harmony-eco'
  | 'ai-llm'
  | 'cloud-opensource'
  | 'hardware-iot'
  | 'security-web3';

export type ContestRegion = 'domestic' | 'global';

export type ContestMode = 'online' | 'offline' | 'hybrid';

export type DataOrigin = 'curated' | 'auto-sync' | 'url-import';

export type SourceSyncStatus = 'ok' | 'partial' | 'fallback';

export type ContestBoardType = 'industry' | 'research';

export type CcfTier = 'CCF-A' | 'CCF-B' | 'Top-Conf' | 'Benchmark';

export type ResearchArea =
  | '3d-slam'
  | 'cv-general'
  | 'embodied-robotics'
  | 'multimodal-llm'
  | 'graphics-aigc'
  | 'medical-sci';

export interface Contest {
  id: string;
  title: string;
  organizer: string;
  platform: string;
  url: string;
  category: ContestCategory;
  region: ContestRegion;
  mode: ContestMode;
  location?: string;
  status: ContestStatus;
  summary: string;
  highlights: string[];
  prizeHeadline: string;
  prizeValueUsd: number;
  perks: string[];
  eligibility: string;
  teamSize: string;
  deliverables: string;
  registrationDeadline?: string;
  submissionDeadline: string;
  startDate?: string;
  tags: string[];
  origin: DataOrigin;
  updatedAt: string;
  coverImage?: string;
  organizerLogo?: string;
  brandKey?: string;
  heatScore?: number;
  participantsCount?: number;
  boardType?: ContestBoardType;
  venue?: string;
  ccfTier?: CcfTier;
  researchArea?: ResearchArea;
  paperOpportunity?: string;
  datasetBenchmark?: string;
  computeTier?: string;
  repoUrl?: string;
}

export interface SourceSyncReport {
  name: string;
  status: SourceSyncStatus;
  fetchedCount: number;
  acceptedCount: number;
  filteredOutCount: number;
  note?: string;
}

export interface ContestsDataset {
  generatedAt: string;
  sources: SourceSyncReport[];
  contests: Contest[];
}

export const CONTEST_CATEGORIES: readonly ContestCategory[] = [
  'hackathon',
  'harmony-eco',
  'ai-llm',
  'cloud-opensource',
  'hardware-iot',
  'security-web3',
] as const;

export const CONTEST_STATUSES: readonly ContestStatus[] = [
  'open',
  'upcoming',
  'judging',
  'ended',
] as const;

export const CONTEST_REGIONS: readonly ContestRegion[] = [
  'domestic',
  'global',
] as const;

export const CONTEST_MODES: readonly ContestMode[] = [
  'online',
  'offline',
  'hybrid',
] as const;

export const DATA_ORIGINS: readonly DataOrigin[] = [
  'curated',
  'auto-sync',
  'url-import',
] as const;

export const CATEGORY_LABELS: Record<ContestCategory, string> = {
  hackathon: '黑客松',
  'harmony-eco': '鸿蒙/生态',
  'ai-llm': 'AI/大模型',
  'cloud-opensource': '云与开源',
  'hardware-iot': '硬件/物联网',
  'security-web3': '安全/Web3',
};

export const CATEGORY_META: Record<
  ContestCategory,
  { label: string; shortLabel: string; description: string }
> = {
  hackathon: {
    label: '黑客松',
    shortLabel: '黑客松',
    description: '限时极客创造、产品原型与独立开发者黑客马拉松',
  },
  'harmony-eco': {
    label: '鸿蒙/生态',
    shortLabel: '鸿蒙生态',
    description: 'HarmonyOS、大厂终端生态与小程序/插件创新赛',
  },
  'ai-llm': {
    label: 'AI/大模型',
    shortLabel: 'AI大模型',
    description: '大模型应用、AI Agent、多模态与算力生态挑战赛',
  },
  'cloud-opensource': {
    label: '云与开源',
    shortLabel: '云与开源',
    description: '云原生、开源社区贡献激励、数据库与基础软件挑战赛',
  },
  'hardware-iot': {
    label: '硬件/物联网',
    shortLabel: '硬件IoT',
    description: '嵌入式开发、边缘计算、具身智能与开源硬件挑战赛',
  },
  'security-web3': {
    label: '安全/Web3',
    shortLabel: '安全Web3',
    description: '网络安全攻防、漏洞赏金、密码学与链上应用黑客松',
  },
};

export const STATUS_LABELS: Record<ContestStatus, string> = {
  open: '正在报名',
  upcoming: '即将开始',
  judging: '评审中',
  ended: '已结束',
};

export const STATUS_META: Record<
  ContestStatus,
  { label: string; description: string }
> = {
  open: {
    label: '正在报名',
    description: '当前开放报名或作品提交',
  },
  upcoming: {
    label: '即将开始',
    description: '已公布赛程，尚未到达开赛日期',
  },
  judging: {
    label: '评审中',
    description: '作品提交已截止，正在评审或等待公示',
  },
  ended: {
    label: '已结束',
    description: '赛事提交期与评审期已结束',
  },
};

export const REGION_LABELS: Record<ContestRegion, string> = {
  domestic: '国内',
  global: '全球',
};

export const REGION_META: Record<
  ContestRegion,
  { label: string; description: string }
> = {
  domestic: {
    label: '国内',
    description: '中国大陆及中文开发者生态企业/社区赛事',
  },
  global: {
    label: '全球',
    description: '面向全球开发者的国际企业与开源社区赛事',
  },
};

export const MODE_LABELS: Record<ContestMode, string> = {
  online: '线上',
  offline: '线下',
  hybrid: '混合',
};

export const MODE_META: Record<
  ContestMode,
  { label: string; description: string }
> = {
  online: {
    label: '线上',
    description: '全程远程提交与线上评审',
  },
  offline: {
    label: '线下',
    description: '需到指定城市现场参赛或路演',
  },
  hybrid: {
    label: '混合',
    description: '线上初赛提交，决赛线下路演或同步举行',
  },
};

export const ORIGIN_LABELS: Record<DataOrigin, string> = {
  curated: '编辑精选',
  'auto-sync': '自动采集',
  'url-import': 'URL导入',
};

export const CONTEST_BOARD_TYPES: readonly ContestBoardType[] = [
  'industry',
  'research',
] as const;

export const CCF_TIERS: readonly CcfTier[] = [
  'CCF-A',
  'CCF-B',
  'Top-Conf',
  'Benchmark',
] as const;

export const CCF_TIER_LABELS: Record<CcfTier, string> = {
  'CCF-A': 'CCF-A',
  'CCF-B': 'CCF-B',
  'Top-Conf': '领域顶会',
  Benchmark: '权威基准',
};

export const RESEARCH_AREA_ORDER: readonly ResearchArea[] = [
  '3d-slam',
  'cv-general',
  'embodied-robotics',
  'multimodal-llm',
  'graphics-aigc',
  'medical-sci',
] as const;

export const RESEARCH_AREA_LABELS: Record<ResearchArea, string> = {
  '3d-slam': '3D 视觉 / SLAM',
  'cv-general': '通用视觉 / 底层',
  'embodied-robotics': '具身 / 机器人',
  'multimodal-llm': '多模态 / 大模型',
  'graphics-aigc': '图形学 / 3D生成',
  'medical-sci': '医学 / 科学计算',
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

const CATEGORY_SET = new Set<string>(CONTEST_CATEGORIES);
const STATUS_SET = new Set<string>(CONTEST_STATUSES);
const REGION_SET = new Set<string>(CONTEST_REGIONS);
const MODE_SET = new Set<string>(CONTEST_MODES);
const ORIGIN_SET = new Set<string>(DATA_ORIGINS);
const SOURCE_STATUS_SET = new Set<string>(['ok', 'partial', 'fallback']);
const BOARD_TYPE_SET = new Set<string>(CONTEST_BOARD_TYPES);
const CCF_TIER_SET = new Set<string>(CCF_TIERS);
const RESEARCH_AREA_SET = new Set<string>(RESEARCH_AREA_ORDER);

export interface StudentContestCheckInput {
  title?: string;
  organizer?: string;
  eligibility?: string;
  summary?: string;
  tags?: string[];
  boardType?: ContestBoardType;
  venue?: string;
}

export interface StudentContestCheckResult {
  excluded: boolean;
  reason?: string;
}

const KNOWN_ACADEMIC_CONTEST_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /互联网\s*\+|中国国际大学生创新大赛|大学生创新创业大赛/i,
    reason: '纯高校创新创业学科竞赛（互联网+/大学生创新大赛）',
  },
  {
    pattern: /挑战杯/i,
    reason: '纯高校学科竞赛（挑战杯）',
  },
  {
    pattern: /蓝桥杯/i,
    reason: '纯高校/青少年学科竞赛（蓝桥杯）',
  },
  {
    pattern: /(全国|中国|美国)?大学生?数学建模|数学建模竞赛|\bCUMCM\b/i,
    reason: '纯高校学科竞赛（数学建模）',
  },
  {
    pattern: /(全国|中国)?大学生?电子设计竞赛/i,
    reason: '纯高校学科竞赛（电子设计竞赛）',
  },
  {
    pattern: /(全国|中国)?大学生?计算机设计大赛/i,
    reason: '纯高校学科竞赛（计算机设计大赛）',
  },
  {
    pattern:
      /(全国|中国|省|市|高校)(大|中|小)学生[\u4e00-\u9fa5A-Za-z0-9·\-]{0,18}(学科)?(竞赛|大赛|挑战赛)/i,
    reason: '纯高校/学生群体学科竞赛',
  },
  {
    pattern: /高校学科竞赛|大学生学科竞赛|教育部白名单赛事/i,
    reason: '高校学科竞赛目录赛事',
  },
  {
    pattern: /\b(ACM-?ICPC|ICPC|CCPC)\b/i,
    reason: '纯高校程序设计竞赛（ICPC/CCPC）',
  },
  {
    pattern: /青少年科技创新大赛|全国中学生|中小学(生)?(信息学|科创|编程)(竞赛|大赛)/i,
    reason: '中小学/青少年学科竞赛',
  },
];

const ACADEMIC_ORGANIZER_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /教育部高等学校[\u4e00-\u9fa5]{0,20}教学指导委员会/,
    reason: '主办方为高校教学指导委员会（学科竞赛）',
  },
  {
    pattern: /(全国|中国)大学生[\u4e00-\u9fa5]{0,20}(竞赛|大赛)组委会/,
    reason: '主办方为大学生学科竞赛组委会',
  },
];

const EXPLICIT_STUDENT_ONLY_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern:
      /(仅限|仅面向|只限|只面向|限于|须为|必须为|限全日制)[^，。；;\n]{0,20}(在校|全日制)?(大|高|中|小)?学生/i,
    reason: '参赛资格明确限定仅限在校学生',
  },
  {
    pattern:
      /(仅限|仅面向|只限|只面向)[^，。；;\n]{0,18}(高校|大学|院校|本科|研究生|硕博|校园|在校生|高校师生)/i,
    reason: '参赛资格明确限定仅限高校/在校群体',
  },
  {
    pattern: /全日制在校(大|高|中|小)?学生(方可|才可|专属|参加|报名)/i,
    reason: '参赛资格限定为全日制在校学生',
  },
  {
    pattern: /(高校|大学|在校)学生专属|仅在校生可报|不接受社会(人士|人员|开发者)/i,
    reason: '仅限学生专属，不面向社会开发者',
  },
  {
    pattern:
      /\b(university|college|high\s+school|middle\s+school|k-?12|undergraduate|graduate|postgraduate)?\s*students?\s+only\b/i,
    reason: 'Eligibility restricted to students only',
  },
  {
    pattern: /\b(high\s+schoolers?|undergraduates?|k-?12)\s+only\b/i,
    reason: 'Eligibility restricted to school/undergraduate students only',
  },
  {
    pattern:
      /\b(open|available|restricted|limited)\s+(only|exclusively)\s+to\s+(full-?time\s+|currently\s+enrolled\s+)?(university|college|high\s+school|middle\s+school|undergraduate|graduate|k-?12)?\s*students?\b/i,
    reason: 'Open exclusively to students',
  },
  {
    pattern:
      /\bexclusively\s+for\s+(university|college|high\s+school|undergraduate|graduate)?\s*students?\b/i,
    reason: 'Exclusively for students',
  },
  {
    pattern:
      /\bmust\s+be\s+(a\s+|currently\s+)?(enrolled\s+)?(full-?time\s+)?(university|college|high\s+school|undergraduate|graduate)?\s*students?\b/i,
    reason: 'Requires active student enrollment',
  },
  {
    pattern:
      /\bcurrent(ly)?\s+enrolled\s+(university|college|high\s+school|undergraduate|graduate)?\s*students?\s+only\b/i,
    reason: 'Restricted to currently enrolled students only',
  },
  {
    pattern:
      /\b(collegiate|intercollegiate|campus-only|student-only)\s+(hackathon|competition|contest|challenge)\b/i,
    reason: 'Collegiate/student-only hackathon',
  },
];

const IMPLICIT_STUDENT_AUDIENCE_PATTERN =
  /在校大学生|在校学生|全日制本科|全日制研究生|高校在校生|普通高校学生|高校学生|在校本科生|在校研究生|高中生|中学生|\b(university|college|high\s+school|middle\s+school)\s+students?\b|\bundergraduates?\b/i;

const OPEN_AUDIENCE_OVERRIDE_PATTERN =
  /不限|开发者|社会|企业|在职|专业|全员|所有人|公众|个人|创业|工程师|极客|爱好者|机构|科研|研究员|学者|实验室|学术界|产业界|\b(developers?|engineers?|professionals?|everyone|anyone|public|open\s+to\s+all|founders?|individuals?|industry|working|community|general|researchers?|scientists?|academi[ac]s?|labs?|faculty)\b/i;

const TOP_RESEARCH_WORKSHOP_PATTERN =
  /\b(CVPR|ICCV|ECCV|NeurIPS|ICML|ICLR|ICRA|IROS|CoRL|SIGGRAPH|MICCAI|ACM\s*-?\s*MM|ACL|EMNLP|NAACL|AAAI|IJCAI)\b/i;

export function isStudentOnlyContest(
  input: StudentContestCheckInput,
): StudentContestCheckResult {
  const title = (input.title ?? '').trim();
  const organizer = (input.organizer ?? '').trim();
  const eligibility = (input.eligibility ?? '').trim();
  const summary = (input.summary ?? '').trim();
  const venue = (input.venue ?? '').trim();
  const tagsText = (input.tags ?? []).join(' ').trim();

  // Top-conference graduate/PhD research workshop challenges are open to
  // global researchers and industry labs — never exclude them as undergrad exams.
  if (
    input.boardType === 'research' ||
    TOP_RESEARCH_WORKSHOP_PATTERN.test(`${title} ${organizer} ${venue}`)
  ) {
    return { excluded: false };
  }

  const titleAndTags = [title, tagsText].filter(Boolean).join(' ');
  const fullText = [title, organizer, eligibility, summary, tagsText]
    .filter(Boolean)
    .join(' ');

  for (const { pattern, reason } of KNOWN_ACADEMIC_CONTEST_PATTERNS) {
    if (pattern.test(titleAndTags) || pattern.test(summary)) {
      return { excluded: true, reason };
    }
  }

  for (const { pattern, reason } of ACADEMIC_ORGANIZER_PATTERNS) {
    if (pattern.test(organizer)) {
      return { excluded: true, reason };
    }
  }

  for (const { pattern, reason } of EXPLICIT_STUDENT_ONLY_PATTERNS) {
    if (pattern.test(eligibility) || pattern.test(title) || pattern.test(summary)) {
      return { excluded: true, reason };
    }
  }

  if (
    eligibility &&
    IMPLICIT_STUDENT_AUDIENCE_PATTERN.test(eligibility) &&
    !OPEN_AUDIENCE_OVERRIDE_PATTERN.test(eligibility)
  ) {
    return {
      excluded: true,
      reason: '参赛资格限定为学生群体，未面向社会开发者开放',
    };
  }

  if (
    !eligibility &&
    /\bstudent\s+hackathon\b/i.test(fullText) &&
    !OPEN_AUDIENCE_OVERRIDE_PATTERN.test(fullText)
  ) {
    return {
      excluded: true,
      reason: 'Student-focused hackathon without open developer eligibility',
    };
  }

  return { excluded: false };
}

function parseDateOnlyToUtcMs(dateStr: string): number | null {
  const match = DATE_ONLY_REGEX.exec(dateStr.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return utcMs;
}

function getUtcDayStartMs(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function daysUntilDeadline(
  deadline: string,
  now: Date = new Date(),
): number {
  const targetMs = parseDateOnlyToUtcMs(deadline);
  if (targetMs === null || Number.isNaN(now.getTime())) {
    return Number.NaN;
  }
  const todayMs = getUtcDayStartMs(now);
  return Math.round((targetMs - todayMs) / MS_PER_DAY);
}

export function computeContestStatus(
  contest: {
    startDate?: string;
    submissionDeadline: string;
    status?: ContestStatus;
  },
  now: Date = new Date(),
): ContestStatus {
  const daysLeft = daysUntilDeadline(contest.submissionDeadline, now);
  if (Number.isNaN(daysLeft)) {
    return contest.status ?? 'open';
  }

  if (daysLeft < 0) {
    if (contest.status === 'judging' && daysLeft >= -30) {
      return 'judging';
    }
    return 'ended';
  }

  if (contest.startDate) {
    const daysToStart = daysUntilDeadline(contest.startDate, now);
    if (!Number.isNaN(daysToStart) && daysToStart > 0) {
      return 'upcoming';
    }
  }

  return 'open';
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === 'string' && item.trim().length > 0)
  );
}

function isValidHttpUrl(value: unknown): value is string {
  if (!isNonEmptyString(value)) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidIsoTimestampOrDate(value: unknown): value is string {
  if (!isNonEmptyString(value)) {
    return false;
  }
  if (parseDateOnlyToUtcMs(value) !== null) {
    return true;
  }
  const ts = Date.parse(value);
  return !Number.isNaN(ts);
}

export function validateContest(
  raw: unknown,
): { valid: boolean; errors: string[]; contest?: Contest } {
  const errors: string[] = [];

  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { valid: false, errors: ['Contest entry must be a plain object'] };
  }

  const record = raw as Record<string, unknown>;

  const requiredStrings: Array<keyof Contest> = [
    'id',
    'title',
    'organizer',
    'platform',
    'url',
    'summary',
    'prizeHeadline',
    'eligibility',
    'teamSize',
    'deliverables',
    'submissionDeadline',
    'updatedAt',
  ];

  for (const field of requiredStrings) {
    if (!isNonEmptyString(record[field])) {
      errors.push(`Field "${field}" must be a non-empty string`);
    }
  }

  if (isNonEmptyString(record.url) && !isValidHttpUrl(record.url)) {
    errors.push('Field "url" must be a valid http(s) URL');
  }

  if (typeof record.category !== 'string' || !CATEGORY_SET.has(record.category)) {
    errors.push(
      `Field "category" must be one of: ${CONTEST_CATEGORIES.join(', ')}`,
    );
  }

  if (typeof record.region !== 'string' || !REGION_SET.has(record.region)) {
    errors.push(`Field "region" must be one of: ${CONTEST_REGIONS.join(', ')}`);
  }

  if (typeof record.mode !== 'string' || !MODE_SET.has(record.mode)) {
    errors.push(`Field "mode" must be one of: ${CONTEST_MODES.join(', ')}`);
  }

  if (typeof record.status !== 'string' || !STATUS_SET.has(record.status)) {
    errors.push(`Field "status" must be one of: ${CONTEST_STATUSES.join(', ')}`);
  }

  if (typeof record.origin !== 'string' || !ORIGIN_SET.has(record.origin)) {
    errors.push(`Field "origin" must be one of: ${DATA_ORIGINS.join(', ')}`);
  }

  if (
    typeof record.prizeValueUsd !== 'number' ||
    !Number.isFinite(record.prizeValueUsd) ||
    record.prizeValueUsd < 0
  ) {
    errors.push('Field "prizeValueUsd" must be a finite number >= 0');
  }

  if (!isStringArray(record.highlights)) {
    errors.push('Field "highlights" must be an array of non-empty strings');
  }

  if (!isStringArray(record.perks)) {
    errors.push('Field "perks" must be an array of non-empty strings');
  }

  if (!isStringArray(record.tags)) {
    errors.push('Field "tags" must be an array of non-empty strings');
  }

  if (
    isNonEmptyString(record.submissionDeadline) &&
    parseDateOnlyToUtcMs(record.submissionDeadline) === null
  ) {
    errors.push('Field "submissionDeadline" must be a valid YYYY-MM-DD date');
  }

  if (record.registrationDeadline !== undefined) {
    if (
      !isNonEmptyString(record.registrationDeadline) ||
      parseDateOnlyToUtcMs(record.registrationDeadline) === null
    ) {
      errors.push(
        'Optional field "registrationDeadline" must be a valid YYYY-MM-DD date',
      );
    }
  }

  if (record.startDate !== undefined) {
    if (
      !isNonEmptyString(record.startDate) ||
      parseDateOnlyToUtcMs(record.startDate) === null
    ) {
      errors.push('Optional field "startDate" must be a valid YYYY-MM-DD date');
    }
  }

  if (record.location !== undefined && typeof record.location !== 'string') {
    errors.push('Optional field "location" must be a string');
  }

  if (
    isNonEmptyString(record.updatedAt) &&
    !isValidIsoTimestampOrDate(record.updatedAt)
  ) {
    errors.push('Field "updatedAt" must be a valid YYYY-MM-DD or ISO date string');
  }

  if (record.coverImage !== undefined && !isValidHttpUrl(record.coverImage)) {
    errors.push('Optional field "coverImage" must be a valid http(s) URL');
  }

  if (
    record.organizerLogo !== undefined &&
    !isValidHttpUrl(record.organizerLogo)
  ) {
    errors.push('Optional field "organizerLogo" must be a valid http(s) URL');
  }

  if (record.brandKey !== undefined && !isNonEmptyString(record.brandKey)) {
    errors.push('Optional field "brandKey" must be a non-empty string');
  }

  if (record.heatScore !== undefined) {
    if (
      typeof record.heatScore !== 'number' ||
      !Number.isInteger(record.heatScore) ||
      record.heatScore < 0 ||
      record.heatScore > 100
    ) {
      errors.push(
        'Optional field "heatScore" must be an integer between 0 and 100',
      );
    }
  }

  if (record.participantsCount !== undefined) {
    if (
      typeof record.participantsCount !== 'number' ||
      !Number.isInteger(record.participantsCount) ||
      record.participantsCount < 0
    ) {
      errors.push(
        'Optional field "participantsCount" must be a non-negative integer',
      );
    }
  }

  if (record.boardType !== undefined) {
    if (
      typeof record.boardType !== 'string' ||
      !BOARD_TYPE_SET.has(record.boardType)
    ) {
      errors.push(
        `Optional field "boardType" must be one of: ${CONTEST_BOARD_TYPES.join(', ')}`,
      );
    }
  }

  if (record.venue !== undefined && !isNonEmptyString(record.venue)) {
    errors.push('Optional field "venue" must be a non-empty string');
  }

  if (record.ccfTier !== undefined) {
    if (
      typeof record.ccfTier !== 'string' ||
      !CCF_TIER_SET.has(record.ccfTier)
    ) {
      errors.push(
        `Optional field "ccfTier" must be one of: ${CCF_TIERS.join(', ')}`,
      );
    }
  }

  if (record.researchArea !== undefined) {
    if (
      typeof record.researchArea !== 'string' ||
      !RESEARCH_AREA_SET.has(record.researchArea)
    ) {
      errors.push(
        `Optional field "researchArea" must be one of: ${RESEARCH_AREA_ORDER.join(', ')}`,
      );
    }
  }

  if (
    record.paperOpportunity !== undefined &&
    !isNonEmptyString(record.paperOpportunity)
  ) {
    errors.push('Optional field "paperOpportunity" must be a non-empty string');
  }

  if (
    record.datasetBenchmark !== undefined &&
    !isNonEmptyString(record.datasetBenchmark)
  ) {
    errors.push('Optional field "datasetBenchmark" must be a non-empty string');
  }

  if (record.computeTier !== undefined && !isNonEmptyString(record.computeTier)) {
    errors.push('Optional field "computeTier" must be a non-empty string');
  }

  if (record.repoUrl !== undefined && !isValidHttpUrl(record.repoUrl)) {
    errors.push('Optional field "repoUrl" must be a valid http(s) URL');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const contest: Contest = {
    id: (record.id as string).trim(),
    title: (record.title as string).trim(),
    organizer: (record.organizer as string).trim(),
    platform: (record.platform as string).trim(),
    url: (record.url as string).trim(),
    category: record.category as ContestCategory,
    region: record.region as ContestRegion,
    mode: record.mode as ContestMode,
    ...(record.location !== undefined && (record.location as string).trim()
      ? { location: (record.location as string).trim() }
      : {}),
    status: record.status as ContestStatus,
    summary: (record.summary as string).trim(),
    highlights: (record.highlights as string[]).map((s) => s.trim()),
    prizeHeadline: (record.prizeHeadline as string).trim(),
    prizeValueUsd: record.prizeValueUsd as number,
    perks: (record.perks as string[]).map((s) => s.trim()),
    eligibility: (record.eligibility as string).trim(),
    teamSize: (record.teamSize as string).trim(),
    deliverables: (record.deliverables as string).trim(),
    ...(record.registrationDeadline !== undefined
      ? { registrationDeadline: (record.registrationDeadline as string).trim() }
      : {}),
    submissionDeadline: (record.submissionDeadline as string).trim(),
    ...(record.startDate !== undefined
      ? { startDate: (record.startDate as string).trim() }
      : {}),
    tags: (record.tags as string[]).map((s) => s.trim()),
    origin: record.origin as DataOrigin,
    updatedAt: (record.updatedAt as string).trim(),
    ...(record.coverImage !== undefined
      ? { coverImage: (record.coverImage as string).trim() }
      : {}),
    ...(record.organizerLogo !== undefined
      ? { organizerLogo: (record.organizerLogo as string).trim() }
      : {}),
    ...(record.brandKey !== undefined
      ? { brandKey: (record.brandKey as string).trim() }
      : {}),
    ...(record.heatScore !== undefined
      ? { heatScore: record.heatScore as number }
      : {}),
    ...(record.participantsCount !== undefined
      ? { participantsCount: record.participantsCount as number }
      : {}),
    ...(record.boardType !== undefined
      ? { boardType: record.boardType as ContestBoardType }
      : {}),
    ...(record.venue !== undefined
      ? { venue: (record.venue as string).trim() }
      : {}),
    ...(record.ccfTier !== undefined
      ? { ccfTier: record.ccfTier as CcfTier }
      : {}),
    ...(record.researchArea !== undefined
      ? { researchArea: record.researchArea as ResearchArea }
      : {}),
    ...(record.paperOpportunity !== undefined
      ? { paperOpportunity: (record.paperOpportunity as string).trim() }
      : {}),
    ...(record.datasetBenchmark !== undefined
      ? { datasetBenchmark: (record.datasetBenchmark as string).trim() }
      : {}),
    ...(record.computeTier !== undefined
      ? { computeTier: (record.computeTier as string).trim() }
      : {}),
    ...(record.repoUrl !== undefined
      ? { repoUrl: (record.repoUrl as string).trim() }
      : {}),
  };

  return { valid: true, errors: [], contest };
}

export function validateDataset(
  raw: unknown,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { valid: false, errors: ['Dataset must be a plain object'] };
  }

  const record = raw as Record<string, unknown>;

  if (!isValidIsoTimestampOrDate(record.generatedAt)) {
    errors.push('Field "generatedAt" must be a valid ISO timestamp or date');
  }

  if (!Array.isArray(record.sources)) {
    errors.push('Field "sources" must be an array');
  } else {
    record.sources.forEach((source, index) => {
      if (typeof source !== 'object' || source === null || Array.isArray(source)) {
        errors.push(`sources[${index}]: must be an object`);
        return;
      }
      const s = source as Record<string, unknown>;
      if (!isNonEmptyString(s.name)) {
        errors.push(`sources[${index}].name: must be a non-empty string`);
      }
      if (typeof s.status !== 'string' || !SOURCE_STATUS_SET.has(s.status)) {
        errors.push(`sources[${index}].status: must be ok, partial, or fallback`);
      }
      for (const countField of [
        'fetchedCount',
        'acceptedCount',
        'filteredOutCount',
      ] as const) {
        const val = s[countField];
        if (typeof val !== 'number' || !Number.isInteger(val) || val < 0) {
          errors.push(
            `sources[${index}].${countField}: must be a non-negative integer`,
          );
        }
      }
      if (s.note !== undefined && typeof s.note !== 'string') {
        errors.push(`sources[${index}].note: must be a string`);
      }
    });
  }

  if (!Array.isArray(record.contests)) {
    errors.push('Field "contests" must be an array');
  } else {
    const seenIds = new Set<string>();
    record.contests.forEach((item, index) => {
      const result = validateContest(item);
      if (!result.valid) {
        for (const err of result.errors) {
          errors.push(`contests[${index}]: ${err}`);
        }
      } else if (result.contest) {
        if (seenIds.has(result.contest.id)) {
          errors.push(`contests[${index}]: duplicate id "${result.contest.id}"`);
        } else {
          seenIds.add(result.contest.id);
        }
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

const TRACKING_QUERY_PARAMS = new Set([
  'ref',
  'source',
  'spm',
  'from',
  'fbclid',
  'gclid',
  'mc_cid',
  'mc_eid',
  'igshid',
]);

export function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '';
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = parsed.pathname.replace(/\/+$/, '');
    const keptParams: Array<[string, string]> = [];
    parsed.searchParams.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (
        lowerKey.startsWith('utm_') ||
        TRACKING_QUERY_PARAMS.has(lowerKey)
      ) {
        return;
      }
      keptParams.push([lowerKey, value]);
    });
    keptParams.sort(([aKey, aVal], [bKey, bVal]) =>
      aKey === bKey ? aVal.localeCompare(bVal) : aKey.localeCompare(bKey),
    );
    const query =
      keptParams.length > 0
        ? `?${keptParams.map(([k, v]) => `${k}=${v}`).join('&')}`
        : '';
    return `${hostname}${pathname}${query}`;
  } catch {
    return '';
  }
}

function normalizeIdentityText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\s\-_·•/\\|,:;()（）【】[\]「」『』《》"'“”‘’]+/g, '')
    .trim();
}

export function dedupeKey(
  contest: Pick<Contest, 'url' | 'title' | 'organizer'>,
): string {
  const canonicalUrl = normalizeUrl(contest.url);
  if (canonicalUrl) {
    return `url:${canonicalUrl}`;
  }
  const normalizedTitle = normalizeIdentityText(contest.title);
  const normalizedOrganizer = normalizeIdentityText(contest.organizer);
  return `name:${normalizedOrganizer}::${normalizedTitle}`;
}

export const KNOWN_BRAND_KEYS = [
  'huawei',
  'harmonyos',
  'alibaba',
  'modelscope',
  'tencent',
  'bytedance',
  'baidu',
  'ant',
  'xiaomi',
  'oppo',
  'vivo',
  'iflytek',
  'zhipu',
  'minimax',
  'kimi',
  'meituan',
  'bilibili',
  'horizon',
  'datawhale',
  'juejin',
  'segmentfault',
  'openharmony',
  'openeuler',
  'google',
  'aws',
  'microsoft',
  'nvidia',
  'github',
  'cloudflare',
  'anthropic',
  'huggingface',
  'meta',
  'devpost',
  'lablab',
  'ethglobal',
  'solana',
  'linux',
  'atlassian',
  'twilio',
  'pico',
  'cvpr',
  'iccv',
  'eccv',
  'neurips',
  'icml',
  'iclr',
  'icra',
  'iros',
  'corl',
  'siggraph',
  'miccai',
  'acmmm',
  'acl',
  'kaggle',
  'evalai',
  'codabench',
  'opendrivelab',
  'generic',
] as const;

export type KnownBrandKey = (typeof KNOWN_BRAND_KEYS)[number];

const SPONSOR_BRAND_RULES: Array<{ key: KnownBrandKey; pattern: RegExp }> = [
  { key: 'opendrivelab', pattern: /opendrivelab/i },
  { key: 'cvpr', pattern: /\bcvpr\b/i },
  { key: 'iccv', pattern: /\biccv\b/i },
  { key: 'eccv', pattern: /\beccv\b/i },
  { key: 'neurips', pattern: /\bneurips\b|\bnips\b/i },
  { key: 'icml', pattern: /\bicml\b/i },
  { key: 'iclr', pattern: /\biclr\b/i },
  { key: 'icra', pattern: /\bicra\b/i },
  { key: 'iros', pattern: /\biros\b/i },
  { key: 'corl', pattern: /\bcorl\b/i },
  { key: 'siggraph', pattern: /\bsiggraph\b/i },
  { key: 'miccai', pattern: /\bmiccai\b/i },
  { key: 'acmmm', pattern: /\bacm\s*-?\s*mm\b|acm\s+multimedia/i },
  { key: 'acl', pattern: /\bacl\b|\bemnlp\b|\bnaacl\b/i },
  { key: 'openharmony', pattern: /openharmony|开源鸿蒙/i },
  { key: 'openeuler', pattern: /openeuler|欧拉开源/i },
  { key: 'harmonyos', pattern: /harmonyos|鸿蒙|arkts/i },
  { key: 'huawei', pattern: /华为|huawei|昇腾|ascend|鲲鹏|kunpeng/i },
  { key: 'ant', pattern: /蚂蚁|ant\s*group|atec|oceanbase|支付宝|alipay/i },
  { key: 'pico', pattern: /\bpico\b|pico\s*xr|pico\s*spatial/i },
  { key: 'github', pattern: /\bgithub\b/i },
  { key: 'anthropic', pattern: /anthropic|\bclaude\b/i },
  { key: 'huggingface', pattern: /hugging\s*face|huggingface/i },
  { key: 'cloudflare', pattern: /cloudflare/i },
  { key: 'nvidia', pattern: /nvidia|英伟达|jetson|isaac\s*sim/i },
  { key: 'atlassian', pattern: /atlassian|codegeist/i },
  { key: 'twilio', pattern: /twilio/i },
  { key: 'google', pattern: /google|gemini|android|chrome\s+built-in|firebase|gemma/i },
  { key: 'aws', pattern: /\baws\b|amazon\s+web\s+services|bedrock|partyrock/i },
  { key: 'microsoft', pattern: /microsoft|微软|\bazure\b/i },
  { key: 'meta', pattern: /\bmeta\b|\bllama\b/i },
  { key: 'ethglobal', pattern: /ethglobal|ethereum|以太坊/i },
  { key: 'solana', pattern: /solana|colosseum/i },
  { key: 'tencent', pattern: /腾讯|tencent|混元|hunyuan|微信|wechat|cloudbase/i },
  { key: 'bytedance', pattern: /字节|bytedance|火山引擎|volcengine|豆包|doubao|扣子|\bcoze\b|\btrae\b/i },
  { key: 'baidu', pattern: /百度|baidu|文心|ernie|飞桨|paddlepaddle|apollo/i },
  { key: 'xiaomi', pattern: /小米|xiaomi|澎湃|hyperos|openvela|\bvela\b/i },
  { key: 'oppo', pattern: /\boppo\b|潘塔纳尔|coloros/i },
  { key: 'vivo', pattern: /\bvivo\b|蓝河|blueos/i },
  { key: 'iflytek', pattern: /科大讯飞|讯飞|iflytek|星火/i },
  { key: 'zhipu', pattern: /智谱|zhipu|\bglm\b|chatglm/i },
  { key: 'minimax', pattern: /minimax/i },
  { key: 'kimi', pattern: /\bkimi\b|月之暗面|moonshot/i },
  { key: 'meituan', pattern: /美团|meituan/i },
  { key: 'bilibili', pattern: /bilibili|哔哩哔哩|b站/i },
  { key: 'horizon', pattern: /地平线|地瓜机器人|horizon|d-robotics|\brdk\b/i },
  { key: 'datawhale', pattern: /datawhale/i },
  { key: 'juejin', pattern: /掘金|juejin/i },
  { key: 'segmentfault', pattern: /思否|segmentfault/i },
  { key: 'linux', pattern: /linux\s+foundation|\bcncf\b|kubecon|\blinux\b/i },
  { key: 'alibaba', pattern: /阿里|alibaba|aliyun|天池|tianchi|钉钉|dingtalk|通义|qwen|高德|amap/i },
];

const PLATFORM_BRAND_RULES: Array<{ key: KnownBrandKey; pattern: RegExp }> = [
  { key: 'kaggle', pattern: /kaggle/i },
  { key: 'evalai', pattern: /eval\.ai|evalai/i },
  { key: 'codabench', pattern: /codabench|codalab/i },
  { key: 'modelscope', pattern: /魔搭|modelscope/i },
  { key: 'lablab', pattern: /lablab/i },
  { key: 'devpost', pattern: /devpost/i },
  { key: 'alibaba', pattern: /tianchi\.aliyun\.com|aliyun\.com|天池/i },
  { key: 'huawei', pattern: /developer\.huawei\.com|huaweicloud\.com/i },
  { key: 'tencent', pattern: /cloud\.tencent\.com|weixin\.qq\.com/i },
  { key: 'bytedance', pattern: /volcengine\.com|coze\.cn|trae\.ai/i },
  { key: 'baidu', pattern: /aistudio\.baidu\.com|baidu\.com/i },
  { key: 'juejin', pattern: /juejin\.cn/i },
  { key: 'segmentfault', pattern: /segmentfault\.com/i },
  { key: 'datawhale', pattern: /datawhale\.cn/i },
  { key: 'openharmony', pattern: /openharmony\.cn/i },
  { key: 'openeuler', pattern: /openeuler\.org/i },
];

export function inferBrandKey(
  contest: Pick<Contest, 'organizer' | 'platform' | 'title' | 'url'> & {
    venue?: string;
  },
): string {
  const organizer = (contest.organizer ?? '').trim();
  const title = (contest.title ?? '').trim();
  const venue = (contest.venue ?? '').trim();
  const platform = (contest.platform ?? '').trim();
  const url = (contest.url ?? '').trim();

  // ModelScope flagship contests hosted directly by ModelScope itself
  if (/^(魔搭|modelscope)/i.test(organizer)) {
    return 'modelscope';
  }

  const primaryText = `${organizer} ${title} ${venue}`.trim();
  for (const { key, pattern } of SPONSOR_BRAND_RULES) {
    if (pattern.test(primaryText)) {
      return key;
    }
  }

  const secondaryText = `${platform} ${url}`;
  for (const { key, pattern } of PLATFORM_BRAND_RULES) {
    if (pattern.test(secondaryText)) {
      return key;
    }
  }

  for (const { key, pattern } of SPONSOR_BRAND_RULES) {
    if (pattern.test(secondaryText)) {
      return key;
    }
  }

  return 'generic';
}
