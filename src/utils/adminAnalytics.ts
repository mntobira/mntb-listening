/**
 * 運営の管理画面用の「深い分析」（純粋関数）。
 *
 * 入力は usage_sessions（使われ方）と solve_sessions（解き方）の行。期間・端末の絞り込みをかけ、
 * 前の期間との比較／日ごとの推移／継続カーブ／曜日×時間のヒートマップ／時間帯別の正答率／
 * 利用の偏り／形式のタイプ分け／問題の分析／バージョン別／エラー率 をまとめて返す。
 *
 * ★読み込めるのは最新500件ずつ★ 古い期間は欠ける。足りないときは「比べられない」と返し、言い切らない。
 */
import {
  aggregateEngagement, aggregateSolveSessions, WEEKDAY_LABELS,
  type EngagementReport, type FormatStat, type QuestionStat, type SolveReport, type SolveRow, type UsageRow,
} from './solveStatsAnalytics';
import { aggregateGlobalUsageSessions, type GlobalSessionOutcomes, type UsageSessionRowLike } from './learningOutcomesAnalytics';
import { buildCsvText } from './studySummaryCsv';

export type UsageInput = UsageRow & { events?: Record<string, number> };
export type AdminPlatform = 'all' | 'ios' | 'android' | 'web';
export interface AdminFilter { range: 0 | 7 | 14 | 30; platform: AdminPlatform }
export const DEFAULT_FILTER: AdminFilter = { range: 14, platform: 'all' };
export const FETCH_LIMIT = 500;

const DAY_MS = 86_400_000;
const pad = (v: number) => String(v).padStart(2, '0');
const dayIdx = (d: string) => Math.floor(Date.parse(`${d}T00:00:00Z`) / DAY_MS);
const dayStr = (i: number) => new Date(i * DAY_MS).toISOString().slice(0, 10);
const localDay = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);
const round1 = (v: number) => Math.round(v * 10) / 10;
const sumPrefix = (m: Record<string, number> | undefined, p: string) => {
  let s = 0; if (!m) return 0;
  for (const [k, v] of Object.entries(m)) if (k.startsWith(p) && typeof v === 'number' && Number.isFinite(v)) s += v;
  return s;
};
const rowAns = (r: SolveRow) => sumPrefix(r.m, 'a:');
const rowOk = (r: SolveRow) => sumPrefix(r.m, 'c:');
const jst = (ms: number) => new Date(ms + 9 * 3600_000);
const median = (a: number[]) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const h = Math.floor(s.length / 2); return s.length % 2 ? s[h]! : (s[h - 1]! + s[h]!) / 2; };

export interface WindowStats { installs: number; sessions: number; answers: number; correct: number; accPct: number | null; avgMin: number | null }
export interface DailyPoint { day: string; label: string; installs: number; newInstalls: number; sessions: number; answers: number; accPct: number | null; minutes: number }
export interface RetentionPoint { day: number; eligible: number; retained: number; pct: number | null }
export interface PartStat { id: string; label: string; hours: string; sessions: number; sharePct: number | null; answers: number; accPct: number | null }
export interface DayTypeStat { label: string; sessions: number; sharePct: number | null; answers: number; accPct: number | null }
export interface VersionRow { version: string; sessions: number; installs: number; avgMin: number | null; errPer100: number | null; accPct: number | null }
export interface PlatformRow { platform: string; label: string; installs: number; sessions: number; avgMin: number | null; signedInPct: number | null; accPct: number | null }
export type BadgeTone = 'good' | 'warn' | 'info' | 'muted';
export interface FormatBadge { text: string; tone: BadgeTone }

export interface AdminAnalysis {
  filter: AdminFilter;
  /** 絞り込み後の行（CSV・件数表示用） */
  usageCount: number; solveCount: number;
  truncated: boolean;
  compare: { cur: WindowStats; prev: WindowStats | null; prevReason: string | null };
  daily: DailyPoint[];
  newReturning: { fresh: number; returning: number };
  retention: RetentionPoint[]; retentionCohort: number;
  heat: number[][]; heatMax: number; peak: { weekday: number; hour: number; count: number } | null; timedSessions: number;
  parts: PartStat[]; dayTypes: DayTypeStat[];
  durationDist: Array<{ label: string; count: number }>;
  concentration: { installs: number; top20SharePct: number | null; medianAnswers: number | null };
  versions: VersionRow[]; platformRows: PlatformRow[];
  errorStats: { total: number; per100: number | null; sessionsWithErrorPct: number | null };
  screenShare: Array<{ name: string; sec: number; sharePct: number }>;
  formatShare: Array<{ label: string; value: number }>;
  formatBadges: Record<string, FormatBadge>;
  overallAccPct: number | null;
  question: { hist: Array<{ label: string; count: number }>; traps: Array<QuestionStat & { topSharePct: number }>; slowLow: QuestionStat[]; easyCount: number; total: number; medianSec: number | null };
  /** 継続カーブ・連続日数など「読み込んだ全期間」を使うもの（期間の絞り込みの影響を受けない） */
  engAll: EngagementReport;
  engCur: EngagementReport; rep: SolveReport; out: GlobalSessionOutcomes;
}

function windowStats(U: readonly UsageInput[], S: readonly SolveRow[]): WindowStats {
  const inst = new Set(U.map((r) => r.install));
  let dur = 0; let durN = 0;
  for (const r of U) if (typeof r.durationSec === 'number') { dur += r.durationSec; durN += 1; }
  const answers = S.reduce((t, r) => t + rowAns(r), 0); const correct = S.reduce((t, r) => t + rowOk(r), 0);
  return { installs: inst.size, sessions: U.length, answers, correct, accPct: pct(correct, answers), avgMin: durN > 0 ? round1(dur / durN / 60) : null };
}

const PARTS = [
  { id: 'morning', label: '朝', hours: '5〜8時', from: 5, to: 8 },
  { id: 'day', label: '日中', hours: '9〜16時', from: 9, to: 16 },
  { id: 'evening', label: '夕方', hours: '17〜20時', from: 17, to: 20 },
  { id: 'night', label: '夜', hours: '21〜23時', from: 21, to: 23 },
  { id: 'dawn', label: '深夜', hours: '0〜4時', from: 0, to: 4 },
] as const;
const partOf = (h: number) => PARTS.find((p) => h >= p.from && h <= p.to)!;
export const PLATFORM_LABELS: Record<string, string> = { ios: 'iPhone / iPad', android: 'Android', web: 'Web' };
export const RETENTION_DAYS = [1, 3, 7, 14, 30] as const;

export function buildAdminAnalysis(usageAll: readonly UsageInput[], solveAll: readonly SolveRow[], filter: AdminFilter, opts: { now?: number; limit?: number } = {}): AdminAnalysis {
  const now = opts.now ?? Date.now();
  const limit = opts.limit ?? FETCH_LIMIT;
  const today = dayIdx(localDay(now));
  const okDay = (r: { day: string; install: string }) => r && typeof r.install === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.day);
  const byPlat = (r: { platform?: string }) => filter.platform === 'all' || (r.platform || 'web') === filter.platform;
  const U = usageAll.filter((r) => okDay(r) && byPlat(r)); const S = solveAll.filter((r) => okDay(r) && byPlat(r));
  const truncated = usageAll.length >= limit || solveAll.length >= limit;
  const oldest = usageAll.filter(okDay).reduce((m, r) => Math.min(m, dayIdx(r.day)), Infinity);

  const range = filter.range;
  const curFrom = range > 0 ? today - range + 1 : -Infinity;
  const inCur = (r: { day: string }) => dayIdx(r.day) >= curFrom && dayIdx(r.day) <= today;
  const Uc = U.filter(inCur); const Sc = S.filter(inCur);

  // 前の期間との比較（読み込めた範囲に前の期間が入っているときだけ）
  let prev: WindowStats | null = null; let prevReason: string | null = null;
  if (range === 0) prevReason = '「全部」では比べません';
  else {
    const pf = today - 2 * range + 1; const pt = today - range;
    if (truncated && oldest > pf) prevReason = `${range}日前より前のデータは読み込めた件数に入りきっていません`;
    else prev = windowStats(U.filter((r) => dayIdx(r.day) >= pf && dayIdx(r.day) <= pt), S.filter((r) => dayIdx(r.day) >= pf && dayIdx(r.day) <= pt));
  }
  const cur = windowStats(Uc, Sc);

  // 端末ごとの「初めて見た日」と来た日（読み込んだ全期間）
  const firstSeen = new Map<string, number>(); const daysOf = new Map<string, Set<number>>();
  for (const r of U) {
    const i = dayIdx(r.day); const f = firstSeen.get(r.install);
    if (f === undefined || i < f) firstSeen.set(r.install, i);
    let s = daysOf.get(r.install); if (!s) { s = new Set(); daysOf.set(r.install, s); } s.add(i);
  }
  // 読み込めた最初の日に居た端末は「本当に新規か」分からないので、新規には数えない
  const reliableNew = (inst: string) => { const f = firstSeen.get(inst); return f !== undefined && !(truncated && f === oldest); };

  // 日ごとの推移
  const spanDays = range > 0 ? range : Math.min(60, Math.max(7, Number.isFinite(oldest) ? today - oldest + 1 : 7));
  const daily: DailyPoint[] = [];
  for (let i = today - spanDays + 1; i <= today; i++) {
    const d = dayStr(i);
    const us = U.filter((r) => r.day === d); const ss = S.filter((r) => r.day === d);
    const inst = new Set(us.map((r) => r.install));
    const ans = ss.reduce((t, r) => t + rowAns(r), 0); const ok = ss.reduce((t, r) => t + rowOk(r), 0);
    daily.push({
      day: d, label: `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`, installs: inst.size,
      newInstalls: [...inst].filter((x) => reliableNew(x) && firstSeen.get(x) === i).length,
      sessions: us.length, answers: ans, accPct: pct(ok, ans), minutes: Math.round(us.reduce((t, r) => t + (r.durationSec || 0), 0) / 60),
    });
  }
  const activeCur = new Set(Uc.map((r) => r.install));
  const fresh = [...activeCur].filter((x) => reliableNew(x) && (firstSeen.get(x) ?? -1) >= curFrom).length;

  // 継続カーブ（k日後にちょうどその日来たか）
  const retention: RetentionPoint[] = RETENTION_DAYS.map((k) => {
    let eligible = 0; let retained = 0;
    for (const [inst, f] of firstSeen) {
      if (!reliableNew(inst) || f + k > today) continue;
      eligible += 1; if (daysOf.get(inst)?.has(f + k)) retained += 1;
    }
    return { day: k, eligible, retained, pct: pct(retained, eligible) };
  });
  const retentionCohort = [...firstSeen.keys()].filter(reliableNew).length;

  // 曜日×時間
  const heat = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
  let timed = 0; let heatMax = 0; let peak: AdminAnalysis['peak'] = null;
  const partSess = new Map<string, number>(); let wkSess = 0; let weSess = 0;
  for (const r of Uc) {
    if (typeof r.at !== 'number' || !(r.at > 0)) continue;
    const j = jst(r.at); const w = j.getUTCDay(); const h = j.getUTCHours();
    heat[w]![h]! += 1; timed += 1;
    if (heat[w]![h]! > heatMax) { heatMax = heat[w]![h]!; }
    partSess.set(partOf(h).id, (partSess.get(partOf(h).id) || 0) + 1);
    if (w === 0 || w === 6) weSess += 1; else wkSess += 1;
  }
  for (let w = 0; w < 7; w++) for (let h = 0; h < 24; h++) if (heat[w]![h]! === heatMax && heatMax > 0 && !peak) peak = { weekday: w, hour: h, count: heatMax };
  // 時間帯別・平日休日別の正答率
  const partAns = new Map<string, { a: number; c: number }>(); const dt = { wk: { a: 0, c: 0 }, we: { a: 0, c: 0 } };
  for (const r of Sc) {
    if (typeof r.at !== 'number' || !(r.at > 0)) continue;
    const j = jst(r.at); const p = partOf(j.getUTCHours()).id; const w = j.getUTCDay();
    const e = partAns.get(p) || { a: 0, c: 0 }; e.a += rowAns(r); e.c += rowOk(r); partAns.set(p, e);
    const t = w === 0 || w === 6 ? dt.we : dt.wk; t.a += rowAns(r); t.c += rowOk(r);
  }
  const parts: PartStat[] = PARTS.map((p) => ({
    id: p.id, label: p.label, hours: p.hours, sessions: partSess.get(p.id) || 0, sharePct: pct(partSess.get(p.id) || 0, timed),
    answers: partAns.get(p.id)?.a || 0, accPct: pct(partAns.get(p.id)?.c || 0, partAns.get(p.id)?.a || 0),
  }));
  const dayTypes: DayTypeStat[] = [
    { label: '平日（月〜金）', sessions: wkSess, sharePct: pct(wkSess, timed), answers: dt.wk.a, accPct: pct(dt.wk.c, dt.wk.a) },
    { label: '休日（土・日）', sessions: weSess, sharePct: pct(weSess, timed), answers: dt.we.a, accPct: pct(dt.we.c, dt.we.a) },
  ];

  // 1回の利用時間の分布
  const db = [{ label: '1分未満', max: 60 }, { label: '1〜3分', max: 180 }, { label: '3〜10分', max: 600 }, { label: '10〜30分', max: 1800 }, { label: '30分以上', max: Infinity }];
  const durationDist = db.map((b, i) => ({ label: b.label, count: Uc.filter((r) => typeof r.durationSec === 'number' && r.durationSec >= (i ? db[i - 1]!.max : 0) && r.durationSec < b.max).length }));

  // 利用の偏り（解答数の上位20%の端末が全体の何%か）
  const perInst = new Map<string, number>();
  for (const r of Sc) perInst.set(r.install, (perInst.get(r.install) || 0) + rowAns(r));
  const counts = [...perInst.values()].sort((x, y) => y - x); const totalAns = counts.reduce((t, x) => t + x, 0);
  const top = counts.slice(0, Math.max(1, Math.ceil(counts.length * 0.2))).reduce((t, x) => t + x, 0);
  const concentration = { installs: counts.length, top20SharePct: counts.length >= 5 ? pct(top, totalAns) : null, medianAnswers: median(counts) };

  // バージョン別・端末別
  const errOf = (r: UsageInput) => Object.values(r.errors || {}).reduce((t, v) => t + (Number(v) || 0), 0);
  const vers = new Map<string, UsageInput[]>(); for (const r of Uc) { const v = r.appVersion || '不明'; const a = vers.get(v) || []; a.push(r); vers.set(v, a); }
  const solveBy = <K extends 'appVersion' | 'platform'>(key: K, val: string, dflt: string) => Sc.filter((r) => ((r[key] as string | undefined) || dflt) === val);
  const accOf = (rows: SolveRow[]) => pct(rows.reduce((t, r) => t + rowOk(r), 0), rows.reduce((t, r) => t + rowAns(r), 0));
  const avgMinOf = (rows: UsageInput[]) => { const d = rows.filter((r) => typeof r.durationSec === 'number'); return d.length ? round1(d.reduce((t, r) => t + (r.durationSec || 0), 0) / d.length / 60) : null; };
  const versions: VersionRow[] = [...vers.entries()].map(([version, rows]) => ({
    version, sessions: rows.length, installs: new Set(rows.map((r) => r.install)).size, avgMin: avgMinOf(rows),
    errPer100: rows.length ? round1((rows.reduce((t, r) => t + errOf(r), 0) / rows.length) * 100) : null, accPct: accOf(solveBy('appVersion', version, '不明')),
  })).sort((a, b) => b.sessions - a.sessions).slice(0, 5);
  const plats = new Map<string, UsageInput[]>(); for (const r of Uc) { const p = r.platform || 'web'; const a = plats.get(p) || []; a.push(r); plats.set(p, a); }
  const platformRows: PlatformRow[] = [...plats.entries()].map(([platform, rows]) => ({
    platform, label: PLATFORM_LABELS[platform] || platform, installs: new Set(rows.map((r) => r.install)).size, sessions: rows.length,
    avgMin: avgMinOf(rows), signedInPct: pct(rows.filter((r) => r.signedIn).length, rows.length), accPct: accOf(solveBy('platform', platform, 'web')),
  })).sort((a, b) => b.sessions - a.sessions);

  const errTotal = Uc.reduce((t, r) => t + errOf(r), 0);
  const errorStats = { total: errTotal, per100: Uc.length ? round1((errTotal / Uc.length) * 100) : null, sessionsWithErrorPct: pct(Uc.filter((r) => errOf(r) > 0).length, Uc.length) };
  const sec = new Map<string, number>(); for (const r of Uc) for (const [k, v] of Object.entries(r.screenSec || {})) sec.set(k, (sec.get(k) || 0) + (Number(v) || 0));
  const secTotal = [...sec.values()].reduce((t, x) => t + x, 0);
  const screenShare = [...sec.entries()].map(([name, s]) => ({ name, sec: Math.round(s), sharePct: Math.round((s / Math.max(1, secTotal)) * 100) })).sort((a, b) => b.sec - a.sec).slice(0, 8);

  const rep = aggregateSolveSessions(Sc);
  const engCur = aggregateEngagement(Uc, now);
  const engAll = aggregateEngagement(U, now);
  const out = aggregateGlobalUsageSessions(U as unknown as UsageSessionRowLike[], now);

  // 形式：シェアとタイプ分け
  const used = rep.formats.filter((f) => f.answered > 0);
  const shown = used.slice(0, 5); const rest = used.slice(5).reduce((t, f) => t + f.answered, 0);
  const formatShare = [...shown.map((f) => ({ label: f.label, value: f.answered })), ...(rest > 0 ? [{ label: 'その他', value: rest }] : [])];
  const totA = used.reduce((t, f) => t + f.answered, 0); const totC = used.reduce((t, f) => t + f.correct, 0);
  const overallAccPct = pct(totC, totA);
  const formatBadges: Record<string, FormatBadge> = {};
  for (const f of rep.formats) formatBadges[f.format] = classifyFormat(f, overallAccPct);

  // 問題の分析
  const qs = rep.allQuestions;
  const hist = [{ label: '0〜19%', lo: 0, hi: 20 }, { label: '20〜39%', lo: 20, hi: 40 }, { label: '40〜59%', lo: 40, hi: 60 }, { label: '60〜79%', lo: 60, hi: 80 }, { label: '80%〜', lo: 80, hi: 101 }]
    .map((b) => ({ label: b.label, count: qs.filter((q) => q.accPct !== null && q.accPct >= b.lo && q.accPct < b.hi).length }));
  const traps = qs.filter((q) => q.topWrong[0] && q.wrongTotal >= 5 && q.topWrong[0].count / q.wrongTotal >= 0.6 && (q.accPct ?? 100) < 75)
    .map((q) => ({ ...q, topSharePct: Math.round((q.topWrong[0]!.count / q.wrongTotal) * 100) })).sort((a, b) => b.wrongTotal - a.wrongTotal).slice(0, 5);
  const medianSec = median(qs.filter((q) => q.avgSec !== null).map((q) => q.avgSec!));
  const slowLow = medianSec === null ? [] : qs.filter((q) => q.avgSec !== null && q.avgSec >= medianSec * 1.5 && (q.accPct ?? 100) < 60).sort((a, b) => (a.accPct ?? 0) - (b.accPct ?? 0)).slice(0, 5);
  const easyCount = qs.filter((q) => (q.accPct ?? 0) >= 95 && q.answered >= 10).length;

  return {
    filter, usageCount: Uc.length, solveCount: Sc.length, truncated,
    compare: { cur, prev, prevReason }, daily, newReturning: { fresh, returning: activeCur.size - fresh },
    retention, retentionCohort, heat, heatMax, peak, timedSessions: timed, parts, dayTypes, durationDist, concentration,
    versions, platformRows, errorStats, screenShare, formatShare, formatBadges, overallAccPct,
    question: { hist, traps, slowLow, easyCount, total: qs.length, medianSec },
    engAll, engCur, rep, out,
  };
}

/** 形式を「得意／つまずき／離脱／時間切れ」にタイプ分けする（件数が少ないものは言い切らない） */
export function classifyFormat(f: FormatStat, overallAcc: number | null): FormatBadge {
  if (f.answered < 20) return { text: 'データ少なめ', tone: 'muted' };
  if (f.timeoutPct !== null && f.timeoutPct >= 15) return { text: '時間切れが多い', tone: 'warn' };
  if (f.opened >= 5 && f.donePct !== null && f.donePct < 60) return { text: '途中でやめがち', tone: 'warn' };
  if (overallAcc !== null && f.accPct !== null && f.accPct <= overallAcc - 10) return { text: 'つまずきやすい', tone: 'warn' };
  if (overallAcc !== null && f.accPct !== null && f.accPct >= overallAcc + 10) return { text: '得意な形式', tone: 'good' };
  return { text: '安定', tone: 'info' };
}

/** 増減の表示用（+3 / -2 / ±0）。比べられないときは null */
export function deltaOf(cur: number | null, prev: number | null | undefined): { diff: number; dir: 'up' | 'down' | 'flat' } | null {
  if (cur === null || prev === null || prev === undefined) return null;
  const diff = round1(cur - prev);
  return { diff, dir: diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat' };
}

/** 画面で見ている分析をまとめて CSV にする（項目,区分,値,補足 の縦持ち） */
export function buildAnalysisCsv(a: AdminAnalysis, withBom = true): string {
  const rows: Array<Array<string | number>> = [];
  const f = a.filter;
  rows.push(['条件', '期間', f.range === 0 ? '読み込んだ全期間' : `直近${f.range}日`, '']);
  rows.push(['条件', '端末', f.platform === 'all' ? 'すべて' : (PLATFORM_LABELS[f.platform] || f.platform), '']);
  a.daily.forEach((d) => rows.push(['日ごとの推移', d.day, d.installs, `新規${d.newInstalls}台・利用${d.sessions}回・解答${d.answers}問・正答率${d.accPct ?? '—'}%・${d.minutes}分`]));
  a.retention.forEach((r) => rows.push(['継続カーブ（初めて来た日からk日後）', `${r.day}日後`, r.pct ?? '', `${r.retained}/${r.eligible}台`]));
  a.engAll.activeDaysBuckets.forEach((b) => rows.push(['来た日数ごとの端末数', b.label, b.installs, '']));
  a.engAll.streakBuckets.forEach((b) => rows.push(['最長の連続日数ごとの端末数', b.label, b.installs, '']));
  a.heat.forEach((row, w) => row.forEach((v, h) => { if (v > 0) rows.push(['曜日×時間（JST）', `${WEEKDAY_LABELS[w]}曜 ${h}時`, v, '利用回数']); }));
  a.parts.forEach((p) => rows.push(['時間帯', `${p.label}（${p.hours}）`, p.sessions, `割合${p.sharePct ?? '—'}%・解答${p.answers}問・正答率${p.accPct ?? '—'}%`]));
  a.dayTypes.forEach((p) => rows.push(['平日と休日', p.label, p.sessions, `割合${p.sharePct ?? '—'}%・解答${p.answers}問・正答率${p.accPct ?? '—'}%`]));
  a.durationDist.forEach((b) => rows.push(['1回の利用時間', b.label, b.count, '']));
  rows.push(['解答の偏り', '上位20%の端末が占める解答の割合(%)', a.concentration.top20SharePct ?? '', `${a.concentration.installs}台`]);
  a.versions.forEach((v) => rows.push(['アプリのバージョン', v.version, v.sessions, `${v.installs}台・平均${v.avgMin ?? '—'}分・エラー${v.errPer100 ?? '—'}/100回・正答率${v.accPct ?? '—'}%`]));
  a.platformRows.forEach((p) => rows.push(['端末の種類', p.label, p.sessions, `${p.installs}台・平均${p.avgMin ?? '—'}分・ログイン${p.signedInPct ?? '—'}%・正答率${p.accPct ?? '—'}%`]));
  a.screenShare.forEach((s) => rows.push(['画面の滞在時間', s.name, s.sec, `${s.sharePct}%`]));
  rows.push(['エラー', '100回あたり', a.errorStats.per100 ?? '', `${a.errorStats.total}件・エラーがあった利用${a.errorStats.sessionsWithErrorPct ?? '—'}%`]);
  a.question.hist.forEach((b) => rows.push(['問題の正答率の分布', b.label, b.count, '問']));
  return buildCsvText(['項目', '区分', '値', '補足'], rows, withBom);
}

export interface InsightCard { tone: BadgeTone; title: string; text: string }

/** 自動の「分析カード」。件数が少ないものは言い切らず、出さない。良い知らせ(good)・要注意(warn)・参考(info)に分ける */
export function buildInsightCards(a: AdminAnalysis): InsightCard[] {
  const c: InsightCard[] = [];
  const { cur, prev } = a.compare;
  const r = a.filter.range;
  if (prev && prev.installs >= 5 && cur.installs >= 5) {
    const d = deltaOf(cur.installs, prev.installs)!;
    const rate = Math.round((d.diff / prev.installs) * 100);
    if (Math.abs(rate) >= 10) c.push({ tone: d.dir === 'up' ? 'good' : 'warn', title: d.dir === 'up' ? '使う人が増えています' : '使う人が減っています', text: `直近${r}日の端末数は ${cur.installs}台。その前の${r}日（${prev.installs}台）より ${Math.abs(rate)}% ${d.dir === 'up' ? '増' : '減'}。` });
  }
  if (prev && prev.answers >= 50 && cur.answers >= 50 && cur.accPct !== null && prev.accPct !== null && Math.abs(cur.accPct - prev.accPct) >= 5) {
    const up = cur.accPct > prev.accPct;
    c.push({ tone: up ? 'good' : 'warn', title: up ? '正答率が上がっています' : '正答率が下がっています', text: `全体の正答率は ${cur.accPct}%（前の${r}日は ${prev.accPct}%）。${up ? '' : '難しい問題が増えた・新しい利用者が増えた、などの理由も考えられます。'}` });
  }
  if (a.timedSessions >= 20 && a.peak) {
    const top = [...a.parts].sort((x, y) => y.sessions - x.sessions)[0]!;
    c.push({ tone: 'info', title: '使われやすい時間', text: `いちばん多いのは ${WEEKDAY_LABELS[a.peak.weekday]}曜日の${a.peak.hour}時台。時間帯では「${top.label}（${top.hours}）」が ${top.sharePct}%。お知らせや通知はこの時間に合わせると届きやすい。` });
    const [wk, we] = a.dayTypes;
    if (wk && we && wk.sharePct !== null && we.sharePct !== null && we.sharePct >= 45) c.push({ tone: 'info', title: '休日にもよく使われています', text: `土日の利用が ${we.sharePct}%（平日は ${wk.sharePct}%）。週末向けの企画（休日ミッションなど）が効きそう。` });
  }
  const pa = a.parts.filter((p) => p.answers >= 30 && p.accPct !== null);
  if (pa.length >= 2) {
    const lo = [...pa].sort((x, y) => x.accPct! - y.accPct!)[0]!; const hi = [...pa].sort((x, y) => y.accPct! - x.accPct!)[0]!;
    if (hi.accPct! - lo.accPct! >= 8) c.push({ tone: 'info', title: '時間帯で正答率が違います', text: `「${hi.label}」は ${hi.accPct}%、「${lo.label}」は ${lo.accPct}%。${lo.label}に難しい形式を出すのは避けると良いかも。` });
  }
  const ret = (k: number) => a.retention.find((x) => x.day === k);
  const r1 = ret(1); const r7 = ret(7);
  if (r1 && r1.eligible >= 10 && r1.pct !== null) c.push({ tone: r1.pct >= 30 ? 'good' : 'warn', title: `翌日に戻ってきた人は ${r1.pct}%`, text: `初めて使った日の翌日にも使った端末は ${r1.retained}/${r1.eligible}台。${r7 && r7.eligible >= 10 && r7.pct !== null ? `7日後は ${r7.pct}%。` : ''}${r1.pct < 30 ? '最初の1回の体験（最初の問題・ごほうび）の見直しが効きやすい。' : ''}` });
  if (a.concentration.top20SharePct !== null && a.concentration.top20SharePct >= 70) c.push({ tone: 'info', title: 'ヘビーユーザーに偏っています', text: `解答の ${a.concentration.top20SharePct}% を、上位2割の端末が占めています（${a.concentration.installs}台中）。残りの人が続くかが伸びしろ。` });
  const used = a.rep.formats.filter((f) => f.answered >= 20);
  for (const f of used) {
    const b = a.formatBadges[f.format];
    if (b?.tone === 'warn') c.push({ tone: 'warn', title: `「${f.label}」：${b.text}`, text: `正答率 ${f.accPct ?? '—'}%・時間切れ ${f.timeoutPct ?? '—'}%・完走率 ${f.donePct ?? '—'}%（解答 ${f.answered}問）。` });
  }
  const best = used.map((f) => ({ f, b: a.formatBadges[f.format] })).find((x) => x.b?.tone === 'good');
  if (best) c.push({ tone: 'good', title: `「${best.f.label}」はよく解けています`, text: `正答率 ${best.f.accPct}%（全体は ${a.overallAccPct}%）。` });
  const ch = used.filter((f) => f.answered >= 30 && f.changesPer100 !== null).sort((x, y) => y.changesPer100! - x.changesPer100!)[0];
  if (ch && ch.changesPer100! >= 5) c.push({ tone: 'info', title: '迷いやすい形式', text: `「${ch.label}」は100問あたり ${ch.changesPer100}回、答えを選び直しています。` });
  const ex = a.rep.formats.filter((f) => f.explCount >= 10 && f.avgExplSec !== null).sort((x, y) => x.avgExplSec! - y.avgExplSec!)[0];
  if (ex && ex.avgExplSec! < 5) c.push({ tone: 'warn', title: '解説があまり読まれていません', text: `「${ex.label}」の解説は平均 ${ex.avgExplSec}秒しか開かれていません。短くする・先に答えを見せる、などの工夫の余地。` });
  const l = a.rep.listening;
  if (l.plays + l.replays >= 20 && l.replayPct !== null) c.push({ tone: 'info', title: 'リスニングの聞き返し', text: `再生の ${l.replayPct}% が聞き返し（2回目以降）。スクリプトは ${l.scripts + l.reviewScripts}回開かれています。` });
  if (a.question.traps[0]) { const t = a.question.traps[0]; c.push({ tone: 'warn', title: '引っかけになっている問題', text: `${t.key}：間違いの ${t.topSharePct}% が同じ選択肢「${t.topWrong[0]!.ans}」（小問 ${t.topWrong[0]!.sub}）。選択肢や解説を見直す候補。` }); }
  if (a.question.slowLow[0]) c.push({ tone: 'warn', title: '時間がかかって間違える問題', text: `${a.question.slowLow[0].key}：平均 ${a.question.slowLow[0].avgSec}秒・正答率 ${a.question.slowLow[0].accPct}%。問題文が長い・紛らわしい可能性。` });
  if (a.errorStats.per100 !== null && a.errorStats.per100 >= 10 && a.usageCount >= 30) c.push({ tone: 'warn', title: 'エラーが多めです', text: `100回の利用あたり ${a.errorStats.per100}件（エラーがあった利用は ${a.errorStats.sessionsWithErrorPct}%）。「画面・エラー」タブで種類を確認。` });
  const vs = a.versions.filter((v) => v.sessions >= 20 && v.errPer100 !== null);
  if (vs.length >= 2) { const worst = [...vs].sort((x, y) => y.errPer100! - x.errPer100!)[0]!; const best2 = [...vs].sort((x, y) => x.errPer100! - y.errPer100!)[0]!; if (worst.errPer100! >= best2.errPer100! * 2 && worst.errPer100! >= 5) c.push({ tone: 'warn', title: 'バージョンでエラー率が違います', text: `${worst.version} は100回あたり ${worst.errPer100}件、${best2.version} は ${best2.errPer100}件。古いバージョンの利用者に更新を促す候補。` }); }
  if (a.truncated) c.push({ tone: 'muted', title: '読み込みの上限に達しています', text: `最新${FETCH_LIMIT}件ずつしか読み込めないため、古い期間は欠けています。長い期間の比較は参考程度に。` });
  if (c.length === 0) c.push({ tone: 'muted', title: 'まだ言い切れる傾向はありません', text: '件数が少ないため、自動の気づきは出していません。データが貯まるとここに出ます。' });
  return c;
}
