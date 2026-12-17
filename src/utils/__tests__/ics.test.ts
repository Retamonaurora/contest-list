import { describe, expect, it } from 'vitest';
import type { Contest } from '../../shared/schema';
import {
  buildContestIcs,
  downloadContestIcs,
  escapeIcsText,
  foldIcsLine,
} from '../ics';

function makeContest(overrides: Partial<Contest> = {}): Contest {
  return {
    id: 'harmony-2026',
    title: '2026 华为鸿蒙应用创新赛',
    organizer: '华为开发者联盟',
    platform: '华为开发者官网',
    url: 'https://developer.huawei.com/consumer/cn/activity/harmonyos-2026',
    category: 'harmony-eco',
    region: 'domestic',
    mode: 'hybrid',
    location: '深圳 / 线上同步',
    status: 'open',
    summary: '征集 HarmonyOS Next 原生应用与元服务，聚焦端侧 AI 与跨端流转。',
    highlights: ['端侧 AI 与元服务赛道', '真机云测与流量扶持'],
    prizeHeadline: '¥500万总奖金池',
    prizeValueUsd: 700000,
    perks: ['云测算力券', '应用市场流量扶持', '官方开发者认证'],
    eligibility: '全员开发者可报（不限学历与职业）',
    teamSize: '1-5人',
    deliverables: '可运行应用 Demo + 源码 + 3分钟演示视频',
    registrationDeadline: '2026-12-25',
    submissionDeadline: '2026-12-31',
    startDate: '2026-11-01',
    tags: ['HarmonyOS', 'ArkTS'],
    origin: 'curated',
    updatedAt: '2026-12-16',
    ...overrides,
  };
}

function unfoldIcs(ics: string): string {
  return ics.replace(/\r\n /g, '');
}

describe('ics utility (RFC 5545)', () => {
  it('generates valid VCALENDAR wrapper, CRLF line endings, VEVENT, and -P3D VALARM', () => {
    const contest = makeContest();
    const ics = buildContestIcs([contest], '赛脉冲刺日历');

    expect(ics.endsWith('\r\n')).toBe(true);
    // No bare LF without preceding CR
    expect(/(?<!\r)\n/.test(ics)).toBe(false);

    const unfolded = unfoldIcs(ics);
    expect(unfolded).toContain('BEGIN:VCALENDAR\r\n');
    expect(unfolded).toContain('VERSION:2.0\r\n');
    expect(unfolded).toContain('PRODID:-//HackRadar//Contest Intel//ZH\r\n');
    expect(unfolded).toContain('METHOD:PUBLISH\r\n');
    expect(unfolded).toContain('X-WR-CALNAME:赛脉冲刺日历\r\n');
    expect(unfolded).toContain('BEGIN:VEVENT\r\n');
    expect(unfolded).toContain('UID:contest-harmony-2026@hackradar.local\r\n');
    expect(unfolded).toContain(
      'SUMMARY:[截稿] 2026 华为鸿蒙应用创新赛 (¥500万总奖金池)\r\n',
    );
    expect(unfolded).toContain(`URL:${contest.url}\r\n`);
    expect(unfolded).toContain('BEGIN:VALARM\r\n');
    expect(unfolded).toContain('ACTION:DISPLAY\r\n');
    expect(unfolded).toContain('TRIGGER:-P3D\r\n');
    expect(unfolded).toContain(
      'DESCRIPTION:距离 2026 华为鸿蒙应用创新赛 截稿还有 3 天\r\n',
    );
    expect(unfolded).toContain('END:VALARM\r\n');
    expect(unfolded).toContain('END:VEVENT\r\n');
    expect(unfolded).toContain('END:VCALENDAR\r\n');
  });

  it('rolls over all-day DTSTART/DTEND cleanly across year, month, and leap-year boundaries', () => {
    const cases = [
      { deadline: '2026-12-31', expectedStart: '20261231', expectedEnd: '20270101' },
      { deadline: '2027-01-31', expectedStart: '20270131', expectedEnd: '20270201' },
      { deadline: '2027-02-28', expectedStart: '20270228', expectedEnd: '20270301' },
      { deadline: '2028-02-28', expectedStart: '20280228', expectedEnd: '20280229' },
      { deadline: '2028-02-29', expectedStart: '20280229', expectedEnd: '20280301' },
    ];

    for (const tc of cases) {
      const ics = unfoldIcs(
        buildContestIcs([makeContest({ submissionDeadline: tc.deadline })]),
      );
      expect(ics).toContain(`DTSTART;VALUE=DATE:${tc.expectedStart}\r\n`);
      expect(ics).toContain(`DTEND;VALUE=DATE:${tc.expectedEnd}\r\n`);
    }
  });

  it('escapes RFC 5545 special characters and folds lines within 75 UTF-8 octets without breaking multi-byte chars', () => {
    const escaped = escapeIcsText('Track A, B; C\\D\nLine 2\r\nLine 3');
    expect(escaped).toBe('Track A\\, B\\; C\\\\D\\nLine 2\\nLine 3');

    const longChinese = `DESCRIPTION:${'中文赛事简介与交付要求说明'.repeat(10)}`;
    const folded = foldIcsLine(longChinese);
    const segments = folded.split('\r\n');
    expect(segments.length).toBeGreaterThan(1);
    for (const seg of segments) {
      expect(Buffer.byteLength(seg, 'utf8')).toBeLessThanOrEqual(75);
    }
    expect(unfoldIcs(folded)).toBe(longChinese);

    const specialContest = makeContest({
      title: 'AI, Agent; Lab\\2026',
      summary: 'Build agents, MCP tools; submit repo\\video',
    });
    const unfolded = unfoldIcs(buildContestIcs([specialContest]));
    expect(unfolded).toContain('SUMMARY:[截稿] AI\\, Agent\\; Lab\\\\2026');
    expect(unfolded).toContain('Build agents\\, MCP tools\\; submit repo\\\\video');
  });

  it('bundles multiple contests and skips invalid deadlines cleanly', () => {
    const c1 = makeContest({ id: 'c1', submissionDeadline: '2026-12-20' });
    const c2 = makeContest({ id: 'c2', submissionDeadline: '2027-01-15' });
    const bad = makeContest({ id: 'bad', submissionDeadline: '2027-02-30' });

    const ics = unfoldIcs(buildContestIcs([c1, bad, c2]));
    const eventMatches = ics.match(/BEGIN:VEVENT\r\n/g) ?? [];
    expect(eventMatches.length).toBe(2);
    expect(ics).toContain('UID:contest-c1@hackradar.local');
    expect(ics).toContain('UID:contest-c2@hackradar.local');
    expect(ics).not.toContain('UID:contest-bad@hackradar.local');
  });

  it('returns false safely from downloadContestIcs in non-DOM or empty environments', () => {
    expect(downloadContestIcs([])).toBe(false);
    expect(downloadContestIcs([makeContest()])).toBe(false);
  });
});
