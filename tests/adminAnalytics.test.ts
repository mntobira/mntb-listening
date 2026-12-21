import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildAdminAnalysis, buildAnalysisCsv, buildInsightCards, classifyFormat, deltaOf, type UsageInput } from '../src/utils/adminAnalytics';
import type { SolveRow } from '../src/utils/solveStatsAnalytics';

const NOW = Date.parse('2026-12-20T03:00:00Z'); // JST 12:00
const iso = (d: number, h = 11) => Date.parse(`2026-12-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:00:00Z`);
const inst = (i: number) => i.toString(16).padStart(16, 'a');
const u = (d: number, i: number, over: Partial<UsageInput> = {}): UsageInput => ({ day: `2026-12-${String(d).padStart(2, '0')}`, install: inst(i), platform: 'ios', appVersion: '1.0', durationSec: 120, at: iso(d), ...over });
const s = (d: number, i: number, a: number, c: number, over: Partial<SolveRow> = {}): SolveRow => ({ day: `2026-12-${String(d).padStart(2, '0')}`, install: inst(i), platform: 'ios', at: iso(d), m: { 'a:grammar': a, 'c:grammar': c }, qn: {}, qok: {}, ...over });

describe('運営画面の分析（adminAnalytics）', () => {
  it('期間で絞り、前の期間と比べる。読み込みが足りないときは比べない', () => {
    const U: UsageInput[] = []; const S: SolveRow[] = [];
    for (let d = 7; d <= 13; d++) { U.push(u(d, d)); S.push(s(d, d, 10, 5)); }           // 前の7日（7〜13日）
    for (let d = 14; d <= 20; d++) { for (let k = 0; k < 2; k++) { U.push(u(d, 100 + d + k * 40)); S.push(s(d, 100 + d + k * 40, 10, 8)); } } // 今の7日：端末14台
    const a = buildAdminAnalysis(U, S, { range: 7, platform: 'all' }, { now: NOW, limit: 500 });
    expect(a.compare.cur.installs).toBe(14);
    expect(a.compare.prev!.installs).toBe(7);
    expect(a.compare.cur.accPct).toBe(80); expect(a.compare.prev!.accPct).toBe(50);
    expect(deltaOf(a.compare.cur.accPct, a.compare.prev!.accPct)).toEqual({ diff: 30, dir: 'up' });
    expect(a.daily.length).toBe(7);
    // 上限に達していて前の期間が欠けるときは言い切らない
    const t = buildAdminAnalysis(U.slice(-14), S.slice(-14), { range: 7, platform: 'all' }, { now: NOW, limit: 14 });
    expect(t.compare.prev).toBeNull(); expect(t.compare.prevReason).toContain('読み込めた件数');
    expect(buildAdminAnalysis(U, S, { range: 0, platform: 'all' }, { now: NOW }).compare.prev).toBeNull();
  });

  it('端末の種類で絞れる', () => {
    const a = buildAdminAnalysis([u(19, 1), u(19, 2, { platform: 'android' }), u(19, 3, { platform: 'web' })], [], { range: 7, platform: 'android' }, { now: NOW });
    expect(a.compare.cur.installs).toBe(1); expect(a.platformRows[0]!.platform).toBe('android');
  });

  it('継続カーブ：初めて来た日からk日後に来た割合（読み込みの最初の日の端末は新規に数えない）', () => {
    const U: UsageInput[] = [u(1, 99)]; // 最古の日。truncated のとき新規扱いしない
    for (let i = 1; i <= 20; i++) { U.push(u(5, i)); if (i <= 10) U.push(u(6, i)); if (i <= 5) U.push(u(12, i)); }
    const a = buildAdminAnalysis(U, [], { range: 30, platform: 'all' }, { now: NOW, limit: U.length });
    const d1 = a.retention.find((r) => r.day === 1)!; const d7 = a.retention.find((r) => r.day === 7)!;
    expect(a.retentionCohort).toBe(20);            // 99番は最古日なので除外
    expect(d1.eligible).toBe(20); expect(d1.retained).toBe(10); expect(d1.pct).toBe(50);
    expect(d7.retained).toBe(5); expect(d7.pct).toBe(25);
  });

  it('ヒートマップは日本時間・時間帯別の正答率・平日と休日', () => {
    // 2026-12-19(土) UTC11:00=JST20:00 夕方→「夕方(17〜20時)」。12-18(金) UTC20:00=JST翌日5時(土) 朝
    const a = buildAdminAnalysis([u(19, 1), u(19, 2), u(18, 3, { at: iso(18, 20) })], [s(19, 1, 20, 18), s(18, 3, 20, 4, { at: iso(18, 20) })], { range: 7, platform: 'all' }, { now: NOW });
    expect(a.heat[6]![20]).toBe(2); expect(a.heat[6]![5]).toBe(1);
    expect(a.parts.find((p) => p.id === 'evening')!.accPct).toBe(90);
    expect(a.parts.find((p) => p.id === 'morning')!.accPct).toBe(20);
    expect(a.dayTypes[1]!.sharePct).toBe(100);
    expect(a.peak).toEqual({ weekday: 6, hour: 20, count: 2 });
  });

  it('利用の偏り・形式のタイプ分け・問題の引っかけ検出', () => {
    const S: SolveRow[] = [];
    for (let i = 1; i <= 10; i++) S.push(s(19, i, i === 1 ? 900 : 10, i === 1 ? 800 : 5));
    const a = buildAdminAnalysis([], S, { range: 7, platform: 'all' }, { now: NOW });
    expect(a.concentration.top20SharePct).toBeGreaterThanOrEqual(90);
    expect(classifyFormat({ format: 'x', label: 'x', answered: 5 } as never, 60).text).toBe('データ少なめ');
    expect(classifyFormat({ format: 'x', label: 'x', answered: 100, accPct: 40, timeoutPct: 2, opened: 0, donePct: null } as never, 60).text).toBe('つまずきやすい');
    expect(classifyFormat({ format: 'x', label: 'x', answered: 100, accPct: 80, timeoutPct: 2, opened: 0, donePct: null } as never, 60).text).toBe('得意な形式');
    expect(classifyFormat({ format: 'x', label: 'x', answered: 100, accPct: 60, timeoutPct: 30, opened: 0, donePct: null } as never, 60).text).toBe('時間切れが多い');
    const Q = buildAdminAnalysis([], [{ day: '2026-12-19', install: inst(1), platform: 'ios', m: {}, qn: { q_trap: 20, q_ok: 20 }, qok: { q_trap: 4, q_ok: 19 }, qt: { q_trap: 800, q_ok: 200 }, qw: { 'q_trap__s1__3': 12, 'q_trap__s1__1': 2 } }], { range: 7, platform: 'all' }, { now: NOW });
    expect(Q.question.traps[0]!.key).toBe('q_trap'); expect(Q.question.traps[0]!.topSharePct).toBe(86);
    expect(Q.question.slowLow[0]!.key).toBe('q_trap');
    expect(Q.question.easyCount).toBe(1); // q_ok は 19/20=95%
    expect(Q.question.hist.reduce((t, b) => t + b.count, 0)).toBe(2);
  });

  it('分析カード：少ないうちは言い切らず、増減・つまずきなどは出す。CSVに条件が入る', () => {
    const empty = buildInsightCards(buildAdminAnalysis([], [], { range: 14, platform: 'all' }, { now: NOW }));
    expect(empty).toHaveLength(1); expect(empty[0]!.tone).toBe('muted');
    const U: UsageInput[] = []; const S: SolveRow[] = [];
    for (let d = 7; d <= 13; d++) for (let k = 0; k < 6; k++) { U.push(u(d, d * 10 + k)); S.push(s(d, d * 10 + k, 10, 7)); }
    for (let d = 14; d <= 20; d++) for (let k = 0; k < 12; k++) { U.push(u(d, 300 + d * 10 + k)); S.push(s(d, 300 + d * 10 + k, 10, 4)); }
    const a = buildAdminAnalysis(U, S, { range: 7, platform: 'all' }, { now: NOW, limit: 500 });
    const t = buildInsightCards(a).map((c) => c.title).join('|');
    expect(t).toContain('使う人が増えています'); expect(t).toContain('正答率が下がっています');
    const csv = buildAnalysisCsv(a);
    expect(csv.startsWith('\uFEFF項目')).toBe(true); expect(csv).toContain('直近7日'); expect(csv).toContain('継続カーブ');
  });

  it('画面は個人情報を出さず、部品の文字は12px未満にしない', () => {
    const files = ['src/components/AdminCharts.tsx', 'src/components/AdminTabs.tsx', 'src/components/LearningDataAdminPanel.tsx'].map((f) => readFileSync(f, 'utf8'));
    for (const t of files) {
      expect(t).not.toMatch(/text-\[(?:[0-9]|1[01])px\]/);
      expect(t).not.toMatch(/\bemail\b|displayName/);
    }
    expect(files[2]).toContain('min-h-[48px]');
  });
});
