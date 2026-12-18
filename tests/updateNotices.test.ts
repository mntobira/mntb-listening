import { describe, it, expect } from 'vitest';
import { parseRemoteNotice, mergeNotices } from '../src/utils/updateNotices';

describe('remote notices (Firestore app_notices)', () => {
  it('accepts a well-formed notice and fills defaults', () => {
    expect(parseRemoteNotice('2026-10-01-01', { date: '2026-10-01', title: ' 新しい回を追加 ', items: ['第3問 第15回', 3, ''] }))
      .toEqual({ id: '2026-10-01-01', date: '2026-10-01', time: '00:00', kind: 'improve', title: '新しい回を追加', items: ['第3問 第15回'] });
  });
  it('rejects broken or unpublished values', () => {
    expect(parseRemoteNotice('x', null)).toBeNull();
    expect(parseRemoteNotice('x', { date: '10/1', title: 'a' })).toBeNull();
    expect(parseRemoteNotice('x', { date: '2026-10-01', title: '' })).toBeNull();
    expect(parseRemoteNotice('bad id!', { date: '2026-10-01', title: 'a' })).toBeNull();
    expect(parseRemoteNotice('x', { date: '2026-10-01', title: 'a', published: false })).toBeNull();
  });
  it('remote overrides bundled notices with the same id', () => {
    const local = [{ id: 'a', date: '2026-01-01', time: '10:00', kind: 'fix' as const, title: 'old', items: [] }];
    const remote = [{ id: 'a', date: '2026-01-01', time: '10:00', kind: 'fix' as const, title: 'new', items: [] }, { id: 'b', date: '2026-02-01', time: '10:00', kind: 'feature' as const, title: 'b', items: [] }];
    expect(mergeNotices(local, remote).map(n => n.title)).toEqual(['new', 'b']);
  });
});

// ---- 台帳の書式（2026-12-15）----
// 2026-11-21 より前の古い履歴には、並びが前後している箇所（10-29）と items が5行の回があるが、
// 表示は sortedNotices が日時で並べ直すので実害はない。古い文面は書き換えず、これから足す分を縛る。
import { UPDATE_NOTICES } from '../src/data/updateNotices';

const RECENT = UPDATE_NOTICES.filter((n) => n.date >= '2026-11-21');

describe('お知らせの台帳（UPDATE_NOTICES）の書式', () => {
  it('台帳全体で id が重複しない', () => {
    const ids = UPDATE_NOTICES.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('2026-11-21 以降：id は YYYY-MM-DD-連番 で date と同じ日付、time は HH:MM', () => {
    expect(RECENT.length).toBeGreaterThan(0);
    for (const n of RECENT) {
      expect(n.id).toMatch(/^\d{4}-\d{2}-\d{2}-\d{2}$/);
      expect(n.id.startsWith(n.date)).toBe(true);
      expect(n.time).toMatch(/^\d{2}:\d{2}$/);
    }
  });

  it('2026-11-21 以降：新しいものが先頭（日時の降順）に並んでいる', () => {
    const keys = RECENT.map((n) => `${n.date} ${n.time}`);
    expect(keys).toEqual([...keys].sort().reverse());
  });

  it('2026-11-21 以降：items は1〜4行で、空行がない', () => {
    for (const n of RECENT) {
      expect(n.items.length).toBeGreaterThanOrEqual(1);
      expect(n.items.length).toBeLessThanOrEqual(4);
      expect(n.items.every((t) => t.trim().length > 0)).toBe(true);
    }
  });
});
