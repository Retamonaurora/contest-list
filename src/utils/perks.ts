import type { Contest, ContestStatus } from '../shared/schema';

export type PerkBucketId =
  | 'compute'
  | 'api-token'
  | 'hardware'
  | 'career'
  | 'incubation'
  | 'cert';

export interface PerkBucketMeta {
  id: PerkBucketId;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
}

export const PERK_BUCKETS: PerkBucketMeta[] = [
  {
    id: 'compute',
    label: '免费 GPU / 算力券',
    shortLabel: 'GPU/算力券',
    description: '云算力代金券、免费 GPU 实例、A100/H100 或昇腾计算节点支持',
    accent: '#38BDF8',
  },
  {
    id: 'api-token',
    label: '大模型 Token / API 额度',
    shortLabel: 'Token/API',
    description: '免费大模型调用 Token、API Credits 与多模态模型推理额度',
    accent: '#A78BFA',
  },
  {
    id: 'hardware',
    label: '硬件样机 / 真机 / 开发板',
    shortLabel: '硬件/真机',
    description: '真机云测、开发板、具身机器人套件、XR 样机与定制硬件周边',
    accent: '#F59E0B',
  },
  {
    id: 'career',
    label: '大厂内推 / 面试直通',
    shortLabel: '内推/指导',
    description: '企业内推、校招/社招面试绿色通道、技术岗位与官方专家导师指导',
    accent: '#34D399',
  },
  {
    id: 'incubation',
    label: '商业孵化 / 流量曝光',
    shortLabel: '孵化/曝光',
    description: '项目加速营、投资基金对接、应用市场上架推广与生态商业化扶持',
    accent: '#FB7185',
  },
  {
    id: 'cert',
    label: '官方认证 / 荣誉证书',
    shortLabel: '认证/证书',
    description: '大厂官方开发者认证、权威荣誉证书、社区勋章与称号激励',
    accent: '#60A5FA',
  },
];

const PERK_BUCKET_PATTERNS: Record<PerkBucketId, RegExp> = {
  compute:
    /\bgpu\b|算力|云代金券|云资源|cloud\s*credits?|计算资源|节点|\ba100\b|\bh100\b|昇腾|免费实例|云测|云券|代金券/i,
  'api-token':
    /\btokens?\b|\bapi\b|额度|模型调用|免费调用|\bcredits?\b/i,
  hardware:
    /真机|开发板|样机|机器人|套件|硬件|\brdk\b|\besp32\b|\bjetson\b|\bpico\b|设备|周边/i,
  career:
    /内推|面试|校招|社招|招聘|绿色通道|岗位|导师|专家指导|架构师辅导|技术辅导/i,
  incubation:
    /孵化|投资|商业化|曝光|扶持|生态合作|上架|推广|加速营|基金|流量/i,
  cert: /认证|证书|勋章|称号|荣誉|徽章/i,
};

const STATUS_SORT_ORDER: Record<ContestStatus, number> = {
  open: 0,
  upcoming: 1,
  judging: 2,
  ended: 3,
};

export function getContestPerkBuckets(contest: Contest): PerkBucketId[] {
  const haystack = [
    ...(contest.perks ?? []),
    contest.prizeHeadline ?? '',
    contest.summary ?? '',
    ...(contest.highlights ?? []),
    ...(contest.tags ?? []),
  ]
    .filter(Boolean)
    .join(' ');

  if (!haystack.trim()) {
    return [];
  }

  const matched: PerkBucketId[] = [];
  for (const bucket of PERK_BUCKETS) {
    if (PERK_BUCKET_PATTERNS[bucket.id].test(haystack)) {
      matched.push(bucket.id);
    }
  }
  return matched;
}

export function buildPerksSummary(
  contests: Contest[],
): Array<{ meta: PerkBucketMeta; contests: Contest[]; openCount: number }> {
  const bucketMap = new Map<PerkBucketId, Contest[]>();
  for (const meta of PERK_BUCKETS) {
    bucketMap.set(meta.id, []);
  }

  for (const contest of contests) {
    const buckets = getContestPerkBuckets(contest);
    for (const id of buckets) {
      bucketMap.get(id)?.push(contest);
    }
  }

  return PERK_BUCKETS.map((meta) => {
    const list = (bucketMap.get(meta.id) ?? []).slice().sort((a, b) => {
      const statusDelta =
        STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status];
      if (statusDelta !== 0) {
        return statusDelta;
      }
      const heatDelta = (b.heatScore ?? 0) - (a.heatScore ?? 0);
      if (heatDelta !== 0) {
        return heatDelta;
      }
      return b.prizeValueUsd - a.prizeValueUsd;
    });
    const openCount = list.filter((c) => c.status === 'open').length;
    return { meta, contests: list, openCount };
  });
}
