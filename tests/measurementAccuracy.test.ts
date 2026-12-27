/**
 * 計測の正しさ（2026-12-26）。運営画面の数字が実際の行動とずれないことを確かめる。
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const installStorage = () => {
  const store = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  };
};
const read = (p: string) => readFileSync(p, 'utf8');

describe('収集：間違えた選択肢', () => {
  beforeEach(installStorage);
  it('実際の問題の選択肢（①〜④・(A)〜(D)）が数えられる', async () => {
    const s = await import('../src/utils/solveStats');
    s.__resetSolveForTest();
    s.recordSolve({ mode: 'practice', format: 'listening_short', qkey: 'el1__q1', answered: 2, correct: 0, wrong: [{ sub: 's1', ans: '③' }, { sub: 's2', ans: '(B)' }] });
    const qw = s.buildSolveSummary()!.qw;
    expect(qw['el1__q1__s1__3']).toBe(1);
    expect(qw['el1__q1__s2__B']).toBe(1);
  });
});

describe('収集：利用時間と日付', () => {
  beforeEach(() => { installStorage(); vi.useFakeTimers(); });
  it('裏にいた時間は利用時間に入れず、戻った日の利用として数える', async () => {
    vi.setSystemTime(new Date(2026, 11, 20, 21, 0, 0));
    const listeners: Record<string, () => void> = {};
    const doc = { visibilityState: 'visible', addEventListener: (k: string, f: () => void) => { listeners[k] = f; }, removeEventListener: () => {} };
    vi.stubGlobal('document', doc);
    vi.stubGlobal('window', { addEventListener: () => {}, removeEventListener: () => {} });
    const a = await import('../src/utils/analytics');
    a.__resetUsageForTest();
    a.installUsageFlush();
    a.trackScreen('home');
    vi.advanceTimersByTime(60_000);
    doc.visibilityState = 'hidden'; listeners.visibilitychange!();
    vi.setSystemTime(new Date(2026, 11, 21, 7, 0, 0)); // 翌朝に戻る
    doc.visibilityState = 'visible'; listeners.visibilitychange!();
    vi.advanceTimersByTime(120_000);
    const sum = a.buildSummary()!;
    expect(sum.day).toBe('2026-12-21');
    expect(sum.durationSec).toBe(120);
    expect(sum.screenSec.home).toBe(120);
    vi.unstubAllGlobals(); vi.useRealTimers();
  });
});

describe('収集：最後まで解いた', () => {
  it('演習（リスニング・文法・TOEIC 共通の終了処理）と単語で数える', () => {
    expect(read('src/utils/quizNavigationActions.ts')).toMatch(/recordQuizLifecycle\('done'/);
    const v = read('src/components/VocabQuiz.tsx');
    expect(v).toMatch(/recordQuizLifecycle\('done'/);
    expect(v).toMatch(/recordQuizLifecycle\('quit'/);
  });
});

describe('分析：直す前の記録', () => {
  it('間違っている値だけを外し、回数と正答数は残す', async () => {
    const { sanitizeSolveRow, sanitizeUsageRow, measuredVersion } = await import('../src/utils/measureRev');
    const at = new Date(2026, 11, 21, 12).getTime();
    const old = sanitizeSolveRow({ day: '2026-12-01', at, m: { 'a:grammar': 10, 'c:grammar': 6, 't:grammar': 200, 'p:grammar': 2, 'qo:grammar': 3, 'qd:grammar': 1, 'a:listening_short': 4, 't:listening_short': 40, 'p:listening_short': 4 } });
    expect(old.day).toBe('2026-12-21');
    expect(Object.keys(old.m!).sort()).toEqual(['a:grammar', 'a:listening_short', 'c:grammar', 'p:listening_short', 't:listening_short']);
    expect(sanitizeUsageRow({ day: '2026-12-01', at, durationSec: 9000, screenSec: { home: 9000 } }).durationSec).toBeUndefined();
    const now = { day: '2026-12-26', appVersion: measuredVersion('1.1.0'), durationSec: 60 };
    expect(sanitizeUsageRow(now)).toBe(now);
  });
});

describe('収集：音が出なかった失敗', () => {
  it('止めただけは数えず、失敗は種類の名前だけを知らせる', async () => {
    const r = await import('../src/utils/reportError');
    const seen: string[] = [];
    const off = r.onReportedError((scope, e) => seen.push(`${scope}:${(e as { code?: unknown; name?: string }).name ?? (e as { code?: unknown }).code}`));
    r.reportAudioFailure('listening.play', { name: 'AbortError', code: 20 });
    r.reportAudioFailure('listening.audio', { code: 1 });
    r.reportAudioFailure('listening.audio', null);
    r.reportAudioFailure('listening.audio', { code: 4 });
    r.reportAudioFailure('listening.play', { name: 'NotAllowedError', code: 0 });
    off();
    expect(seen).toEqual(['listening.audio:media4', 'listening.play:NotAllowedError']);
  });
});

describe('収集：エラーの名前', () => {
  beforeEach(installStorage);
  it('日本語の説明文は送らず、場所と種類が読める名前になる', async () => {
    const a = await import('../src/utils/analytics');
    const { installErrorTracking } = await import('../src/utils/errorTracking');
    const { reportError } = await import('../src/utils/reportError');
    a.__resetUsageForTest();
    const off = installErrorTracking();
    reportError('フレンド一覧の取得に失敗しました', { code: 'permission-denied' });
    reportError('[Leaderboard] fetchTotalRanking failed', new TypeError('x'));
    reportError('solvefeed.deleteOnPrivateProfile', { code: 'failed-precondition' });
    off();
    expect(Object.keys(a.buildSummary()!.errors).sort()).toEqual(['Leaderboard:TypeError', 'app:permission-denied', 'solvefeed_deleteOnPr:failed-precondition']);
  });
});
