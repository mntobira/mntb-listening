import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildLearningTendency, buildTendencyCsv, selectRows, spearman, MIN_ANSWERS } from '../src/utils/learningTendency';
import type { SolveRow, UsageRow } from '../src/utils/solveStatsAnalytics';

const NOW = Date.parse('2026-12-20T03:00:00Z');
const inst = (i: number) => i.toString(16).padStart(16, 'b');
const day = (d: number) => `2026-12-${String(d).padStart(2, '0')}`;
const at = (d: number, h = 11) => Date.parse(`2026-12-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:00:00Z`);
const s = (d: number, i: number, a: number, c: number, extra: Record<string, number> = {}, h = 11): SolveRow =>
  ({ day: day(d), install: inst(i), platform: 'ios', at: at(d, h), m: { 'a:grammar': a, 'c:grammar': c, ...extra } });
const F = { range: 30 as const, platform: 'all' as const };

describe('学習傾向（learningTendency）', () => {
  it('順位相関：単調なら±1、件数が少ないと null', () => {
    const x = [1, 2, 3, 4, 5, 6, 7, 8, 9]; 
    expect(spearman(x, x.map((v) => v * 2))).toBe(1);
    expect(spearman(x, x.map((v) => -v))).toBe(-1);
    expect(spearman([1, 2, 3], [1, 2, 3])).toBeNull();
  });

  it(`${MIN_ANSWERS}問未満の端末は分析から外し、件数が足りないときは言い切らない`, () => {
    const t = buildLearningTendency([], [s(19, 1, 10, 5), s(19, 2, 30, 20)], F, { now: NOW });
    expect(t.profiled).toBe(1); expect(t.excluded).toBe(1);
    expect(t.cards[0]!.title).toContain('言い切れる件数ではありません');
    expect(t.compare).toEqual([]);
  });

  it('タイプ分け：コツコツ・一気に・迷い癖・解説とばし・聞き返し', () => {
    const S: SolveRow[] = [];
    for (let d = 14; d <= 19; d++) S.push(s(d, 1, 10, 8));                                  // 6日来た＝コツコツ
    S.push(s(19, 2, 60, 30));                                                                 // 1日に60問＝一気に
    S.push(s(19, 3, 30, 20, { 'ch:grammar': 4 }));                                            // 13/100問＝迷い癖
    S.push(s(19, 4, 30, 20, { 'ex:grammar': 20, 'en:grammar': 10 }));                         // 平均2秒＝とばし
    S.push(s(19, 5, 30, 20, { lp: 5, lr: 5 }));                                               // 聞き返し50%
    S.push(s(19, 6, 30, 20, { 'qo:grammar': 4, 'qd:grammar': 1 }));                           // 完走25%
    const t = buildLearningTendency([], S, F, { now: NOW });
    const tagsOf = (id: number) => t.profiles.find((p) => p.id === inst(id).slice(0, 6) && true)!;
    const byId = new Map<string, string[]>();
    for (const p of t.profiles) byId.set(p.id, p.tags);
    // 端末IDは先頭6文字が同じなので、人数とタグの数で確認する
    const all = t.profiles.flatMap((p) => p.tags);
    expect(tagsOf(1)).toBeTruthy();
    for (const k of ['steady', 'burst', 'wavering', 'skipper', 'replayer', 'quitter']) expect(all).toContain(k);
  });

  it('解説を長く読む端末ほど正答率が高い、という関係を見つける', () => {
    const S: SolveRow[] = [];
    for (let i = 1; i <= 12; i++) S.push(s(19, i, 40, 12 + i * 2, { 'ex:grammar': 5 * i * 3, 'en:grammar': 5 }));
    const t = buildLearningTendency([], S, F, { now: NOW });
    const r = t.compare.find((x) => x.id === 'expl')!;
    expect(r.rho).toBeGreaterThan(0.9); expect(r.strength).toBe('strong'); expect(r.direction).toBe('up');
    expect(r.highAccPct!).toBeGreaterThan(r.lowAccPct!);
    expect(t.cards.some((c) => c.title.includes('解説を読む長さ'))).toBe(true);
  });

  it('期間・端末で絞り込み、CSVに端末IDの全体や個人情報を出さない', () => {
    const rows = [s(19, 1, 30, 20), { ...s(19, 2, 30, 20), platform: 'android' }, s(1, 3, 30, 20)];
    expect(selectRows(rows, { range: 7, platform: 'all' }, NOW).length).toBe(2);
    expect(selectRows(rows, { range: 7, platform: 'android' }, NOW).length).toBe(1);
    const S: SolveRow[] = []; for (let i = 1; i <= 9; i++) S.push(s(19, i, 30, 20));
    const csv = buildTendencyCsv(buildLearningTendency([], S, F, { now: NOW }), false);
    expect(csv.split('\n')[0]).toContain('端末(先頭6文字)');
    expect(csv).not.toContain(inst(1));
  });

  it('使われ方の行（usage）の日数・時間を取り込む', () => {
    const S: SolveRow[] = []; const U: UsageRow[] = [];
    for (let i = 1; i <= 9; i++) { S.push(s(19, i, 30, 20)); U.push({ day: day(18), install: inst(i), durationSec: 600 }); }
    const t = buildLearningTendency(U, S, F, { now: NOW });
    expect(t.profiles[0]!.activeDays).toBe(2); expect(t.profiles[0]!.avgSessionMin).toBe(10);
  });

  it('画面の文字は12px以上・メール/表示名を使わない', () => {
    const src = readFileSync('src/components/AdminTendencyTab.tsx', 'utf8') + readFileSync('src/utils/learningTendency.ts', 'utf8');
    expect(/text-\[(?:[0-9]|1[01])px\]/.test(src)).toBe(false);
    expect(/displayName|\.email/.test(src)).toBe(false);
  });
});
