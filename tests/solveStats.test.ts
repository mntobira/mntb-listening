import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

describe('解き方の記録（solveStats）', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
  });

  it('形式・モード・問題ごとに数え、個人情報や入力文は入れない', async () => {
    const a = await import('../src/utils/solveStats');
    a.__resetSolveForTest();
    a.recordQuizLifecycle('open', 'listening_short');
    a.recordSolve({ mode: 'practice', format: 'listening_short', qkey: a.solveKey('el1_A', 'q1'), answered: 4, correct: 3, timeSec: 40, wrong: [{ sub: 's2', ans: '3' }] });
    a.recordSolve({ mode: 'practice', format: 'listening_short', qkey: a.solveKey('el1_A', 'q1'), answered: 4, correct: 1, timeSec: 80, timedOut: true,
      wrong: [{ sub: 's2', ans: '3' }, { sub: 's3', ans: 'これは自由記述の長い文章 test@example.com' }] });
    a.recordQuizLifecycle('done', 'listening_short');
    a.recordListen('play', false); a.recordListen('replay', false); a.recordListen('script', true);
    const s = a.buildSolveSummary()!;
    expect(s.m['a:listening_short']).toBe(8);
    expect(s.m['c:listening_short']).toBe(4);
    expect(s.m['t:listening_short']).toBe(120);
    expect(s.m['p:listening_short']).toBe(8); // 秒数は小問の数で割る
    expect(s.m['to:listening_short']).toBe(4);
    expect(s.m['qo:listening_short']).toBe(1);
    expect(s.m['qd:listening_short']).toBe(1);
    expect(s.m.lp).toBe(1); expect(s.m.lr).toBe(1); expect(s.m.lsv).toBe(1);
    expect(s.qn.el1_A__q1).toBe(8);
    expect(s.qw.el1_A__q1__s2__3).toBe(2);
    // 自由記述（長い・記号入り）は選択肢として数えない
    expect(Object.keys(s.qw).some((k) => k.includes('s3'))).toBe(false);
    expect(JSON.stringify(s)).not.toMatch(/@|uid|email/i);
    expect(s.install).toMatch(/^[a-f0-9]{16}$/);
  });

  it('上限を超える種類は増やさない（ルールの上限と同じ）', async () => {
    const a = await import('../src/utils/solveStats');
    a.__resetSolveForTest();
    for (let i = 0; i < 60; i++) a.recordSolve({ mode: 'practice', format: 'grammar', qkey: `q${i}`, answered: 1, correct: 1 });
    const s = a.buildSolveSummary()!;
    expect(Object.keys(s.qn).length).toBeLessThanOrEqual(a.SOLVE_Q_MAX);
    expect(Object.keys(s.m).length).toBeLessThanOrEqual(a.SOLVE_M_MAX);
  });

  it('使われ方の記録をオフにすると何も数えない', async () => {
    const a = await import('../src/utils/solveStats');
    const an = await import('../src/utils/analytics');
    a.__resetSolveForTest();
    an.setAnalyticsEnabled(false);
    a.recordSolve({ mode: 'practice', format: 'grammar', answered: 3, correct: 2 });
    a.recordListen('play', false);
    expect(a.buildSolveSummary()).toBeNull();
    an.setAnalyticsEnabled(true);
  });

  it('集計：形式別の正答率・平均秒・完走率、難問ランキング、聞き返し率', async () => {
    const { aggregateSolveSessions, aggregateEngagement, buildFormatCsv } = await import('../src/utils/solveStatsAnalytics');
    const rep = aggregateSolveSessions([
      { day: '2026-12-18', install: 'a'.repeat(16), m: { 'a:grammar': 10, 'c:grammar': 6, 't:grammar': 200, 'p:grammar': 5, 'to:grammar': 1, 'qo:grammar': 4, 'qd:grammar': 3, 'qq:grammar': 1, 'ma:practice': 10, 'mc:practice': 6, lp: 3, lr: 1, lsv: 2 },
        qn: { q_easy: 10, q_hard: 10 }, qok: { q_easy: 9, q_hard: 2 }, qt: { q_easy: 100, q_hard: 400 }, qw: { 'q_hard__s1__2': 6, 'q_hard__s1__3': 2 } },
      { day: '2026-12-19', install: 'b'.repeat(16), m: { 'a:grammar': 10, 'c:grammar': 8, 'ma:battle': 10, 'mc:battle': 8 }, qn: { q_few: 2 }, qok: { q_few: 0 } },
    ]);
    const g = rep.formats.find((f) => f.format === 'grammar')!;
    expect(g.answered).toBe(20); expect(g.accPct).toBe(70); expect(g.avgSec).toBe(40); expect(g.timeoutPct).toBe(20); expect(g.donePct).toBe(75);
    expect(rep.hardest[0]!.key).toBe('q_hard');
    expect(rep.hardest[0]!.topWrong[0]).toEqual({ sub: 's1', ans: '2', count: 6 });
    expect(rep.hardest.some((q) => q.key === 'q_few')).toBe(false); // 5問未満は順位に出さない
    expect(rep.slowest[0]!.key).toBe('q_hard');
    expect(rep.listening.replayPct).toBe(25);
    expect(rep.modes.find((x) => x.mode === 'battle')!.sharePct).toBe(50);
    expect(buildFormatCsv(rep).startsWith('\uFEFF形式,解答数')).toBe(true);

    const now = new Date('2026-12-19T12:00:00').getTime();
    const eng = aggregateEngagement([
      { day: '2026-12-18', install: 'a'.repeat(16), platform: 'ios', signedIn: true, durationSec: 600, screens: { home: 2 }, screenSec: { home: 60 }, errors: { 'NA-1': 2 } },
      { day: '2026-12-19', install: 'a'.repeat(16), platform: 'ios', durationSec: 300 },
      { day: '2026-12-19', install: 'b'.repeat(16), platform: 'web', durationSec: 60 },
    ], now);
    expect(eng.installs).toBe(2);
    expect(eng.dau[eng.dau.length - 1]).toEqual({ day: '2026-12-19', installs: 2, sessions: 2 });
    expect(eng.activeDaysBuckets.find((b) => b.label === '2〜3日')!.installs).toBe(1);
    expect(eng.topScreens[0]).toEqual({ name: 'home', visits: 2, avgSec: 30 });
    expect(eng.topErrors[0]).toEqual({ code: 'NA-1', count: 2 });
  });

  it('答えを選び直した回数・解説を読んだ秒数を数える（個人情報なし）', async () => {
    const a = await import('../src/utils/solveStats');
    a.__resetSolveForTest();
    a.recordAnswerChange('grammar'); a.recordAnswerChange('grammar');
    a.recordExplanationRead('grammar', 12.4); a.recordExplanationRead('grammar', 9999); a.recordExplanationRead('grammar', 0.2);
    const s = a.buildSolveSummary()!;
    expect(s.m['ch:grammar']).toBe(2);
    expect(s.m['en:grammar']).toBe(2);
    expect(s.m['ex:grammar']).toBe(12 + 300);
  });

  it('集計：曜日・時間帯(JST)・ストリーク分布・選び直し・解説秒・分析メモ・CSV', async () => {
    const A = await import('../src/utils/solveStatsAnalytics');
    const ms = (iso: string) => new Date(iso).getTime();
    const a = 'a'.repeat(16), b = 'b'.repeat(16);
    // 2026-12-19 は土曜。UTC 11:00 = JST 20:00
    const eng = A.aggregateEngagement([
      { day: '2026-12-17', install: a, durationSec: 100, at: ms('2026-12-17T11:00:00Z') },
      { day: '2026-12-18', install: a, durationSec: 100, at: ms('2026-12-18T11:00:00Z') },
      { day: '2026-12-19', install: a, durationSec: 100, at: ms('2026-12-19T11:00:00Z') },
      { day: '2026-12-19', install: b, durationSec: 100, at: ms('2026-12-19T11:00:00Z') },
    ], ms('2026-12-19T12:00:00Z'));
    expect(eng.longestStreak).toBe(3);
    expect(eng.hours[20]).toBe(4);
    expect(eng.weekday[6]).toBeGreaterThanOrEqual(2);
    expect(eng.streakBuckets.find((x) => x.label === '2〜3日')!.installs).toBe(1);
    expect(A.WEEKDAY_LABELS.length).toBe(7);
    const rep = A.aggregateSolveSessions([{ day: '2026-12-19', install: a, m: { 'a:grammar': 100, 'c:grammar': 50, 'ch:grammar': 20, 'ex:grammar': 600, 'en:grammar': 20 }, qn: {}, qok: {} }]);
    const g = rep.formats.find((f) => f.format === 'grammar')!;
    expect(g.changes).toBe(20); expect(g.changesPer100).toBe(20);
    expect(g.avgExplSec).toBe(30); expect(g.explCount).toBe(20);
    expect(A.buildFormatCsv(rep)).toContain('選び直し');
    expect(A.buildEngagementCsv(eng).startsWith('\uFEFF')).toBe(true);
  });

  it('ルール・プライバシー文面・確認画面がそろっている', () => {
    const rules = readFileSync('firestore.rules', 'utf8');
    const block = rules.slice(rules.indexOf('match /solve_sessions/{id}'), rules.indexOf('match /user_data/{userId}'));
    expect(block).toContain('allow read: if isFeedbackAdmin();');
    expect(block).toContain('allow update, delete: if false;');
    expect(block).toContain('request.resource.data.createdAt == request.time');
    expect(block).not.toMatch(/'uid'|'email'/);
    const t = readFileSync('src/features/legal/legalText.ts', 'utf8');
    expect(t).toContain('解き方の記録');
    expect(t).toContain('英数字3文字以内');
    expect(t).toContain('第三者に提供することがあります');
    expect(t).not.toContain('第三者への販売には一切使いません');
    expect(t).toContain('解説を開いていた秒数');
    expect(t).toContain('答えを選び直した回数');
    expect(block).toContain('solveMap(request.resource.data.m, 150)');
    expect(readFileSync('src/components/FeedbackAdminPanel.tsx', 'utf8')).toContain('<LearningDataAdminPanel />');
  });
});
