import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as cheerio from 'cheerio';
import {
  computeContestStatus,
  dedupeKey,
  inferBrandKey,
  isStudentOnlyContest,
  validateContest,
  type Contest,
  type ContestCategory,
  type ContestMode,
  type ContestRegion,
} from '../src/shared/schema';
import type { FetchLike } from './collectors/types';
import {
  cleanTags,
  fetchWithTimeout,
  inferCategory,
  normalizeImageUrl,
  parseIsoDatePrefix,
  parseUsdFromPrizeText,
  slugifyId,
  stripHtml,
  toIsoDate,
  truncateCleanly,
} from './collectors/utils';
import { runSync, SEED_PATH } from './sync';

const VALID_CATEGORIES = new Set<ContestCategory>([
  'hackathon',
  'harmony-eco',
  'ai-llm',
  'cloud-opensource',
  'hardware-iot',
  'security-web3',
]);

export interface ParsedCliArgs {
  url: string;
  dryRun: boolean;
  force: boolean;
  category?: ContestCategory;
}

export function parseCliArgs(argv: string[]): ParsedCliArgs {
  let url = '';
  let dryRun = false;
  let force = false;
  let category: ContestCategory | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--force') {
      force = true;
    } else if (arg.startsWith('--category=')) {
      const val = arg.slice('--category='.length).trim() as ContestCategory;
      if (!VALID_CATEGORIES.has(val)) {
        throw new Error(
          `Invalid --category="${val}". Valid values: ${Array.from(VALID_CATEGORIES).join(', ')}`,
        );
      }
      category = val;
    } else if (arg === '--category' && argv[i + 1]) {
      const val = argv[i + 1].trim() as ContestCategory;
      i += 1;
      if (!VALID_CATEGORIES.has(val)) {
        throw new Error(
          `Invalid --category="${val}". Valid values: ${Array.from(VALID_CATEGORIES).join(', ')}`,
        );
      }
      category = val;
    } else if (/^https?:\/\//i.test(arg) && !url) {
      url = arg;
    }
  }

  if (!url) {
    throw new Error(
      'Usage: npm run add-url -- <https://contest-url> [--dry-run] [--category=ai-llm] [--force]',
    );
  }

  return { url, dryRun, force, category };
}

function inferPlatformFromUrl(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
    if (host.includes('devpost.com')) return 'Devpost';
    if (host.includes('modelscope.cn')) return '魔搭社区';
    if (host.includes('tianchi.aliyun.com')) return '天池';
    if (host.includes('developer.huawei.com') || host.includes('huaweicloud.com')) {
      return '华为开发者官网';
    }
    if (host.includes('datafountain.cn')) return 'DataFountain';
    if (host.includes('juejin.cn')) return '掘金';
    if (host.includes('segmentfault.com')) return '思否';
    if (host.includes('kaggle.com')) return 'Kaggle';
    if (host.includes('lablab.ai')) return 'Lablab.ai';
    if (host.includes('ethglobal.com')) return 'ETHGlobal';
    if (host.includes('github.com')) return 'GitHub';
    if (host.includes('baidu.com') || host.includes('aistudio.baidu.com')) {
      return '百度 AI Studio';
    }
    if (host.includes('cloud.tencent.com') || host.includes('qq.com')) {
      return '腾讯云开发者';
    }
    if (host.includes('volcengine.com') || host.includes('coze.cn')) {
      return '火山引擎 / 扣子';
    }
    return host;
  } catch {
    return '官方网站';
  }
}

interface JsonLdEventInfo {
  name?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  organizer?: string;
  locationName?: string;
  isVirtual?: boolean;
}

function parseJsonLdEvents($: cheerio.CheerioAPI): JsonLdEventInfo {
  const result: JsonLdEventInfo = {};
  const scripts = $('script[type="application/ld+json"]');

  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    const obj = node as Record<string, unknown>;
    if (Array.isArray(obj['@graph'])) {
      visit(obj['@graph']);
    }

    const typeVal = String(obj['@type'] || '').toLowerCase();
    if (
      typeVal.includes('event') ||
      typeVal.includes('competition') ||
      typeVal.includes('hackathon') ||
      typeof obj.endDate === 'string'
    ) {
      if (!result.name && typeof obj.name === 'string') {
        result.name = stripHtml(obj.name);
      }
      if (!result.description && typeof obj.description === 'string') {
        result.description = stripHtml(obj.description);
      }
      if (!result.startDate && typeof obj.startDate === 'string') {
        result.startDate = parseIsoDatePrefix(obj.startDate);
      }
      if (!result.endDate && typeof obj.endDate === 'string') {
        result.endDate = parseIsoDatePrefix(obj.endDate);
      }
      if (!result.organizer && obj.organizer) {
        if (typeof obj.organizer === 'string') {
          result.organizer = stripHtml(obj.organizer);
        } else if (
          typeof obj.organizer === 'object' &&
          typeof (obj.organizer as { name?: unknown }).name === 'string'
        ) {
          result.organizer = stripHtml((obj.organizer as { name: string }).name);
        }
      }
      if (obj.location) {
        if (typeof obj.location === 'string') {
          result.locationName = stripHtml(obj.location);
        } else if (typeof obj.location === 'object') {
          const loc = obj.location as Record<string, unknown>;
          if (String(loc['@type'] || '').toLowerCase().includes('virtual')) {
            result.isVirtual = true;
          }
          if (typeof loc.name === 'string') {
            result.locationName = stripHtml(loc.name);
          }
        }
      }
    }
  };

  scripts.each((_, el) => {
    const raw = $(el).text().trim();
    if (!raw) return;
    try {
      visit(JSON.parse(raw));
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  });

  return result;
}

const EN_MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

function extractDatesFromText(text: string): {
  startDate?: string;
  submissionDeadline?: string;
} {
  const candidates: Array<{ iso: string; idx: number; isDeadlineHint: boolean }> = [];

  const addCandidate = (year: number, month: number, day: number, idx: number) => {
    if (year < 2024 || year > 2030 || month < 1 || month > 12 || day < 1 || day > 31) {
      return;
    }
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const windowText = text.slice(Math.max(0, idx - 40), idx + 40).toLowerCase();
    const isDeadlineHint =
      /(截止|截稿|提交|结束|deadline|due|submit|ends?|close[sd]?)/i.test(windowText);
    candidates.push({ iso, idx, isDeadlineHint });
  };

  // YYYY-MM-DD or YYYY/MM/DD or YYYY.MM.DD
  for (const m of text.matchAll(/\b(202[4-9]|2030)[-/.](\d{1,2})[-/.](\d{1,2})\b/g)) {
    addCandidate(Number(m[1]), Number(m[2]), Number(m[3]), m.index ?? 0);
  }

  // YYYY年M月D日
  for (const m of text.matchAll(/(202[4-9]|2030)\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g)) {
    addCandidate(Number(m[1]), Number(m[2]), Number(m[3]), m.index ?? 0);
  }

  // English "Jan 15, 2027" / "February 1, 2027"
  for (const m of text.matchAll(
    /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2}),?\s+(202[4-9]|2030)\b/gi,
  )) {
    const mon = EN_MONTHS[m[1].toLowerCase()];
    if (mon) {
      addCandidate(Number(m[3]), mon, Number(m[2]), m.index ?? 0);
    }
  }

  if (candidates.length === 0) return {};

  const deadlineHinted = candidates.filter((c) => c.isDeadlineHint);
  const uniqueSorted = Array.from(new Set(candidates.map((c) => c.iso))).sort();

  const submissionDeadline =
    deadlineHinted.length > 0
      ? deadlineHinted.sort((a, b) => b.iso.localeCompare(a.iso))[0].iso
      : uniqueSorted[uniqueSorted.length - 1];

  const startDate =
    uniqueSorted.length >= 2 && uniqueSorted[0] < submissionDeadline
      ? uniqueSorted[0]
      : undefined;

  return { startDate, submissionDeadline };
}

function extractPrizeFromText(text: string): {
  prizeHeadline: string;
  prizeValueUsd: number;
} {
  const patterns = [
    /((?:¥|￥|RMB\s*)\s*[\d,]+(?:\.\d+)?\s*(?:万(?:元)?|元)?)/i,
    /((?:US\$|\$)\s*[\d,]+(?:\.\d+)?\s*[kKmM]?(?:\s*USD)?)/i,
    /(\d+(?:\.\d+)?\s*万(?:元)?(?:\s*奖金池?)?)/i,
    /([\d,]+\s*(?:USD|美元|元人民币))/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const candidate = stripHtml(match[1] || match[0]).trim();
      const usd = parseUsdFromPrizeText(candidate);
      if (usd > 0) {
        return {
          prizeHeadline: candidate.slice(0, 36),
          prizeValueUsd: usd,
        };
      }
    }
  }

  return {
    prizeHeadline: '详见官方赛事奖项说明',
    prizeValueUsd: 0,
  };
}

function extractTechTags(text: string): string[] {
  const dictionary: Array<[RegExp, string]> = [
    [/harmonyos|鸿蒙|arkts/i, 'HarmonyOS'],
    [/openharmony/i, 'OpenHarmony'],
    [/\bllm\b|大模型/i, 'LLM'],
    [/agent|智能体/i, 'AI Agent'],
    [/\brag\b/i, 'RAG'],
    [/\bmcp\b/i, 'MCP'],
    [/multimodal|多模态/i, '多模态'],
    [/voice\s*ai|语音/i, '语音AI'],
    [/cloud|云原生|kubernetes|k8s/i, '云原生'],
    [/open\s*source|开源/i, '开源'],
    [/robot|机器人|具身/i, '机器人'],
    [/iot|嵌入式|esp32|硬件/i, 'IoT硬件'],
    [/web3|solidity|blockchain|solana|ethereum/i, 'Web3'],
    [/security|ctf|安全|漏洞/i, '安全攻防'],
    [/hackathon|黑客松/i, 'Hackathon'],
    [/typescript|react|next\.js/i, 'Web全栈'],
    [/python|pytorch/i, 'Python'],
  ];

  const matched: string[] = [];
  for (const [re, label] of dictionary) {
    if (re.test(text)) {
      matched.push(label);
    }
  }
  return cleanTags(matched, 5);
}

function inferRegion(url: string, text: string): ContestRegion {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (
      host.endsWith('.cn') ||
      /(aliyun|huawei|tencent|baidu|juejin|segmentfault|datafountain|modelscope|volcengine|coze|iflytek)/.test(
        host,
      )
    ) {
      return 'domestic';
    }
  } catch {
    // ignore
  }
  const cjkCount = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  return cjkCount > 30 ? 'domestic' : 'global';
}

function inferModeAndLocation(
  text: string,
  jsonLd: JsonLdEventInfo,
): { mode: ContestMode; location: string } {
  const lower = text.toLowerCase();
  if (jsonLd.isVirtual) {
    return { mode: 'online', location: '线上' };
  }
  const hasOnline = /(线上|online|remote|virtual|全球远程|云端)/i.test(lower);
  const hasOffline = /(线下|现场|in-person|onsite|on-site|北京|上海|深圳|杭州|成都|广州|san francisco|new york|london)/i.test(
    lower,
  );

  if (hasOnline && hasOffline) {
    return {
      mode: 'hybrid',
      location: jsonLd.locationName
        ? `${jsonLd.locationName} / 线上同步`
        : '线下 + 线上同步',
    };
  }
  if (hasOffline && !hasOnline) {
    return { mode: 'offline', location: jsonLd.locationName || '线下场地（详见官网）' };
  }
  return { mode: 'online', location: '线上' };
}

export function extractCleanPageText(html: string): string {
  const $ = cheerio.load(html);
  $('script, style, noscript, svg, nav, footer, iframe').remove();
  return $('body').text().replace(/\s+/g, ' ').trim();
}

export function extractContestFromHtml(
  url: string,
  html: string,
  options: { category?: ContestCategory; now?: Date } = {},
): Contest {
  const now = options.now ?? new Date();
  const $ = cheerio.load(html);
  const jsonLd = parseJsonLdEvents($);

  const meta = (selector: string): string =>
    stripHtml($(selector).attr('content') || '');

  const ogTitle = meta('meta[property="og:title"]') || meta('meta[name="twitter:title"]');
  const coverImage = normalizeImageUrl(
    meta('meta[property="og:image:secure_url"]') ||
      meta('meta[property="og:image"]') ||
      meta('meta[name="twitter:image"]') ||
      meta('meta[name="twitter:image:src"]'),
    url,
  );
  const organizerLogo = normalizeImageUrl(
    $('link[rel="apple-touch-icon"]').attr('href') ||
      $('link[rel="icon"][sizes="192x192"]').attr('href'),
    url,
  );
  const h1Title = stripHtml($('h1').first().text() || '');
  const docTitle = stripHtml($('title').first().text() || '');

  const rawTitle = jsonLd.name || h1Title || ogTitle || docTitle || '未命名技术挑战赛';
  // Trim trailing site suffixes like " - Devpost" or " 竞赛 - DataFountain"
  const title =
    rawTitle
      .replace(/\s*(?:竞赛)?\s*[|\-–—]\s*(Devpost|魔搭社区|天池|掘金|SegmentFault|DataFountain).*$/i, '')
      .trim() || rawTitle;

  const platform = inferPlatformFromUrl(url);
  const ogSiteName = meta('meta[property="og:site_name"]');
  const metaAuthor = meta('meta[name="author"]');

  const cleanText = extractCleanPageText(html);

  const orgRegexMatch = cleanText.match(
    /(?:主办方|主办单位|发起方|Hosted by|Organized by|Presented by)\s*[:：]?\s*([^\n。；;|,]{2,36})/i,
  );
  const organizer =
    jsonLd.organizer ||
    (orgRegexMatch ? stripHtml(orgRegexMatch[1]) : '') ||
    metaAuthor ||
    ogSiteName ||
    platform;

  const metaDesc =
    jsonLd.description ||
    meta('meta[property="og:description"]') ||
    meta('meta[name="description"]') ||
    meta('meta[name="twitter:description"]');

  const paragraphs: string[] = [];
  $('main p, article p, section p, p').each((_, el) => {
    const text = stripHtml($(el).text());
    if (
      text.length >= 20 &&
      !/^(cookie|privacy|copyright|登录|注册|©)/i.test(text) &&
      !paragraphs.includes(text)
    ) {
      paragraphs.push(text);
    }
  });

  const summarySource =
    metaDesc && metaDesc.length >= 20
      ? metaDesc
      : paragraphs[0] ||
        `来自 ${platform} 的开发者挑战赛（由 ${organizer} 发起），围绕 ${title} 征集可落地技术原型与创新方案。`;
  const summary = truncateCleanly(summarySource, 116);

  const extractedDates = extractDatesFromText(cleanText);
  const startDate = jsonLd.startDate ?? extractedDates.startDate;
  const submissionDeadline =
    jsonLd.endDate ??
    extractedDates.submissionDeadline ??
    toIsoDate(new Date(now.getTime() + 30 * 86_400_000));

  const { prizeHeadline, prizeValueUsd } = extractPrizeFromText(cleanText);
  const { mode, location } = inferModeAndLocation(cleanText, jsonLd);
  const region = inferRegion(url, `${title} ${summary} ${cleanText.slice(0, 1200)}`);

  const eligibilityMatch = cleanText.match(
    /(?:参赛对象|报名条件|参赛资格|Eligibility|Who can participate)\s*[:：]?\s*([^\n。；;]{4,60})/i,
  );
  const eligibility = eligibilityMatch
    ? stripHtml(eligibilityMatch[1])
    : region === 'domestic'
      ? '面向全社会开发者开放（具体要求以官方页面为准）'
      : 'Open to developers worldwide (verify official eligibility rules)';

  const teamMatch = cleanText.match(
    /(?:团队人数|组队规模|每队|Team\s+size)\s*[:：]?\s*([^\n。；;,]{2,24})/i,
  );
  const teamSize = teamMatch ? stripHtml(teamMatch[1]) : '1-5人（详见官网）';

  const delivMatch = cleanText.match(
    /(?:提交内容|作品要求|提交物|Deliverables|What to submit)\s*[:：]?\s*([^\n。；;]{4,65})/i,
  );
  const deliverables = delivMatch
    ? stripHtml(delivMatch[1])
    : '可运行项目 Demo + 源码仓库 + 项目演示视频/说明文档';

  const headingHighlights: string[] = [];
  $('h2, h3, li').each((_, el) => {
    const t = stripHtml($(el).text());
    if (
      t.length >= 12 &&
      t.length <= 54 &&
      /(赛题|赛道|评审|奖项|支持|算力|开源|奖金|track|theme|prize|judge|api|sdk|demo|agent|ai)/i.test(
        t,
      ) &&
      !headingHighlights.includes(t)
    ) {
      headingHighlights.push(t);
    }
  });

  const highlights: string[] = [
    ...headingHighlights.slice(0, 2),
    `由 ${organizer} 在 ${platform} 发布，截止时间 ${submissionDeadline}`,
  ];
  while (highlights.length < 2) {
    highlights.push(
      paragraphs[highlights.length]?.slice(0, 52) ||
        `支持 ${location} 参与，提交形式为 ${deliverables.slice(0, 28)}`,
    );
  }

  const tags = extractTechTags(`${title} ${summary} ${cleanText.slice(0, 2000)}`);
  if (tags.length === 0) {
    tags.push(platform, '开发者挑战赛');
  }

  const category =
    options.category ?? inferCategory(`${title} ${summary} ${tags.join(' ')}`, tags);

  const perks: string[] = [];
  if (prizeValueUsd > 0) perks.push('现金奖金');
  if (/(算力|credit|token|gpu|云资源|api额度)/i.test(cleanText)) {
    perks.push('算力/API额度');
  }
  if (/(证书|认证|招聘|实习|孵化|投资|exposure|mentor)/i.test(cleanText)) {
    perks.push('生态曝光/孵化支持');
  }
  if (perks.length === 0) perks.push('官方社区展示');

  const status = computeContestStatus(
    { startDate, submissionDeadline },
    now,
  );

  const brandKey = inferBrandKey({ organizer, platform, title, url });

  return {
    id: slugifyId('import', `${platform}-${title}`),
    title,
    organizer,
    platform,
    url,
    ...(coverImage ? { coverImage } : {}),
    ...(organizerLogo ? { organizerLogo } : {}),
    brandKey,
    category,
    region,
    mode,
    location,
    status,
    summary,
    highlights: highlights.slice(0, 3),
    prizeHeadline,
    prizeValueUsd,
    perks,
    eligibility,
    teamSize,
    deliverables,
    submissionDeadline,
    ...(startDate ? { startDate } : {}),
    tags: cleanTags(tags, 5),
    origin: 'url-import',
    updatedAt: toIsoDate(now),
  };
}

export async function enhanceContestWithLlm(
  draft: Contest,
  plainText: string,
  options: {
    apiKey?: string;
    baseUrl?: string;
    model?: string;
    fetchImpl?: FetchLike;
    timeoutMs?: number;
  } = {},
): Promise<{ contest: Contest; usedLlm: boolean; note?: string }> {
  const apiKey = options.apiKey ?? process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { contest: draft, usedLlm: false };
  }

  const baseUrl = (
    options.baseUrl ??
    process.env.OPENAI_BASE_URL ??
    'https://api.openai.com/v1'
  ).replace(/\/+$/, '');
  const model = options.model ?? process.env.OPENAI_MODEL ?? 'gpt-4o-mini';
  const fetchFn: FetchLike = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 20000);

  try {
    const prompt = [
      '你是技术竞赛情报抽取专家。请根据网页正文和启发式草稿，输出严格符合 Contest JSON Schema 的对象（仅输出 JSON，不要包含 Markdown 代码块）。',
      '请用简洁、高信息密度的简体中文填写 summary(45-90字)、highlights(2-3条，每条15-35字)、prizeHeadline、eligibility、teamSize、deliverables、perks、tags。',
      '必须保留原始 url 和 origin="url-import"，submissionDeadline 必须为 YYYY-MM-DD 格式。',
      `启发式草稿:\n${JSON.stringify(draft, null, 2)}`,
      `网页正文摘录:\n${plainText.slice(0, 5500)}`,
    ].join('\n\n');

    const res = await fetchFn(`${baseUrl}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'Return strictly valid JSON matching the requested Contest schema.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!res.ok) {
      return {
        contest: draft,
        usedLlm: false,
        note: `LLM API HTTP ${res.status}，已回退至本地启发式解析结果`,
      };
    }

    const body = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = body.choices?.[0]?.message?.content?.trim();
    if (!rawContent) {
      return {
        contest: draft,
        usedLlm: false,
        note: 'LLM 返回空内容，已回退至本地启发式解析结果',
      };
    }

    const cleanedJson = rawContent
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '');
    const parsed = JSON.parse(cleanedJson) as Partial<Contest>;

    const merged: Contest = {
      ...draft,
      ...parsed,
      id: draft.id,
      url: draft.url,
      origin: 'url-import',
      updatedAt: draft.updatedAt,
    };

    const validated = validateContest(merged);
    if (!validated.valid || !validated.contest) {
      return {
        contest: draft,
        usedLlm: false,
        note: `LLM 输出未通过校验 (${validated.errors.join('; ')})，已回退至本地启发式解析`,
      };
    }

    return { contest: validated.contest, usedLlm: true, note: `已使用 ${model} 增强结构化字段` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      contest: draft,
      usedLlm: false,
      note: `LLM 增强失败 (${msg})，已回退至本地启发式解析`,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function addContestFromUrl(
  args: ParsedCliArgs,
  options: {
    fetchImpl?: FetchLike;
    seedPath?: string;
    now?: Date;
  } = {},
): Promise<{ contest: Contest; usedLlm: boolean; note?: string }> {
  const now = options.now ?? new Date();
  const res = await fetchWithTimeout(args.url, {
    timeoutMs: 12000,
    fetchImpl: options.fetchImpl,
  });
  if (!res.ok) {
    const hint =
      res.status === 403 || res.status === 429
        ? '（目标站点启用了访问防护/限流，请改用可直接访问的官方详情页 URL）'
        : '';
    throw new Error(`Failed to fetch ${args.url}: HTTP ${res.status}${hint}`);
  }
  const html = await res.text();
  const plainText = extractCleanPageText(html);

  const heuristicContest = extractContestFromHtml(args.url, html, {
    category: args.category,
    now,
  });

  const { contest, usedLlm, note } = await enhanceContestWithLlm(
    heuristicContest,
    plainText,
    { fetchImpl: options.fetchImpl },
  );

  const studentCheck = isStudentOnlyContest({
    title: contest.title,
    organizer: contest.organizer,
    eligibility: contest.eligibility,
    summary: contest.summary,
    tags: contest.tags,
  });

  if (studentCheck.excluded && !args.force) {
    throw new Error(
      `拒绝导入纯高校/学生专属赛事（命中规则：${studentCheck.reason ?? 'student-only'}）。如确认为开放企业赛请添加 --force。`,
    );
  }

  const validated = validateContest(contest);
  if (!validated.valid || !validated.contest) {
    throw new Error(
      `解析结果未通过 Contest Schema 校验：${validated.errors.join('; ')}`,
    );
  }

  if (!args.dryRun) {
    const seedPath = options.seedPath ?? SEED_PATH;
    let existing: Contest[] = [];
    try {
      const raw = await readFile(seedPath, 'utf8');
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        existing = parsed as Contest[];
      }
    } catch {
      existing = [];
    }

    const incomingKey = dedupeKey(validated.contest);
    const idx = existing.findIndex(
      (item) => dedupeKey(item) === incomingKey || item.url === validated.contest!.url,
    );
    if (idx >= 0) {
      existing[idx] = validated.contest;
    } else {
      existing.push(validated.contest);
    }

    await mkdir(path.dirname(seedPath), { recursive: true });
    await writeFile(seedPath, `${JSON.stringify(existing, null, 2)}\n`, 'utf8');
    await runSync({ seedPath, now });
  }

  return { contest: validated.contest, usedLlm, note };
}

const isMain =
  typeof process.argv[1] === 'string' &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  (async () => {
    const args = parseCliArgs(process.argv.slice(2));
    const { contest, usedLlm, note } = await addContestFromUrl(args);
    if (note) {
      console.error(`[add-url] ${note}`);
    }
    if (args.dryRun) {
      console.error(
        `[add-url] Dry-run 成功（模式：${usedLlm ? 'LLM 增强' : '纯本地 HTML 启发式'}，未写入文件）`,
      );
      console.log(JSON.stringify(contest, null, 2));
    } else {
      console.log(
        `[add-url] 已导入「${contest.title}」(${contest.id}) 并重新生成 contests.json`,
      );
    }
  })().catch((err) => {
    console.error('[add-url] Error:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
}
