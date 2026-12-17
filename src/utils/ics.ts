import type { Contest } from '../shared/schema';

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const MAX_LINE_OCTETS = 75;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function parseDateOnlyParts(
  dateStr: string,
): { year: number; month: number; day: number } | null {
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
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function formatIcsDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}${pad2(month)}${pad2(day)}`;
}

function formatNextDayIcsDate(year: number, month: number, day: number): string {
  const next = new Date(Date.UTC(year, month - 1, day + 1));
  return formatIcsDate(
    next.getUTCFullYear(),
    next.getUTCMonth() + 1,
    next.getUTCDate(),
  );
}

function formatUtcTimestamp(date: Date): string {
  return (
    `${String(date.getUTCFullYear()).padStart(4, '0')}` +
    `${pad2(date.getUTCMonth() + 1)}` +
    `${pad2(date.getUTCDate())}T` +
    `${pad2(date.getUTCHours())}` +
    `${pad2(date.getUTCMinutes())}` +
    `${pad2(date.getUTCSeconds())}Z`
  );
}

function resolveDtstamp(contest: Contest): string {
  const updatedParts = parseDateOnlyParts(contest.updatedAt);
  if (updatedParts) {
    return `${formatIcsDate(updatedParts.year, updatedParts.month, updatedParts.day)}T000000Z`;
  }
  const parsed = Date.parse(contest.updatedAt);
  if (!Number.isNaN(parsed)) {
    return formatUtcTimestamp(new Date(parsed));
  }
  return formatUtcTimestamp(new Date());
}

export function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function utf8CharOctets(ch: string): number {
  const code = ch.codePointAt(0) ?? 0;
  if (code <= 0x7f) return 1;
  if (code <= 0x7ff) return 2;
  if (code <= 0xffff) return 3;
  return 4;
}

export function foldIcsLine(
  line: string,
  maxOctets: number = MAX_LINE_OCTETS,
): string {
  let result = '';
  let currentOctets = 0;

  for (const ch of line) {
    const octets = utf8CharOctets(ch);
    if (currentOctets > 0 && currentOctets + octets > maxOctets) {
      result += '\r\n ';
      currentOctets = 1;
    }
    result += ch;
    currentOctets += octets;
  }

  return result;
}

function sanitizeUidPart(id: string): string {
  const cleaned = id.trim().replace(/[^A-Za-z0-9._-]+/g, '-');
  return cleaned || 'contest';
}

function buildContestDescription(contest: Contest): string {
  const lines: string[] = [
    `主办方: ${contest.organizer} (${contest.platform})`,
    `赛题概要: ${contest.summary}`,
    `奖金激励: ${contest.prizeHeadline}`,
  ];
  if (contest.perks.length > 0) {
    lines.push(`开发者福利: ${contest.perks.join(' / ')}`);
  }
  lines.push(`参赛门槛: ${contest.eligibility} (${contest.teamSize})`);
  lines.push(`核心交付物: ${contest.deliverables}`);
  if (contest.registrationDeadline) {
    lines.push(`报名截止: ${contest.registrationDeadline}`);
  }
  lines.push(`作品提交截止: ${contest.submissionDeadline}`);
  lines.push(`官网链接: ${contest.url}`);
  return lines.join('\n');
}

export function buildContestIcs(
  contests: Contest[],
  calendarName: string = '赛脉 HackRadar 赛事日历',
): string {
  const rawLines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HackRadar//Contest Intel//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
  ];

  for (const contest of contests) {
    const deadlineParts = parseDateOnlyParts(contest.submissionDeadline);
    if (!deadlineParts) {
      continue;
    }

    const dtStart = formatIcsDate(
      deadlineParts.year,
      deadlineParts.month,
      deadlineParts.day,
    );
    const dtEnd = formatNextDayIcsDate(
      deadlineParts.year,
      deadlineParts.month,
      deadlineParts.day,
    );
    const uid = `contest-${sanitizeUidPart(contest.id)}@hackradar.local`;
    const summary = `[截稿] ${contest.title} (${contest.prizeHeadline})`;
    const description = buildContestDescription(contest);
    const alarmDesc = `距离 ${contest.title} 截稿还有 3 天`;

    rawLines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${resolveDtstamp(contest)}`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      `URL:${contest.url}`,
    );

    if (contest.location && contest.location.trim()) {
      rawLines.push(`LOCATION:${escapeIcsText(contest.location.trim())}`);
    }

    rawLines.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:-P3D',
      `DESCRIPTION:${escapeIcsText(alarmDesc)}`,
      'END:VALARM',
      'END:VEVENT',
    );
  }

  rawLines.push('END:VCALENDAR');

  return `${rawLines.map((line) => foldIcsLine(line)).join('\r\n')}\r\n`;
}

export function downloadContestIcs(
  contests: Contest[],
  filename: string = 'hackradar-contests.ics',
  calendarName?: string,
): boolean {
  if (
    !Array.isArray(contests) ||
    contests.length === 0 ||
    typeof document === 'undefined' ||
    typeof Blob === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return false;
  }

  const icsContent = buildContestIcs(contests, calendarName);
  if (!icsContent.includes('BEGIN:VEVENT')) {
    return false;
  }

  const safeFilename = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = safeFilename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } finally {
    if (typeof URL.revokeObjectURL === 'function') {
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
  }
}
