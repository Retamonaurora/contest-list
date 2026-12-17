import {
  computeContestStatus,
  daysUntilDeadline,
  isStudentOnlyContest,
  validateContest,
  type Contest,
  type ContestMode,
} from '../../src/shared/schema';
import type { CollectorOptions, CollectorResult } from './types';
import {
  cleanTags,
  fetchWithTimeout,
  fromUnixSecondsToIso,
  inferCategory,
  normalizeImageUrl,
  parseIsoDatePrefix,
  parseUsdFromPrizeText,
  stripHtml,
  toIsoDate,
  truncateCleanly,
} from './utils';

export const MODELSCOPE_COMPETITIONS_URL =
  'https://modelscope.cn/api/v1/competitions?PageNumber=1&PageSize=40';

export const DATAFOUNTAIN_COMPETITIONS_URL =
  'https://www.datafountain.cn/api/competitions?page=1&per_page=25';

const MODELSCOPE_NOISE_OR_CAMPUS_PATTERN =
  /(测试专用|内部测试|高校挑战赛|高校创新创业|校园挑战赛|高校赛|勋章权益)/i;

interface ModelScopeOrganizer {
  Name?: string;
  Icon?: string;
}

export interface ModelScopeRawRace {
  Id: number | string;
  Title?: string;
  Brief?: string;
  Content?: string;
  ImageUrl?: string;
  Category?: string;
  CategoryCn?: string;
  EventType?: string;
  EventLocation?: string;
  Bonus?: number;
  BonusDesc?: string;
  EndTime?: number;
  RegistrationDeadline?: number;
  SignUpStart?: number;
  SignUpUrl?: string;
  SubmitUrl?: string;
  MemberLimit?: number;
  PlayerNum?: number;
  Status?: number;
  OrganizerInfo?: ModelScopeOrganizer[] | ModelScopeOrganizer;
}

interface ModelScopeApiResponse {
  Code?: number;
  Data?: {
    Races?: ModelScopeRawRace[];
  };
}

export interface DataFountainRawCompetition {
  id: number | string;
  title?: string;
  subTitle?: string;
  icon?: string;
  startTime?: string;
  endTime?: string;
  maxTeamSize?: number;
  reward?: string | number;
  teams?: number;
  users?: number;
  typeLabel?: string;
  state?: string;
  tags?: Array<{ nameCn?: string; nameEn?: string }>;
  organizers?: Array<{ name?: string; roleName?: string }>;
  race?: {
    id?: number;
    title?: string;
    reward?: string;
    description?: string;
  };
}

interface DataFountainApiResponse {
  cmpt?: {
    competitions?: DataFountainRawCompetition[];
  };
}

function isModelScopeCompetition(raw: ModelScopeRawRace): boolean {
  const title = stripHtml(raw.Title || '');
  if (!title || MODELSCOPE_NOISE_OR_CAMPUS_PATTERN.test(title)) {
    return false;
  }
  const cat = (raw.Category || '').toLowerCase();
  const eventType = (raw.EventType || '').toLowerCase();

  if (cat === 'meetup' || cat === 'medal_rewards') return false;
  if (eventType === 'competition') return true;
  if (cat === 'hackathon') return true;
  // Include explicit bounty/challenge/hackathon events even if tagged as devEvent
  return /(黑客松|公开赛|挑战赛|悬赏|创新赛|hackathon|bounty|challenge|能力测试)/i.test(
    title,
  );
}

function extractModelScopeOrganizer(raw: ModelScopeRawRace): string {
  const info = raw.OrganizerInfo;
  if (Array.isArray(info)) {
    const names = info
      .map((o) => stripHtml(o.Name || ''))
      .filter(Boolean)
      .slice(0, 3);
    if (names.length > 0) return names.join(' × ');
  } else if (info && typeof info === 'object' && info.Name) {
    return stripHtml(info.Name);
  }
  return '魔搭社区 ModelScope';
}

function extractModelScopeOrganizerLogo(raw: ModelScopeRawRace): string | undefined {
  const info = raw.OrganizerInfo;
  if (Array.isArray(info)) {
    for (const org of info) {
      const logo = normalizeImageUrl(org.Icon, 'https://modelscope.cn');
      if (logo) return logo;
    }
  } else if (info && typeof info === 'object' && info.Icon) {
    return normalizeImageUrl(info.Icon, 'https://modelscope.cn');
  }
  return undefined;
}

function extractModelScopeCoverImage(raw: ModelScopeRawRace): string | undefined {
  const direct = normalizeImageUrl(raw.ImageUrl, 'https://modelscope.cn');
  if (direct) return direct;

  if (typeof raw.Content === 'string' && raw.Content.length > 0) {
    const matches = raw.Content.matchAll(
      /https?:\/\/[^"'\\\s<>]+\.(?:png|jpe?g|webp)(?:\?[^"'\\\s<>]*)?/gi,
    );
    for (const match of matches) {
      const url = match[0];
      // Skip QR codes / barcodes if embedded
      if (/(qrcode|barcode|wechat[_-]?qr)/i.test(url)) continue;
      const normalized = normalizeImageUrl(url);
      if (normalized) return normalized;
    }
  }
  return undefined;
}

export function mapModelScopeRaceToContest(
  raw: ModelScopeRawRace,
  now: Date = new Date(),
): Contest | null {
  const title = stripHtml(raw.Title || '');
  if (!title) return null;

  const submissionDeadline =
    fromUnixSecondsToIso(raw.EndTime) ??
    fromUnixSecondsToIso(raw.RegistrationDeadline);
  if (!submissionDeadline) return null;

  const startDate = fromUnixSecondsToIso(raw.SignUpStart);
  const regDeadline = fromUnixSecondsToIso(raw.RegistrationDeadline);
  const organizer = extractModelScopeOrganizer(raw);
  const brief = stripHtml(raw.Brief || '');

  const url = `https://modelscope.cn/competitions/${raw.Id}`;
  const locationRaw = stripHtml(raw.EventLocation || '');
  let mode: ContestMode = 'online';
  let location = '线上';
  if (locationRaw) {
    mode = /线上|online/i.test(`${title} ${brief}`) ? 'hybrid' : 'offline';
    location = mode === 'hybrid' ? `${locationRaw} / 线上同步` : locationRaw;
  }

  const rawBonusDesc = stripHtml(raw.BonusDesc || '');
  const bonusDesc = /^(0|暂无|无|none)$/i.test(rawBonusDesc) ? '' : rawBonusDesc;
  const bonusNum = typeof raw.Bonus === 'number' && raw.Bonus > 0 ? raw.Bonus : 0;
  let prizeHeadline = '官方现金/算力及社区激励（详见官网）';
  let prizeValueUsd = 0;

  if (bonusNum > 0) {
    prizeHeadline =
      bonusNum >= 10000
        ? `¥${(bonusNum / 10000).toFixed(bonusNum % 10000 === 0 ? 0 : 1)}万奖金池`
        : `¥${bonusNum.toLocaleString('zh-CN')} 奖金`;
    prizeValueUsd = Math.round(bonusNum * 0.14);
  } else if (bonusDesc) {
    const shortWanMatch = bonusDesc.match(/^(\d+(?:\.\d+)?)\s*[wW万]$/);
    prizeHeadline = shortWanMatch
      ? `¥${shortWanMatch[1]}万总奖金池`
      : truncateCleanly(bonusDesc, 42);
    prizeValueUsd = parseUsdFromPrizeText(`${title} ${bonusDesc}`);
  } else {
    const titleUsd = parseUsdFromPrizeText(title);
    if (titleUsd > 0) {
      prizeValueUsd = titleUsd;
      prizeHeadline = '高额现金悬赏（详见赛题页）';
    }
  }

  const category = inferCategory(
    `${title} ${brief} ${raw.Category || ''} ${raw.CategoryCn || ''}`,
    [raw.Category || '', raw.CategoryCn || ''],
  );

  const cleanedBrief = brief.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\s]+/u, '').trim();
  const summary =
    cleanedBrief && cleanedBrief.length >= 24 && cleanedBrief !== title
      ? truncateCleanly(cleanedBrief, 74)
      : truncateCleanly(
          `${organizer} 在魔搭社区发起的技术挑战赛，聚焦开源模型与应用实战，面向全社会开发者开放。`,
          74,
        );

  const highlights: string[] = [
    `联合主办：${truncateCleanly(organizer, 26)}`,
    bonusDesc
      ? `核心激励：${truncateCleanly(bonusDesc, 32)}`
      : raw.PlayerNum && raw.PlayerNum > 0
        ? `已有 ${raw.PlayerNum} 人报名 · 魔搭官方托管`
        : '魔搭社区官方托管，支持开源项目提交与评测',
  ];

  const perks: string[] = [];
  if (/现金|奖金|悬赏|万/.test(`${title} ${bonusDesc}`) || bonusNum > 0) {
    perks.push('现金奖励');
  }
  if (/gpu|算力|云积分|notebook|显卡/i.test(`${brief} ${bonusDesc}`)) {
    perks.push('算力/硬件支持');
  }
  if (/证书|认证|实习|校招|1v1/.test(bonusDesc)) {
    perks.push('生态曝光与绿色通道');
  }
  if (perks.length === 0) {
    perks.push('开源社区曝光');
  }

  const memberLimit = raw.MemberLimit ?? 0;
  const teamSize =
    memberLimit === 1
      ? '个人赛（1人）'
      : memberLimit > 1
        ? `1-${memberLimit}人`
        : '个人或组队（详见官网）';

  const tags = cleanTags([
    raw.CategoryCn || '',
    raw.Category === 'hackathon'
      ? 'Hackathon'
      : raw.Category === 'llm'
        ? 'LLM'
        : '',
    '魔搭社区',
    category === 'hardware-iot' ? '机器人/开源硬件' : '开源AI',
  ]);

  const status = computeContestStatus(
    { startDate, submissionDeadline },
    now,
  );

  const coverImage = extractModelScopeCoverImage(raw);
  const organizerLogo = extractModelScopeOrganizerLogo(raw);
  const participantsCount =
    typeof raw.PlayerNum === 'number' &&
    Number.isFinite(raw.PlayerNum) &&
    raw.PlayerNum >= 10
      ? Math.round(raw.PlayerNum)
      : undefined;

  return {
    id: `modelscope-${raw.Id}`,
    title,
    organizer,
    platform: '魔搭社区',
    url,
    ...(coverImage ? { coverImage } : {}),
    ...(organizerLogo ? { organizerLogo } : {}),
    ...(participantsCount !== undefined ? { participantsCount } : {}),
    category,
    region: 'domestic',
    mode,
    location,
    status,
    summary,
    highlights,
    prizeHeadline,
    prizeValueUsd,
    perks,
    eligibility: '面向全社会开发者开放（不限学历与职业，个人与团队均可报名）',
    teamSize,
    deliverables: '开源代码仓库 + 可运行演示/评测提交 + 方案文档',
    ...(regDeadline && regDeadline !== submissionDeadline
      ? { registrationDeadline: regDeadline }
      : {}),
    submissionDeadline,
    ...(startDate ? { startDate } : {}),
    tags,
    origin: 'auto-sync',
    updatedAt: toIsoDate(now),
  };
}

export async function collectModelScopeContests(
  options: CollectorOptions = {},
): Promise<CollectorResult> {
  const now = options.now ?? new Date();
  try {
    const res = await fetchWithTimeout(MODELSCOPE_COMPETITIONS_URL, {
      timeoutMs: options.timeoutMs ?? 10000,
      fetchImpl: options.fetchImpl,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return {
        name: '魔搭社区 ModelScope',
        status: 'fallback',
        fetchedCount: 0,
        acceptedCount: 0,
        filteredOutCount: 0,
        items: [],
        note: `ModelScope API 返回 HTTP ${res.status}，已跳过`,
      };
    }

    const json = (await res.json()) as ModelScopeApiResponse;
    const races = json.Data?.Races;
    if (!Array.isArray(races)) {
      return {
        name: '魔搭社区 ModelScope',
        status: 'fallback',
        fetchedCount: 0,
        acceptedCount: 0,
        filteredOutCount: 0,
        items: [],
        note: 'ModelScope API 响应结构变化，已降级',
      };
    }

    let filteredOutCount = 0;
    const accepted: Contest[] = [];

    for (const race of races) {
      if (!isModelScopeCompetition(race)) {
        filteredOutCount += 1;
        continue;
      }

      const mapped = mapModelScopeRaceToContest(race, now);
      if (!mapped) {
        filteredOutCount += 1;
        continue;
      }

      // Drop contests ended more than 45 days ago
      if (daysUntilDeadline(mapped.submissionDeadline, now) < -45) {
        filteredOutCount += 1;
        continue;
      }

      const studentCheck = isStudentOnlyContest({
        title: mapped.title,
        organizer: mapped.organizer,
        eligibility: mapped.eligibility,
        summary: mapped.summary,
        tags: mapped.tags,
      });
      if (studentCheck.excluded) {
        filteredOutCount += 1;
        continue;
      }

      const validation = validateContest(mapped);
      if (!validation.valid || !validation.contest) {
        filteredOutCount += 1;
        continue;
      }

      accepted.push(validation.contest);
    }

    // Prioritize open/upcoming first, then higher prize & fresher deadlines; cap at 18
    accepted.sort((a, b) => {
      const aActive = a.status === 'open' || a.status === 'upcoming' ? 0 : 1;
      const bActive = b.status === 'open' || b.status === 'upcoming' ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      if (b.prizeValueUsd !== a.prizeValueUsd) return b.prizeValueUsd - a.prizeValueUsd;
      return b.submissionDeadline.localeCompare(a.submissionDeadline);
    });
    const selected = accepted.slice(0, 18);
    filteredOutCount += Math.max(0, accepted.length - selected.length);

    return {
      name: '魔搭社区 ModelScope',
      status: 'ok',
      fetchedCount: races.length,
      acceptedCount: selected.length,
      filteredOutCount,
      items: selected,
      note: `已抓取魔搭社区企业/开源赛题 ${selected.length} 项（已过滤高校赛、线下沙龙与测试项）`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      name: '魔搭社区 ModelScope',
      status: 'fallback',
      fetchedCount: 0,
      acceptedCount: 0,
      filteredOutCount: 0,
      items: [],
      note: `ModelScope 抓取超时或网络异常 (${msg})，已降级`,
    };
  }
}

export function mapDataFountainItemToContest(
  raw: DataFountainRawCompetition,
  now: Date = new Date(),
): Contest | null {
  const title = stripHtml(raw.title || '');
  if (!title) return null;

  const submissionDeadline = parseIsoDatePrefix(raw.endTime);
  if (!submissionDeadline) return null;
  const startDate = parseIsoDatePrefix(raw.startTime);

  const orgNames = (raw.organizers || [])
    .map((o) => stripHtml(o.name || ''))
    .filter(Boolean);
  const organizer = orgNames.length > 0 ? orgNames.join(' × ') : 'DataFountain';

  const raceTitle = stripHtml(raw.race?.title || '');
  const subTitle = stripHtml(raw.subTitle || '');
  const rawReward = String(raw.reward ?? '').trim();
  const numericReward = Number(rawReward.replace(/[^\d.]/g, ''));

  let prizeHeadline = '官方奖金与证书激励';
  let prizeValueUsd = 0;
  if (Number.isFinite(numericReward) && numericReward > 0) {
    prizeHeadline =
      numericReward >= 10000
        ? `¥${(numericReward / 10000).toFixed(numericReward % 10000 === 0 ? 0 : 1)}万奖金池`
        : `¥${numericReward.toLocaleString('zh-CN')} 奖金`;
    prizeValueUsd = Math.round(numericReward * 0.14);
  }

  const rawTags = (raw.tags || [])
    .map((t) => stripHtml(t.nameCn || t.nameEn || ''))
    .filter(Boolean);
  const typeLabel = stripHtml(raw.typeLabel || '');
  const category = inferCategory(
    `${title} ${raceTitle} ${typeLabel} ${rawTags.join(' ')}`,
    rawTags,
  );

  const summaryBase = subTitle && subTitle.length >= 16
    ? subTitle
    : raceTitle
      ? `「${raceTitle}」核心赛题，由 ${organizer} 主办，聚焦 ${typeLabel || '人工智能与工程实践'} 场景落地与评测。`
      : `由 ${organizer} 在 DataFountain 发起的 ${typeLabel || '智能算法与工程'} 挑战赛，面向全社会开发者开放评测与排名。`;

  const highlights: string[] = [
    `赛道方向：${typeLabel || '技术算法挑战'}${rawTags.length > 0 ? `（${rawTags.slice(0, 3).join(' / ')}）` : ''}`,
    raw.teams && raw.teams > 0
      ? `已有 ${raw.teams} 支队伍（${raw.users ?? raw.teams} 位开发者）参与角逐`
      : 'DataFountain 在线评测排行榜，实时反馈模型与方案得分',
    raceTitle ? `所属系列赛事：${raceTitle}` : `主办单位：${organizer}`,
  ];

  const maxTeam = raw.maxTeamSize ?? 0;
  const teamSize = maxTeam === 1 ? '个人赛（1人）' : maxTeam > 1 ? `1-${maxTeam}人` : '1-5人';

  const tags = cleanTags([
    ...rawTags,
    typeLabel,
    'DataFountain',
  ]);

  const status = computeContestStatus(
    { startDate, submissionDeadline },
    now,
  );

  const coverImage = normalizeImageUrl(raw.icon, 'https://www.datafountain.cn');
  const participantsCount =
    typeof raw.users === 'number' && Number.isFinite(raw.users) && raw.users > 0
      ? Math.round(raw.users)
      : undefined;

  return {
    id: `datafountain-${raw.id}`,
    title,
    organizer,
    platform: 'DataFountain',
    url: `https://www.datafountain.cn/competitions/${raw.id}`,
    ...(coverImage ? { coverImage } : {}),
    ...(participantsCount !== undefined ? { participantsCount } : {}),
    category,
    region: 'domestic',
    mode: 'online',
    location: '线上',
    status,
    summary: truncateCleanly(summaryBase, 74),
    highlights,
    prizeHeadline,
    prizeValueUsd,
    perks: prizeValueUsd > 0 ? ['现金奖金', '官方证书', '企业对接机会'] : ['官方证书', '技术榜单背书'],
    eligibility: '面向全社会开发者、科研与企业工程师开放（具体报名要求见官网）',
    teamSize,
    deliverables: '评测结果提交 + 可复现源码 + 技术方案报告',
    submissionDeadline,
    ...(startDate ? { startDate } : {}),
    tags,
    origin: 'auto-sync',
    updatedAt: toIsoDate(now),
  };
}

export async function collectDataFountainContests(
  options: CollectorOptions = {},
): Promise<CollectorResult> {
  const now = options.now ?? new Date();
  try {
    const res = await fetchWithTimeout(DATAFOUNTAIN_COMPETITIONS_URL, {
      timeoutMs: options.timeoutMs ?? 10000,
      fetchImpl: options.fetchImpl,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return {
        name: 'DataFountain',
        status: 'fallback',
        fetchedCount: 0,
        acceptedCount: 0,
        filteredOutCount: 0,
        items: [],
        note: `DataFountain API 返回 HTTP ${res.status}，已跳过`,
      };
    }

    const json = (await res.json()) as DataFountainApiResponse;
    const comps = json.cmpt?.competitions;
    if (!Array.isArray(comps)) {
      return {
        name: 'DataFountain',
        status: 'fallback',
        fetchedCount: 0,
        acceptedCount: 0,
        filteredOutCount: 0,
        items: [],
        note: 'DataFountain API 响应结构变化，已降级',
      };
    }

    let filteredOutCount = 0;
    const accepted: Contest[] = [];

    for (const comp of comps) {
      const raceTitle = stripHtml(comp.race?.title || '');
      const typeLabel = stripHtml(comp.typeLabel || '');
      // Skip permanent practice benchmarks ("入门赛") or far-future sentinel dates (e.g. 2099-12-31)
      if (typeLabel === '入门赛') {
        filteredOutCount += 1;
        continue;
      }

      const mapped = mapDataFountainItemToContest(comp, now);
      if (!mapped || mapped.submissionDeadline >= '2090-01-01') {
        filteredOutCount += 1;
        continue;
      }

      // Check student-only including parent race series title
      const studentCheck = isStudentOnlyContest({
        title: `${mapped.title} ${raceTitle}`.trim(),
        organizer: mapped.organizer,
        eligibility: mapped.eligibility,
        summary: `${mapped.summary} ${raceTitle}`.trim(),
        tags: mapped.tags,
      });
      if (studentCheck.excluded || /高校创新创业|校园大赛/.test(raceTitle)) {
        filteredOutCount += 1;
        continue;
      }

      // Keep only active/upcoming/recently-closed competitions (within 45 days)
      if (daysUntilDeadline(mapped.submissionDeadline, now) < -45) {
        filteredOutCount += 1;
        continue;
      }

      const validation = validateContest(mapped);
      if (!validation.valid || !validation.contest) {
        filteredOutCount += 1;
        continue;
      }

      accepted.push(validation.contest);
    }

    return {
      name: 'DataFountain',
      status: 'ok',
      fetchedCount: comps.length,
      acceptedCount: accepted.length,
      filteredOutCount,
      items: accepted,
      note:
        accepted.length > 0
          ? `已同步 DataFountain 开放企业/社区赛题 ${accepted.length} 项`
          : `已连通 DataFountain（抓取 ${comps.length} 项，均因高校赛/已过期超过45天被过滤）`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      name: 'DataFountain',
      status: 'fallback',
      fetchedCount: 0,
      acceptedCount: 0,
      filteredOutCount: 0,
      items: [],
      note: `DataFountain 抓取异常 (${msg})，已降级`,
    };
  }
}

export async function collectDomesticContests(
  options: CollectorOptions = {},
): Promise<CollectorResult[]> {
  return Promise.all([
    collectModelScopeContests(options),
    collectDataFountainContests(options),
  ]);
}
