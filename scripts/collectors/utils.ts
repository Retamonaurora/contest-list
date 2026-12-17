import type { ContestCategory } from '../../src/shared/schema';
import type { FetchLike } from './types';

export const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export async function fetchWithTimeout(
  url: string,
  options: {
    headers?: Record<string, string>;
    timeoutMs?: number;
    fetchImpl?: FetchLike;
  } = {},
): Promise<Response> {
  const fetchFn: FetchLike = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 10000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetchFn(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': DEFAULT_USER_AGENT,
        Accept: 'application/json, text/html;q=0.9, */*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        ...options.headers,
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export function stripHtml(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function toIsoDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromUnixSecondsToIso(seconds?: number | null): string | undefined {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) {
    return undefined;
  }
  const ms = seconds > 1e12 ? seconds : seconds * 1000;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) {
    return undefined;
  }
  return toIsoDate(d);
}

export function parseIsoDatePrefix(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const match = raw.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (!match) return undefined;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > 31) return undefined;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function slugifyId(prefix: string, input: string): string {
  const ascii = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  if (ascii.length >= 3) {
    return `${prefix}-${ascii}`;
  }

  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return `${prefix}-${hash.toString(36)}`;
}

export function parseUsdFromPrizeText(text: string): number {
  const cleaned = stripHtml(text);
  if (!cleaned) return 0;

  // Match Chinese wan/w RMB amounts, e.g., ¥500万, 30万元, 200w, 1-2万
  const wanMatch = cleaned.match(
    /(?:¥|￥|RMB|人民币)?\s*(\d+(?:\.\d+)?)\s*(?:万|[wW](?![a-zA-Z]))/i,
  );
  if (wanMatch) {
    const val = Number(wanMatch[1]);
    if (Number.isFinite(val)) {
      return Math.round(val * 10000 * 0.14);
    }
  }

  // Match USD amounts, e.g., $120,000 or 50,000 USD
  const usdMatch =
    cleaned.match(/(?:US\$|\$)\s*([\d,]+(?:\.\d+)?)\s*([kKmM])?/) ??
    cleaned.match(/([\d,]+(?:\.\d+)?)\s*([kKmM])?\s*(?:USD|美元)/i);
  if (usdMatch) {
    const base = Number(usdMatch[1].replace(/,/g, ''));
    const unit = (usdMatch[2] || '').toLowerCase();
    if (Number.isFinite(base)) {
      const mult = unit === 'm' ? 1_000_000 : unit === 'k' ? 1_000 : 1;
      return Math.round(base * mult);
    }
  }

  // Match EUR/GBP/CAD
  const eurMatch = cleaned.match(/(?:€|EUR)\s*([\d,]+(?:\.\d+)?)/i);
  if (eurMatch) {
    const base = Number(eurMatch[1].replace(/,/g, ''));
    if (Number.isFinite(base)) return Math.round(base * 1.08);
  }

  const cadMatch = cleaned.match(/\$?CAD\s*([\d,]+(?:\.\d+)?)/i);
  if (cadMatch) {
    const base = Number(cadMatch[1].replace(/,/g, ''));
    if (Number.isFinite(base)) return Math.round(base * 0.72);
  }

  // Match explicit RMB amounts, e.g., ¥145,000 or 145000元
  const rmbMatch =
    cleaned.match(/(?:¥|￥|RMB)\s*([\d,]+(?:\.\d+)?)/i) ??
    cleaned.match(/([\d,]+(?:\.\d+)?)\s*(?:元|RMB)/i);
  if (rmbMatch) {
    const base = Number(rmbMatch[1].replace(/,/g, ''));
    if (Number.isFinite(base)) return Math.round(base * 0.14);
  }

  return 0;
}

export function inferCategory(text: string, tags: string[] = []): ContestCategory {
  const haystack = `${text} ${tags.join(' ')}`.toLowerCase();

  if (/(harmonyos|openharmony|鸿蒙|arkts|仓颉|元服务|华为开发者)/.test(haystack)) {
    return 'harmony-eco';
  }
  if (
    /(web3|blockchain|solidity|ethereum|solana|defi|\bctf\b|安全|漏洞|攻防|密码|zero.?trust|security|cyber|crypto)/.test(
      haystack,
    )
  ) {
    return 'security-web3';
  }
  if (
    /(robot|具身|机器人|硬件|\biot\b|嵌入式|esp32|fpga|传感器|\bchip\b|\bxr\b|\bvr\b|\bar\b|ar\/vr|\bpico\b|空间计算|hardware|drone|山猫|红外)/.test(
      haystack,
    )
  ) {
    return 'hardware-iot';
  }
  if (
    /(\bllm\b|大模型|\bagent\b|智能体|\brag\b|\bmcp\b|aigc|multimodal|多模态|\bai\b|machine learning|deep learning|voice ai|qwen|sglang|模型|算法|视觉|\bnlp\b|语音)/.test(
      haystack,
    )
  ) {
    return 'ai-llm';
  }
  if (
    /(cloud|kubernetes|\bk8s\b|docker|devops|open.?source|开源|serverless|数据库|云原生|atlassian|forge|jetbrains|middleware)/.test(
      haystack,
    )
  ) {
    return 'cloud-opensource';
  }
  return 'hackathon';
}

export function truncateCleanly(raw: string, maxLen: number): string {
  const text = raw.replace(/\s+/g, ' ').trim();
  if (text.length <= maxLen) return text;
  if (maxLen <= 3) return `${text.slice(0, maxLen)}`;

  const slice = text.slice(0, maxLen);
  const minSentenceIdx = Math.floor(maxLen * 0.52);

  // 1. Prefer ending at a complete sentence boundary (no ellipsis needed)
  let bestSentenceEnd = -1;
  for (let i = slice.length - 1; i >= minSentenceIdx; i -= 1) {
    const ch = slice[i];
    if (ch === '。' || ch === '！' || ch === '？') {
      bestSentenceEnd = i + 1;
      break;
    }
    if ((ch === '.' || ch === '!' || ch === '?') && (i + 1 >= slice.length || /\s/.test(text[i + 1]))) {
      bestSentenceEnd = i + 1;
      break;
    }
  }
  if (bestSentenceEnd > 0) {
    return slice.slice(0, bestSentenceEnd).trim();
  }

  // 2. Otherwise prefer a clean clause/word boundary and append ellipsis
  const budget = maxLen - 1;
  const candidate = text.slice(0, budget);
  const minClauseIdx = Math.floor(budget * 0.6);

  let cutIdx = -1;
  for (let i = candidate.length - 1; i >= minClauseIdx; i -= 1) {
    const ch = candidate[i];
    if (/[，,；;、：\s]/.test(ch)) {
      cutIdx = i;
      break;
    }
  }

  let head = cutIdx >= minClauseIdx ? candidate.slice(0, cutIdx) : candidate;

  // Avoid cutting mid-ASCII word/number if next character in original text continues it
  if (
    cutIdx < minClauseIdx &&
    /[A-Za-z0-9]$/.test(head) &&
    /^[A-Za-z0-9]/.test(text.slice(head.length))
  ) {
    const trimmedAscii = head.replace(/[A-Za-z0-9]+$/, '');
    if (trimmedAscii.length >= Math.floor(budget * 0.5)) {
      head = trimmedAscii;
    }
  }

  head = head.replace(/[，,；;、：:（(\[\s\-—]+$/, '').trim();
  return `${head}…`;
}

export function normalizeImageUrl(
  raw?: string | null,
  baseUrl?: string,
): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  // Skip inline data URIs or obvious blank/placeholder assets
  if (/^data:/i.test(trimmed)) return undefined;
  if (/(placeholder|default[-_]?avatar|spacer\.gif|blank\.(?:png|jpg|gif))/i.test(trimmed)) {
    return undefined;
  }

  let candidate = trimmed;
  if (candidate.startsWith('//')) {
    candidate = `https:${candidate}`;
  }

  try {
    const parsed = baseUrl ? new URL(candidate, baseUrl) : new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function cleanTags(rawTags: string[], maxCount = 5): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of rawTags) {
    const tag = raw.trim();
    if (!tag || tag.length > 24) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
    if (result.length >= maxCount) break;
  }
  return result;
}
