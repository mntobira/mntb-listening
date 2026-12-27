/**
 * 運営用の集計（純粋関数）。usage_sessions（継続・画面・エラー）と solve_sessions（解き方）を読んで、
 * 確認画面（LearningDataAdminPanel）と CSV に出す形にまとめる。
 */
import { OUTCOME_FORMAT_LABELS, type OutcomeFormatId } from './learningOutcomes';
import { buildCsvText } from './studySummaryCsv';

export interface UsageRow {
  /** 記録された時刻（ms）。曜日・時間帯の集計に使う */
  at?: number;
  /** アプリのバージョン（バージョン別の比較に使う） */
  appVersion?: string;
  day: string; install: string; platform?: string; signedIn?: boolean; durationSec?: number;
  screens?: Record<string, number>; screenSec?: Record<string, number>; errors?: Record<string, number>;
}
export interface SolveRow {
  /** 記録された時刻（ms）。時間帯別の正答率に使う */
  at?: number;
  appVersion?: string;
  day: string; install: string; platform?: string;
  m?: Record<string, number>; qn?: Record<string, number>; qok?: Record<string, number>;
  qt?: Record<string, number>; qw?: Record<string, number>;
}

const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);
const round1 = (v: number) => Math.round(v * 10) / 10;

export interface FormatStat {
  format: string; label: string; answered: number; correct: number; accPct: number | null;
  avgSec: number | null; timeoutPct: number | null;
  opened: number; done: number; quit: number; donePct: number | null;
  /** 答えを選び直した回数と、100問あたりの回数 */
  changes: number; changesPer100: number | null;
  /** 解説を開いていた平均秒と回数 */
  avgExplSec: number | null; explCount: number;
}
export interface QuestionStat {
  key: string; answered: number; correct: number; accPct: number | null; avgSec: number | null;
  /** 記録できた間違いの合計（1回の利用につき上限があるので実際より少なめ） */
  wrongTotal: number;
  topWrong: Array<{ sub: string; ans: string; count: number }>;
}
export interface SolveReport {
  sessions: number; installs: number;
  formats: FormatStat[];
  modes: Array<{ mode: string; label: string; answered: number; correct: number; accPct: number | null; sharePct: number | null }>;
  listening: { plays: number; replays: number; scripts: number; seekbacks: number; replayPct: number | null; reviewPlays: number; reviewReplays: number; reviewScripts: number; reviewSeekbacks: number };
  hardest: QuestionStat[];
  slowest: QuestionStat[];
  /** 5問以上解かれた全ての問題（分布・引っかけ問題の分析用） */
  allQuestions: QuestionStat[];
}

export const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'] as const;
const MODE_LABELS: Record<string, string> = { practice: '演習', mini_test: 'ミニテスト', battle: '対戦', reading: '読解', vocab: '単語4択' };

export function aggregateSolveSessions(rows: readonly SolveRow[]): SolveReport {
  const m: Record<string, number> = {};
  const qn: Record<string, number> = {}; const qok: Record<string, number> = {}; const qt: Record<string, number> = {};
  const qw: Record<string, number> = {};
  const installs = new Set<string>();
  /** 秒数がある記録だけの解答数（平均秒の分母。秒数の無い記録で薄まらないように） */
  const qtn: Record<string, number> = {};
  for (const r of rows) {
    if (!r || typeof r.install !== 'string') continue;
    installs.add(r.install);
    for (const k of Object.keys(r.qt || {})) qtn[k] = (qtn[k] || 0) + n(r.qn?.[k]);
    for (const [k, v] of Object.entries(r.m || {})) m[k] = (m[k] || 0) + n(v);
    for (const [k, v] of Object.entries(r.qn || {})) qn[k] = (qn[k] || 0) + n(v);
    for (const [k, v] of Object.entries(r.qok || {})) qok[k] = (qok[k] || 0) + n(v);
    for (const [k, v] of Object.entries(r.qt || {})) qt[k] = (qt[k] || 0) + n(v);
    for (const [k, v] of Object.entries(r.qw || {})) qw[k] = (qw[k] || 0) + n(v);
  }
  const fmts = new Set<string>();
  for (const k of Object.keys(m)) { const mm = /^(?:a|c|t|p|to|qo|qd|qq|ch|ex|en):(.+)$/.exec(k); if (mm) fmts.add(mm[1]!); }
  const formats: FormatStat[] = [...fmts].map((f) => {
    const answered = m[`a:${f}`] || 0; const correct = m[`c:${f}`] || 0;
    const timedN = m[`p:${f}`] || 0; const opened = m[`qo:${f}`] || 0; const done = m[`qd:${f}`] || 0; const quit = m[`qq:${f}`] || 0;
    return {
      format: f, label: OUTCOME_FORMAT_LABELS[f as OutcomeFormatId] || f,
      answered, correct, accPct: pct(correct, answered),
      avgSec: timedN > 0 ? round1((m[`t:${f}`] || 0) / timedN) : null,
      timeoutPct: timedN > 0 ? pct(m[`to:${f}`] || 0, timedN) : null,
      opened, done, quit, donePct: pct(done, opened),
      changes: m[`ch:${f}`] || 0,
      changesPer100: answered > 0 ? round1(((m[`ch:${f}`] || 0) / answered) * 100) : null,
      avgExplSec: (m[`en:${f}`] || 0) > 0 ? round1((m[`ex:${f}`] || 0) / (m[`en:${f}`] || 1)) : null,
      explCount: m[`en:${f}`] || 0,
    };
  }).sort((a, b) => b.answered - a.answered);

  const totalModeAns = Object.keys(MODE_LABELS).reduce((s, k) => s + (m[`ma:${k}`] || 0), 0);
  const modes = Object.keys(MODE_LABELS).map((mode) => {
    const answered = m[`ma:${mode}`] || 0; const correct = m[`mc:${mode}`] || 0;
    return { mode, label: MODE_LABELS[mode]!, answered, correct, accPct: pct(correct, answered), sharePct: pct(answered, totalModeAns) };
  }).filter((x) => x.answered > 0);

  const wrongByQ = new Map<string, Array<{ sub: string; ans: string; count: number }>>();
  for (const [k, count] of Object.entries(qw)) {
    const i = k.lastIndexOf('__'); if (i <= 0) continue;
    const ans = k.slice(i + 2); const rest = k.slice(0, i);
    const j = rest.lastIndexOf('__'); if (j <= 0) continue;
    const key = rest.slice(0, j); const sub = rest.slice(j + 2);
    const arr = wrongByQ.get(key) || []; arr.push({ sub, ans, count }); wrongByQ.set(key, arr);
  }
  const qstats: QuestionStat[] = Object.keys(qn).map((key) => {
    const answered = qn[key] || 0; const correct = qok[key] || 0;
    const wr = wrongByQ.get(key) || [];
    return {
      key, answered, correct, accPct: pct(correct, answered),
      avgSec: (qtn[key] || 0) > 0 ? round1((qt[key] || 0) / qtn[key]!) : null,
      wrongTotal: wr.reduce((t, w) => t + w.count, 0),
      topWrong: [...wr].sort((a, b) => b.count - a.count).slice(0, 3),
    };
  });
  // 解答が少なすぎる問題は偶然に左右されるので、5問以上のものだけ順位に出す
  const ranked = qstats.filter((q) => q.answered >= 5);
  const hardest = [...ranked].sort((a, b) => (a.accPct ?? 101) - (b.accPct ?? 101) || b.answered - a.answered).slice(0, 10);
  const slowest = [...ranked].filter((q) => q.avgSec !== null).sort((a, b) => (b.avgSec ?? 0) - (a.avgSec ?? 0)).slice(0, 10);

  const lp = m.lp || 0; const lr = m.lr || 0;
  return {
    sessions: rows.length, installs: installs.size, formats, modes,
    listening: {
      plays: lp, replays: lr, scripts: m.ls || 0, seekbacks: m.lb || 0, replayPct: pct(lr, lp + lr),
      reviewPlays: m.lpv || 0, reviewReplays: m.lrv || 0, reviewScripts: m.lsv || 0, reviewSeekbacks: m.lbv || 0,
    },
    hardest, slowest, allQuestions: ranked,
  };
}

export interface EngagementReport {
  sessions: number; installs: number; signedInPct: number | null;
  avgSessionMin: number | null; sessionsPerInstallPerDay: number | null;
  dau: Array<{ day: string; installs: number; sessions: number }>;
  platforms: Array<{ platform: string; installs: number }>;
  topScreens: Array<{ name: string; visits: number; avgSec: number | null }>;
  topErrors: Array<{ code: string; count: number }>;
  /** 来た回数ごとの端末数（1日だけ／2〜3日／4〜7日／8日以上）＝「続けている人」の分布 */
  activeDaysBuckets: Array<{ label: string; installs: number }>;
  /** 曜日（日〜土）・時間帯（0〜23時）ごとの利用回数。日本時間（JST）で数える */
  weekday: number[]; hours: number[]; timedSessions: number;
  /** 端末ごとの「最長の連続日数」の分布（見えている期間のなかで） */
  streakBuckets: Array<{ label: string; installs: number }>;
  longestStreak: number;
}

export function aggregateEngagement(rows: readonly UsageRow[], now = Date.now(), dauDays = 14): EngagementReport {
  const daySets = new Map<string, Set<string>>();
  const dayAgg = new Map<string, { inst: Set<string>; sessions: number }>();
  const plat = new Map<string, Set<string>>();
  const screens = new Map<string, { v: number; s: number; tv: number }>();
  const errors = new Map<string, number>();
  let signed = 0; let dur = 0; let durN = 0;
  const weekday = new Array<number>(7).fill(0); const hours = new Array<number>(24).fill(0); let timedSessions = 0;
  for (const r of rows) {
    if (!r || typeof r.install !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.day)) continue;
    if (typeof r.at === 'number' && Number.isFinite(r.at) && r.at > 0) {
      const j = new Date(r.at + 9 * 3600_000); // JST
      weekday[j.getUTCDay()]! += 1; hours[j.getUTCHours()]! += 1; timedSessions += 1;
    }
    let ds = daySets.get(r.install); if (!ds) { ds = new Set(); daySets.set(r.install, ds); } ds.add(r.day);
    const da = dayAgg.get(r.day) || { inst: new Set<string>(), sessions: 0 };
    da.inst.add(r.install); da.sessions += 1; dayAgg.set(r.day, da);
    const pk = r.platform || 'web'; let ps = plat.get(pk); if (!ps) { ps = new Set(); plat.set(pk, ps); } ps.add(r.install);
    if (r.signedIn) signed += 1;
    if (typeof r.durationSec === 'number') { dur += r.durationSec; durN += 1; }
    const timed = Object.keys(r.screenSec || {}).length > 0;
    for (const [k, v] of Object.entries(r.screens || {})) { const s = screens.get(k) || { v: 0, s: 0, tv: 0 }; s.v += n(v); if (timed) s.tv += n(v); screens.set(k, s); }
    for (const [k, v] of Object.entries(r.screenSec || {})) { const s = screens.get(k) || { v: 0, s: 0, tv: 0 }; s.s += n(v); screens.set(k, s); }
    for (const [k, v] of Object.entries(r.errors || {})) errors.set(k, (errors.get(k) || 0) + n(v));
  }
  const dau: EngagementReport['dau'] = [];
  const base = new Date(now); base.setHours(0, 0, 0, 0);
  for (let i = dauDays - 1; i >= 0; i--) {
    const d = new Date(base.getTime() - i * 86_400_000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const a = dayAgg.get(key);
    dau.push({ day: key, installs: a?.inst.size || 0, sessions: a?.sessions || 0 });
  }
  const buckets = [{ label: '1日だけ', min: 1, max: 1 }, { label: '2〜3日', min: 2, max: 3 }, { label: '4〜7日', min: 4, max: 7 }, { label: '8日以上', min: 8, max: 9999 }]
    .map((b) => ({ label: b.label, installs: [...daySets.values()].filter((s) => s.size >= b.min && s.size <= b.max).length }));
  const runOf = (days: Set<string>) => {
    const ns = [...days].map((d) => Math.floor(Date.parse(`${d}T00:00:00Z`) / 86_400_000)).filter(Number.isFinite).sort((a, b) => a - b);
    let best = 0; let cur = 0; let prev = -999;
    for (const x of ns) { cur = x === prev + 1 ? cur + 1 : 1; prev = x; if (cur > best) best = cur; }
    return best;
  };
  const runs = [...daySets.values()].map(runOf);
  const streakBuckets = [{ label: '1日', min: 1, max: 1 }, { label: '2〜3日', min: 2, max: 3 }, { label: '4〜6日', min: 4, max: 6 }, { label: '7〜13日', min: 7, max: 13 }, { label: '14日以上', min: 14, max: 9999 }]
    .map((b) => ({ label: b.label, installs: runs.filter((x) => x >= b.min && x <= b.max).length }));
  const totalDays = [...daySets.values()].reduce((s, x) => s + x.size, 0);
  const total = rows.filter((r) => r && typeof r.install === 'string').length;
  return {
    sessions: total, installs: daySets.size, signedInPct: pct(signed, total),
    avgSessionMin: durN > 0 ? round1(dur / durN / 60) : null,
    sessionsPerInstallPerDay: totalDays > 0 ? round1(total / totalDays) : null,
    dau,
    platforms: [...plat.entries()].map(([platform, s]) => ({ platform, installs: s.size })).sort((a, b) => b.installs - a.installs),
    topScreens: [...screens.entries()].map(([name, s]) => ({ name, visits: s.v, avgSec: s.tv > 0 ? round1(s.s / s.tv) : null })).sort((a, b) => b.visits - a.visits).slice(0, 12),
    topErrors: [...errors.entries()].map(([code, count]) => ({ code, count })).sort((a, b) => b.count - a.count).slice(0, 8),
    activeDaysBuckets: buckets,
    weekday, hours, timedSessions, streakBuckets, longestStreak: runs.length ? Math.max(...runs) : 0,
  };
}

export const FORMAT_CSV_HEADERS = ['形式', '解答数', '正解数', '正答率(%)', '平均秒/問', '時間切れ(%)', '開いた', '最後まで', '途中でやめた', '完走率(%)', '選び直し回数', '選び直し/100問', '解説を開いた回数', '解説の平均秒'] as const;
export function buildFormatCsv(r: SolveReport, withBom = true): string {
  return buildCsvText(FORMAT_CSV_HEADERS, r.formats.map((f) => [f.label, f.answered, f.correct, f.accPct ?? '', f.avgSec ?? '', f.timeoutPct ?? '', f.opened, f.done, f.quit, f.donePct ?? '', f.changes, f.changesPer100 ?? '', f.explCount, f.avgExplSec ?? '']), withBom);
}
export const QUESTION_CSV_HEADERS = ['問題キー', '解答数', '正解数', '正答率(%)', '平均秒', 'よく選ばれた間違い（小問:選択肢×回数）'] as const;
export function buildQuestionCsv(r: SolveReport, withBom = true): string {
  const all = [...r.hardest, ...r.slowest.filter((s) => !r.hardest.some((h) => h.key === s.key))];
  return buildCsvText(QUESTION_CSV_HEADERS, all.map((q) => [q.key, q.answered, q.correct, q.accPct ?? '', q.avgSec ?? '', q.topWrong.map((w) => `${w.sub}:${w.ans}×${w.count}`).join(' / ')]), withBom);
}

/** 継続・時間帯・連続日数・画面・エラーをまとめた CSV（項目,区分,値,補足 の縦持ち） */
export function buildEngagementCsv(e: EngagementReport, withBom = true): string {
  const rows: Array<Array<string | number>> = [];
  e.dau.forEach((d) => rows.push(['日ごとの利用', d.day, d.installs, `${d.sessions}回`]));
  e.weekday.forEach((v, i) => rows.push(['曜日（JST）', WEEKDAY_LABELS[i]!, v, '利用回数']));
  e.hours.forEach((v, i) => rows.push(['時間帯（JST）', `${i}時`, v, '利用回数']));
  e.activeDaysBuckets.forEach((b) => rows.push(['来た日数ごとの端末数', b.label, b.installs, '']));
  e.streakBuckets.forEach((b) => rows.push(['最長の連続日数ごとの端末数', b.label, b.installs, '']));
  e.platforms.forEach((p) => rows.push(['端末の種類', p.platform, p.installs, '']));
  e.topScreens.forEach((x) => rows.push(['画面', x.name, x.visits, x.avgSec === null ? '' : `平均${x.avgSec}秒`]));
  e.topErrors.forEach((x) => rows.push(['エラー', x.code, x.count, '']));
  return buildCsvText(['項目', '区分', '値', '補足'], rows, withBom);
}
export function buildListeningCsv(r: SolveReport, withBom = true): string {
  const l = r.listening;
  return buildCsvText(['項目', '解いている最中', '解説で聞き直し'], [
    ['再生（最初の1回）', l.plays, l.reviewPlays], ['聞き返し（2回目以降）', l.replays, l.reviewReplays],
    ['スクリプトを開いた', 0, l.reviewScripts + l.scripts], ['5秒戻し', l.seekbacks, l.reviewSeekbacks],
  ], withBom);
}
