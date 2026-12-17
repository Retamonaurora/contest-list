import type { EnrichedContest } from './filter';
import {
  CATEGORY_LABEL,
  MODE_LABEL,
  ORIGIN_LABEL,
  REGION_LABEL,
  STATUS_LABEL,
  formatFullDate,
} from './format';
import { daysUntilDeadline } from '../shared/schema';

export type DeliverableEffortTag =
  | '代码仓库'
  | '在线原型'
  | '演示视频'
  | '技术文档'
  | '模型/算法'
  | '硬件/端侧'
  | '综合材料';

export interface DeliverableChecklistItem {
  id: string;
  label: string;
  effortTag: DeliverableEffortTag;
}

export interface FitAssessment {
  openToIndividuals: boolean;
  individualLabel: string;
  nonStudentFriendly: boolean;
  paceTag: string;
  paceTone: 'urgent' | 'optimal' | 'long' | 'closed';
  recommendation: string;
}

export interface TimelineMilestone {
  key: 'start' | 'registration' | 'submission';
  label: string;
  date: string;
  state: 'done' | 'active' | 'upcoming';
  hint: string;
}

export interface PreprocessedIntel {
  deliverablesList: DeliverableChecklistItem[];
  fit: FitAssessment;
  milestones: TimelineMilestone[];
  hostname: string;
}

function classifyDeliverable(text: string): DeliverableEffortTag {
  const lower = text.toLowerCase();
  if (/视频|video|录屏|演示|路演|ppt|slide|pitch/.test(lower)) {
    return '演示视频';
  }
  if (/代码|源码|git|repo|开源|脚本|仓库|github|gitee/.test(lower)) {
    return '代码仓库';
  }
  if (/demo|原型|应用|在线|部署|创空间|小程序|网页|web|bot|agent|插件|服务|apk|hap/.test(lower)) {
    return '在线原型';
  }
  if (/模型|权重|推理|训练|评测|数据集|算法|checkpoint|提交结果|csv/.test(lower)) {
    return '模型/算法';
  }
  if (/硬件|板卡|传感器|机器人|端侧|固件|设备|实物|电路/.test(lower)) {
    return '硬件/端侧';
  }
  if (/文档|报告|说明|方案|readme|白皮书|论文|设计/.test(lower)) {
    return '技术文档';
  }
  return '综合材料';
}

export function splitDeliverables(rawDeliverables: string): DeliverableChecklistItem[] {
  const cleaned = rawDeliverables.trim();
  if (!cleaned) {
    return [
      {
        id: 'deliv-0',
        label: '按官方赛题页提交完整参赛作品',
        effortTag: '综合材料',
      },
    ];
  }

  const parts = cleaned
    .split(/\s*(?:\+|＋|、|\/|，|,|；|;|以及|\s+and\s+)\s*/i)
    .map((s) => s.trim().replace(/^[及与和]\s*/, ''))
    .filter((s) => s.length >= 2);

  const uniqueParts: string[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueParts.push(part);
    }
  }

  const finalParts = uniqueParts.length > 0 ? uniqueParts : [cleaned];
  return finalParts.map((label, index) => ({
    id: `deliv-${index}`,
    label,
    effortTag: classifyDeliverable(label),
  }));
}

export function extractHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

function buildFitAssessment(
  item: EnrichedContest,
  deliverablesCount: number
): FitAssessment {
  const { contest, effectiveStatus, countdown } = item;
  const combined = `${contest.teamSize} ${contest.eligibility}`.toLowerCase();
  const openToIndividuals =
    /(^|[^\d])1\s*[-~—至到]/.test(combined) ||
    /单人|个人|不限人数|独立|1人|solo|individual/.test(combined);

  const individualLabel = openToIndividuals
    ? `支持单人 / 组队（${contest.teamSize}）`
    : `建议组队参赛（${contest.teamSize}）`;

  let paceTag = '赛程未启或已截稿';
  let paceTone: FitAssessment['paceTone'] = 'closed';
  let recommendation = '';

  if (effectiveStatus === 'open') {
    if (countdown.daysLeft >= 0 && countdown.daysLeft <= 7) {
      paceTag = `紧急冲刺 · 剩 ${countdown.daysLeft} 天`;
      paceTone = 'urgent';
      recommendation =
        contest.prizeValueUsd >= 30000
          ? `距截稿仅剩 ${countdown.daysLeft} 天但奖池丰厚，建议直接复用现成骨架快速跑通核心 Demo，优先保齐 ${deliverablesCount} 项必备交付物。`
          : `进入最后 ${countdown.daysLeft} 天冲刺期，建议控制功能范围在 1 个核心亮点内，优先保证可运行 Demo 与录屏完整提交。`;
    } else if (countdown.daysLeft > 7 && countdown.daysLeft <= 30) {
      paceTag = `黄金备赛 · 剩 ${countdown.daysLeft} 天`;
      paceTone = 'optimal';
      recommendation = openToIndividuals
        ? `处于 ${countdown.daysLeft} 天黄金备赛窗口且支持个人/小队灵活参赛，建议前 60% 时间打磨工程完成度，预留 3 天做部署与演示视频。`
        : `处于 ${countdown.daysLeft} 天黄金备赛窗口，建议尽快锁定 ${contest.teamSize} 分工（工程 + 算法/产品），同步推进 ${deliverablesCount} 项交付物。`;
    } else {
      paceTag = `提前布局 · 剩 ${countdown.daysLeft} 天`;
      paceTone = 'long';
      recommendation =
        contest.mode === 'hybrid' || contest.mode === 'offline'
          ? `时间充裕且含线下/混合路演环节，适合打磨高完成度方案并提前规划差旅与现场演示。`
          : `备赛周期充裕，适合结合日常项目或开源作品深度打磨，冲击高阶奖项与生态曝光资源。`;
    }
  } else if (effectiveStatus === 'upcoming') {
    paceTag = '即将开赛 · 提前占位';
    paceTone = 'long';
    recommendation = '赛事尚未开启，建议先加入工作台「关注」列表，提前研读往届赛题并物色队友。';
  } else if (effectiveStatus === 'judging') {
    paceTag = '评审公示中 · 复盘参考';
    paceTone = 'closed';
    recommendation = '提交通道已关闭，可参考赛题方向与交付要求，为同生态下一届赛事提前准备模板。';
  } else {
    paceTag = '已结束 · 归档参考';
    paceTone = 'closed';
    recommendation = '本期已结束，可收藏其官方入口关注下季开放或查看同类进行中赛事。';
  }

  return {
    openToIndividuals,
    individualLabel,
    nonStudentFriendly: true,
    paceTag,
    paceTone,
    recommendation,
  };
}

function buildMilestones(
  item: EnrichedContest,
  now: Date
): TimelineMilestone[] {
  const { contest } = item;
  const nodes: TimelineMilestone[] = [];

  const describeDelta = (dateStr: string): { state: 'done' | 'active' | 'upcoming'; hint: string } => {
    const delta = daysUntilDeadline(dateStr, now);
    if (Number.isNaN(delta)) {
      return { state: 'upcoming', hint: '以官网公告为准' };
    }
    if (delta < 0) {
      return { state: 'done', hint: `已过 ${Math.abs(delta)} 天` };
    }
    if (delta === 0) {
      return { state: 'active', hint: '就在今天' };
    }
    if (delta <= 7) {
      return { state: 'active', hint: `剩 ${delta} 天` };
    }
    return { state: 'upcoming', hint: `${delta} 天后` };
  };

  if (contest.startDate) {
    const info = describeDelta(contest.startDate);
    nodes.push({
      key: 'start',
      label: '开赛启动',
      date: formatFullDate(contest.startDate),
      state: info.state,
      hint: info.state === 'done' ? '已开启' : info.hint,
    });
  }

  if (contest.registrationDeadline) {
    const info = describeDelta(contest.registrationDeadline);
    nodes.push({
      key: 'registration',
      label: '报名截止',
      date: formatFullDate(contest.registrationDeadline),
      state: info.state,
      hint: info.hint,
    });
  }

  const subInfo = describeDelta(contest.submissionDeadline);
  nodes.push({
    key: 'submission',
    label: '作品提交截止',
    date: formatFullDate(contest.submissionDeadline),
    state: subInfo.state,
    hint: subInfo.hint,
  });

  return nodes;
}

export function preprocessContestIntel(
  item: EnrichedContest,
  now: Date = new Date()
): PreprocessedIntel {
  const deliverablesList = splitDeliverables(item.contest.deliverables);
  const fit = buildFitAssessment(item, deliverablesList.length);
  const milestones = buildMilestones(item, now);
  const hostname = extractHostname(item.contest.url);

  return {
    deliverablesList,
    fit,
    milestones,
    hostname,
  };
}

export function buildShareableBrief(
  item: EnrichedContest,
  intel: PreprocessedIntel
): string {
  const { contest, effectiveStatus, countdown, heatScore } = item;
  const lines = [
    `【${contest.title}】`,
    `主办/平台：${contest.organizer} · ${contest.platform}`,
    `状态/截止：${STATUS_LABEL[effectiveStatus]}（${countdown.label}，截稿 ${formatFullDate(contest.submissionDeadline)}）`,
    `分类/形式：${CATEGORY_LABEL[contest.category]} · ${REGION_LABEL[contest.region]}·${MODE_LABEL[contest.mode]}${contest.location ? `（${contest.location}）` : ''}`,
    `奖金与福利：${contest.prizeHeadline}${contest.perks.length > 0 ? `｜${contest.perks.join('、')}` : ''}`,
    `热度指数：${heatScore}/100${contest.participantsCount ? `｜已报名 ${contest.participantsCount.toLocaleString()} 人` : ''}`,
    `核心概要：${contest.summary}`,
  ];

  if (contest.highlights.length > 0) {
    lines.push('关键亮点：');
    for (const h of contest.highlights) {
      lines.push(`- ${h}`);
    }
  }

  lines.push(`参赛门槛：${contest.eligibility}（${contest.teamSize}）`);
  lines.push(
    `交付物清单：${intel.deliverablesList.map((d) => `[${d.effortTag}] ${d.label}`).join('；')}`
  );
  lines.push(`备赛建议：${intel.fit.recommendation}`);
  lines.push(`数据来源：${ORIGIN_LABEL[contest.origin]}（更新于 ${contest.updatedAt}）`);
  lines.push(`官网直达：${contest.url}`);

  return lines.join('\n');
}

export function findSimilarContests(
  target: EnrichedContest,
  allItems: EnrichedContest[],
  limit = 3
): EnrichedContest[] {
  const targetTags = new Set(target.contest.tags.map((t) => t.toLowerCase()));

  const scored = allItems
    .filter((candidate) => candidate.contest.id !== target.contest.id)
    .map((candidate) => {
      let score = 0;
      if (
        target.brandKey !== 'generic' &&
        candidate.brandKey === target.brandKey
      ) {
        score += 42;
      }
      if (candidate.contest.category === target.contest.category) {
        score += 26;
      }
      for (const tag of candidate.contest.tags) {
        if (targetTags.has(tag.toLowerCase())) {
          score += 12;
        }
      }
      if (candidate.contest.region === target.contest.region) {
        score += 5;
      }
      if (candidate.effectiveStatus === 'open') {
        score += 8;
      }
      score += candidate.heatScore * 0.1;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((x) => x.candidate);
}
