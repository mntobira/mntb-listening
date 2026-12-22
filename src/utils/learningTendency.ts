/**
 * 「生徒の学習にどんな傾向があるか」の分析（純粋関数）。
 *
 * 入力は solve_sessions（解き方）と usage_sessions（使われ方）。新しく集めるデータは無く、
 * すでに集めている匿名の端末ID（install）ごとに「学習プロフィール」を作り、
 *   ・学習スタイルのタイプ分け（コツコツ型・じっくり型・迷い癖…）
 *   ・何が正答率と関係しているか（解説の読み方・選び直し・続けた日数…）
 *   ・続けた日数ごとの違い／伸びているか／自分比の得意・苦手形式／時間帯のクセ
 * をまとめる。単位は「人」ではなく「端末」（1人が複数端末、複数人が1端末のこともある）。
 *
 * ★言い切らない★ 解答が少ない端末は除き、件数が少ないものは出さない。関係は「因果」ではなく「傾向」。
 */
import type { SolveRow, UsageRow } from './solveStatsAnalytics';
import { OUTCOME_FORMAT_LABELS, type OutcomeFormatId } from './learningOutcomes';
import { buildCsvText } from './studySummaryCsv';
import type { BadgeTone } from './adminAnalytics';

export const MIN_ANSWERS = 20;
export const MIN_POPULATION = 8;

export interface TendencyFilter { range: 0 | 7 | 14 | 30; platform: 'all' | 'ios' | 'android' | 'web' }

const DAY_MS = 86_400_000;
const pad = (v: number) => String(v).padStart(2, '0');
const dayIdx = (d: string) => Math.floor(Date.parse(`${d}T00:00:00Z`) / DAY_MS);
const localDay = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);
const round1 = (v: number) => Math.round(v * 10) / 10;
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const sumPrefix = (m: Record<string, number> | undefined, p: string) => {
  let s = 0; if (!m) return 0;
  for (const [k, v] of Object.entries(m)) if (k.startsWith(p)) s += num(v);
  return s;
};
const median = (a: number[]) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const h = Math.floor(s.length / 2); return s.length % 2 ? s[h]! : (s[h - 1]! + s[h]!) / 2; };
const mean = (a: number[]) => (a.length ? a.reduce((t, x) => t + x, 0) / a.length : null);

/** 期間・端末の絞り込み（adminAnalytics と同じ条件） */
export function selectRows<T extends { day: string; install: string; platform?: string }>(rows: readonly T[], filter: TendencyFilter, now = Date.now()): T[] {
  const today = dayIdx(localDay(now));
  const from = filter.range > 0 ? today - filter.range + 1 : -Infinity;
  return rows.filter((r) => r && typeof r.install === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.day)
    && (filter.platform === 'all' || (r.platform || 'web') === filter.platform)
    && dayIdx(r.day) >= from && dayIdx(r.day) <= today);
}

export type DayPart = 'morning' | 'day' | 'evening' | 'night' | 'dawn';
export const DAY_PART_LABELS: Record<DayPart, string> = { morning: '朝型（5〜8時）', day: '日中型（9〜16時）', evening: '夕方型（17〜20時）', night: '夜型（21〜23時）', dawn: '深夜型（0〜4時）' };
const partOfHour = (h: number): DayPart => (h >= 5 && h <= 8 ? 'morning' : h >= 9 && h <= 16 ? 'day' : h >= 17 && h <= 20 ? 'evening' : h >= 21 ? 'night' : 'dawn');

export interface LearnerProfile {
  /** 端末ID（先頭だけ。CSVや画面ではこの短い形だけを使う） */
  id: string;
  answers: number; correct: number; accPct: number | null;
  /** 1問にかけた平均秒 */
  avgSec: number | null; timeoutPct: number | null;
  changesPer100: number | null;
  avgExplSec: number | null; explCount: number; explPer100: number | null;
  opened: number; donePct: number | null;
  listenPlays: number; replayPct: number | null;
  activeDays: number; sessions: number; avgSessionMin: number | null;
  habit: DayPart | 'mixed' | null;
  tags: string[];
}

export interface TagDef { id: string; label: string; desc: string; tone: BadgeTone }
export const TAGS: TagDef[] = [
  { id: 'steady', label: 'コツコツ型', desc: '4日以上、少しずつ来ている', tone: 'good' },
  { id: 'burst', label: '一気に型', desc: '1〜2日にまとめて解く（1日40問以上）', tone: 'info' },
  { id: 'careful', label: 'じっくり型', desc: '1問にかける時間が平均より長く、正答率は平均以上', tone: 'good' },
  { id: 'quick', label: 'サクサク型', desc: '1問にかける時間が平均より短い', tone: 'info' },
  { id: 'hasty', label: '急ぎすぎ型', desc: 'サクサクだが、正答率が平均より低い', tone: 'warn' },
  { id: 'wavering', label: '迷い癖', desc: '答えの選び直しが100問に8回以上', tone: 'warn' },
  { id: 'reviewer', label: '解説じっくり派', desc: '解説を平均15秒以上読んでいる', tone: 'good' },
  { id: 'skipper', label: '解説とばし派', desc: '解説を開いても平均4秒未満で閉じる', tone: 'warn' },
  { id: 'replayer', label: '聞き返し派', desc: 'リスニングの再生の4割以上が聞き返し', tone: 'info' },
  { id: 'quitter', label: '途中でやめがち', desc: '開いたセットの半分以下しか最後まで解いていない', tone: 'warn' },
  { id: 'timeout', label: '時間切れが多め', desc: '制限時間つきの問題の2割以上で時間切れ', tone: 'warn' },
];

export interface TagStat { tag: TagDef; count: number; sharePct: number | null; accPct: number | null; otherAccPct: number | null }
export interface CompareRow {
  id: string; label: string; unit: string; n: number;
  /** 順位相関（-1〜1）。件数が少ないときは null */
  rho: number | null; strength: 'strong' | 'weak' | 'none' | null; direction: 'up' | 'down' | null;
  lowLabel: string; highLabel: string; lowN: number; highN: number; lowAccPct: number | null; highAccPct: number | null; diffPt: number | null;
  median: number | null;
}
export interface TendencyReport {
  totalDevices: number; profiled: number; excluded: number;
  overallAccPct: number | null;
  profiles: LearnerProfile[];
  tags: TagStat[];
  compare: CompareRow[];
  continuity: Array<{ label: string; devices: number; accPct: number | null; avgAnswers: number | null }>;
  growth: { devices: number; up: number; flat: number; down: number; avgDeltaPt: number | null } | null;
  formatSelf: Array<{ format: string; label: string; devices: number; avgDiffPt: number }>;
  habits: Array<{ id: string; label: string; devices: number; accPct: number | null }>;
  cards: Array<{ tone: BadgeTone; title: string; text: string }>;
}

interface Acc { answers: number; correct: number }
const pooled = (ps: readonly LearnerProfile[]) => { let a = 0; let c = 0; for (const p of ps) { a += p.answers; c += p.correct; } return pct(c, a); };

/** 順位相関（同順位は平均順位） */
export function spearman(xs: readonly number[], ys: readonly number[]): number | null {
  const n = xs.length;
  if (n < MIN_POPULATION || n !== ys.length) return null;
  const rank = (v: readonly number[]) => {
    const idx = v.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
    const r = new Array<number>(v.length).fill(0);
    for (let i = 0; i < idx.length;) {
      let j = i; while (j + 1 < idx.length && idx[j + 1]![0] === idx[i]![0]) j += 1;
      const avg = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k]![1]] = avg;
      i = j + 1;
    }
    return r;
  };
  const rx = rank(xs); const ry = rank(ys);
  const mx = rx.reduce((t, x) => t + x, 0) / n; const my = ry.reduce((t, x) => t + x, 0) / n;
  let sxy = 0; let sxx = 0; let syy = 0;
  for (let i = 0; i < n; i++) { const dx = rx[i]! - mx; const dy = ry[i]! - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
  if (sxx === 0 || syy === 0) return null;
  return Math.round((sxy / Math.sqrt(sxx * syy)) * 100) / 100;
}

interface Raw {
  m: Record<string, number>; days: Set<string>; solveRows: SolveRow[]; usageSec: number; usageN: number; usageRows: number; partCount: Record<DayPart, number>;
}

export function buildLearningTendency(usageAll: readonly (UsageRow & { events?: unknown })[], solveAll: readonly SolveRow[], filter: TendencyFilter, opts: { now?: number } = {}): TendencyReport {
  const now = opts.now ?? Date.now();
  const U = selectRows(usageAll, filter, now); const S = selectRows(solveAll, filter, now);
  const raws = new Map<string, Raw>();
  const get = (id: string) => { let r = raws.get(id); if (!r) { r = { m: {}, days: new Set(), solveRows: [], usageSec: 0, usageN: 0, usageRows: 0, partCount: { morning: 0, day: 0, evening: 0, night: 0, dawn: 0 } }; raws.set(id, r); } return r; };
  for (const r of S) {
    const x = get(r.install); x.days.add(r.day); x.solveRows.push(r);
    for (const [k, v] of Object.entries(r.m || {})) x.m[k] = (x.m[k] || 0) + num(v);
    if (typeof r.at === 'number' && r.at > 0 && sumPrefix(r.m, 'a:') > 0) x.partCount[partOfHour(new Date(r.at + 9 * 3600_000).getUTCHours())] += 1;
  }
  for (const r of U) {
    const x = get(r.install); x.days.add(r.day); x.usageRows += 1;
    if (typeof r.durationSec === 'number') { x.usageSec += r.durationSec; x.usageN += 1; }
  }

  const all: LearnerProfile[] = [];
  const rawOf = new Map<LearnerProfile, Raw>();
  for (const [id, x] of raws) {
    const m = x.m;
    const answers = sumPrefix(m, 'a:'); const correct = sumPrefix(m, 'c:');
    const timedN = sumPrefix(m, 'p:'); const expN = sumPrefix(m, 'en:');
    const lp = num(m.lp); const lr = num(m.lr); const opened = sumPrefix(m, 'qo:');
    const partTotal = Object.values(x.partCount).reduce((t, v) => t + v, 0);
    let habit: LearnerProfile['habit'] = null;
    if (partTotal >= 3) {
      const [topPart, topN] = (Object.entries(x.partCount) as Array<[DayPart, number]>).sort((a, b) => b[1] - a[1])[0]!;
      habit = topN / partTotal >= 0.5 ? topPart : 'mixed';
    }
    const prof: LearnerProfile = {
      id: id.slice(0, 6), answers, correct, accPct: pct(correct, answers),
      avgSec: timedN > 0 ? round1(sumPrefix(m, 't:') / timedN) : null,
      timeoutPct: timedN > 0 ? pct(sumPrefix(m, 'to:'), timedN) : null,
      changesPer100: answers > 0 ? round1((sumPrefix(m, 'ch:') / answers) * 100) : null,
      avgExplSec: expN > 0 ? round1(sumPrefix(m, 'ex:') / expN) : null, explCount: expN,
      explPer100: answers > 0 ? round1((expN / answers) * 100) : null,
      opened, donePct: opened > 0 ? pct(sumPrefix(m, 'qd:'), opened) : null,
      listenPlays: lp + lr, replayPct: lp + lr > 0 ? pct(lr, lp + lr) : null,
      activeDays: x.days.size, sessions: x.solveRows.length + x.usageRows,
      avgSessionMin: x.usageN > 0 ? round1(x.usageSec / x.usageN / 60) : null,
      habit, tags: [],
    };
    all.push(prof); rawOf.set(prof, x);
  }
  const profiles = all.filter((p) => p.answers >= MIN_ANSWERS).sort((a, b) => b.answers - a.answers);
  const enough = profiles.length >= MIN_POPULATION;

  // タイプ分け
  const medSec = median(profiles.map((p) => p.avgSec).filter((v): v is number => v !== null));
  const medAcc = median(profiles.map((p) => p.accPct).filter((v): v is number => v !== null));
  for (const p of profiles) {
    const t = p.tags;
    if (p.activeDays >= 4) t.push('steady');
    if (p.activeDays <= 2 && p.answers / Math.max(1, p.activeDays) >= 40) t.push('burst');
    if (enough && medSec !== null && medAcc !== null && p.avgSec !== null && p.accPct !== null) {
      if (p.avgSec >= medSec * 1.3 && p.accPct >= medAcc) t.push('careful');
      if (p.avgSec <= medSec * 0.7) { t.push('quick'); if (p.accPct < medAcc - 3) t.push('hasty'); }
    }
    if (p.changesPer100 !== null && p.changesPer100 >= 8) t.push('wavering');
    if (p.explCount >= 5 && p.avgExplSec !== null) { if (p.avgExplSec >= 15) t.push('reviewer'); else if (p.avgExplSec < 4) t.push('skipper'); }
    if (p.listenPlays >= 5 && p.replayPct !== null && p.replayPct >= 40) t.push('replayer');
    if (p.opened >= 3 && p.donePct !== null && p.donePct <= 50) t.push('quitter');
    if (p.timeoutPct !== null && p.timeoutPct >= 20) t.push('timeout');
  }
  const tags: TagStat[] = TAGS.map((tag) => {
    const mem = profiles.filter((p) => p.tags.includes(tag.id)); const oth = profiles.filter((p) => !p.tags.includes(tag.id));
    return { tag, count: mem.length, sharePct: pct(mem.length, profiles.length), accPct: mem.length >= 3 ? pooled(mem) : null, otherAccPct: oth.length >= 3 ? pooled(oth) : null };
  }).filter((t) => t.count > 0).sort((a, b) => b.count - a.count);

  // 何が正答率と関係しているか
  const METRICS: Array<{ id: string; label: string; unit: string; get: (p: LearnerProfile) => number | null; lo: string; hi: string; minN?: number }> = [
    { id: 'sec', label: '1問にかける時間', unit: '秒', get: (p) => p.avgSec, lo: '短い人', hi: '長い人' },
    { id: 'change', label: '答えの選び直し', unit: '回/100問', get: (p) => p.changesPer100, lo: '少ない人', hi: '多い人' },
    { id: 'expl', label: '解説を読む長さ', unit: '秒', get: (p) => (p.explCount >= 5 ? p.avgExplSec : null), lo: '短い人', hi: '長い人' },
    { id: 'days', label: '来た日数', unit: '日', get: (p) => p.activeDays, lo: '少ない人', hi: '多い人' },
    { id: 'volume', label: '解いた問題数', unit: '問', get: (p) => p.answers, lo: '少ない人', hi: '多い人' },
    { id: 'replay', label: 'リスニングの聞き返し', unit: '%', get: (p) => (p.listenPlays >= 5 ? p.replayPct : null), lo: '少ない人', hi: '多い人' },
    { id: 'done', label: 'セットを最後まで解く割合', unit: '%', get: (p) => (p.opened >= 3 ? p.donePct : null), lo: '低い人', hi: '高い人' },
    { id: 'min', label: '1回の利用時間', unit: '分', get: (p) => p.avgSessionMin, lo: '短い人', hi: '長い人' },
  ];
  const compare: CompareRow[] = [];
  for (const mt of METRICS) {
    const rows = profiles.map((p) => ({ p, v: mt.get(p) })).filter((x): x is { p: LearnerProfile; v: number } => x.v !== null && x.p.accPct !== null);
    if (rows.length < MIN_POPULATION) continue;
    const med = median(rows.map((x) => x.v))!;
    const lo = rows.filter((x) => x.v < med).map((x) => x.p); const hi = rows.filter((x) => x.v > med).map((x) => x.p);
    const rho = spearman(rows.map((x) => x.v), rows.map((x) => x.p.accPct!));
    const loAcc = lo.length >= 3 ? pooled(lo) : null; const hiAcc = hi.length >= 3 ? pooled(hi) : null;
    const abs = rho === null ? null : Math.abs(rho);
    compare.push({
      id: mt.id, label: mt.label, unit: mt.unit, n: rows.length, rho,
      strength: abs === null ? null : abs >= 0.4 ? 'strong' : abs >= 0.2 ? 'weak' : 'none', direction: rho === null ? null : rho >= 0 ? 'up' : 'down',
      lowLabel: mt.lo, highLabel: mt.hi, lowN: lo.length, highN: hi.length, lowAccPct: loAcc, highAccPct: hiAcc,
      diffPt: loAcc !== null && hiAcc !== null ? hiAcc - loAcc : null, median: round1(med),
    });
  }
  compare.sort((a, b) => Math.abs(b.rho ?? 0) - Math.abs(a.rho ?? 0));

  // 続けた日数ごと
  const continuity = [{ label: '1日だけ', min: 1, max: 1 }, { label: '2〜3日', min: 2, max: 3 }, { label: '4日以上', min: 4, max: 9999 }].map((b) => {
    const g = profiles.filter((p) => p.activeDays >= b.min && p.activeDays <= b.max);
    return { label: b.label, devices: g.length, accPct: g.length >= 3 ? pooled(g) : null, avgAnswers: g.length ? Math.round(mean(g.map((p) => p.answers))!) : null };
  });

  // 伸びているか（解答の前半と後半の正答率）
  let growth: TendencyReport['growth'] = null;
  {
    const deltas: number[] = [];
    for (const p of profiles) {
      const full = rawOf.get(p);
      if (!full || p.answers < 40) continue;
      const rows = full.solveRows.filter((r) => sumPrefix(r.m, 'a:') > 0).sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : (a.at ?? 0) - (b.at ?? 0)));
      if (rows.length < 2) continue;
      const half = p.answers / 2; let cum = 0; const first: Acc = { answers: 0, correct: 0 }; const second: Acc = { answers: 0, correct: 0 };
      for (const r of rows) { const a = sumPrefix(r.m, 'a:'); const c = sumPrefix(r.m, 'c:'); const tgt = cum < half ? first : second; tgt.answers += a; tgt.correct += c; cum += a; }
      if (first.answers < 15 || second.answers < 15) continue;
      deltas.push((second.correct / second.answers - first.correct / first.answers) * 100);
    }
    if (deltas.length >= 5) growth = {
      devices: deltas.length, up: deltas.filter((d) => d >= 5).length, down: deltas.filter((d) => d <= -5).length, flat: deltas.filter((d) => d > -5 && d < 5).length,
      avgDeltaPt: round1(mean(deltas)!),
    };
  }

  // 自分比の得意・苦手な形式
  const fmtDiff = new Map<string, number[]>();
  for (const p of profiles) {
    const rw = rawOf.get(p);
    if (!rw || p.accPct === null) continue;
    const m = rw.m;
    for (const k of Object.keys(m)) {
      const mm = /^a:(.+)$/.exec(k); if (!mm) continue;
      const f = mm[1]!; const a = num(m[k]); if (a < 10) continue;
      const fa = (num(m[`c:${f}`]) / a) * 100; const arr = fmtDiff.get(f) || []; arr.push(fa - (p.correct / p.answers) * 100); fmtDiff.set(f, arr);
    }
  }
  const formatSelf = [...fmtDiff.entries()].filter(([, v]) => v.length >= 5)
    .map(([f, v]) => ({ format: f, label: OUTCOME_FORMAT_LABELS[f as OutcomeFormatId] || f, devices: v.length, avgDiffPt: round1(mean(v)!) }))
    .sort((a, b) => a.avgDiffPt - b.avgDiffPt);

  // 時間帯のクセ
  const habitIds: Array<DayPart | 'mixed'> = ['morning', 'day', 'evening', 'night', 'dawn', 'mixed'];
  const habits = habitIds.map((id) => {
    const g = profiles.filter((p) => p.habit === id);
    return { id, label: id === 'mixed' ? 'バラバラ' : DAY_PART_LABELS[id], devices: g.length, accPct: g.length >= 3 ? pooled(g) : null };
  }).filter((h) => h.devices > 0);

  const cards = buildCards({ profiles, enough, tags, compare, continuity, growth, formatSelf, habits });
  const totalDevices = raws.size;
  return { totalDevices, profiled: profiles.length, excluded: all.length - profiles.length, overallAccPct: pooled(profiles), profiles, tags, compare, continuity, growth, formatSelf, habits, cards };
}

function buildCards(x: Pick<TendencyReport, 'profiles' | 'tags' | 'compare' | 'continuity' | 'growth' | 'formatSelf' | 'habits'> & { enough: boolean }): TendencyReport['cards'] {
  const c: TendencyReport['cards'] = [];
  if (!x.enough) {
    c.push({ tone: 'muted', title: 'まだ傾向を言い切れる件数ではありません', text: `${MIN_ANSWERS}問以上解いた端末が ${x.profiles.length}台です（${MIN_POPULATION}台以上で分析します）。期間を「全部」にするか、データが貯まるのを待ってください。` });
    return c;
  }
  const top = x.tags.filter((t) => t.sharePct !== null && t.sharePct >= 20).slice(0, 3);
  if (top.length) c.push({ tone: 'info', title: `いちばん多いタイプは「${top[0]!.tag.label}」`, text: top.map((t) => `${t.tag.label} ${t.sharePct}%（${t.tag.desc}）`).join('、') + '。1台が複数のタイプに当てはまることがあります。' });
  for (const t of x.tags) {
    if (t.count >= 3 && t.accPct !== null && t.otherAccPct !== null && Math.abs(t.accPct - t.otherAccPct) >= 8 && (t.tag.tone === 'warn' || t.tag.tone === 'good')) {
      const lower = t.accPct < t.otherAccPct;
      c.push({ tone: lower ? 'warn' : 'good', title: `「${t.tag.label}」は正答率が${lower ? '低め' : '高め'}`, text: `${t.tag.label}の端末（${t.count}台）は ${t.accPct}%、それ以外は ${t.otherAccPct}%。${lower ? '声かけやヒントなど、手当ての対象になりそうです。' : 'この学び方を他の人にも勧められるかもしれません。'}` });
      if (c.length >= 5) break;
    }
  }
  const sig = x.compare.filter((r) => r.strength === 'strong' || (r.strength === 'weak' && r.diffPt !== null && Math.abs(r.diffPt) >= 6)).slice(0, 2);
  for (const r of sig) {
    const better = r.direction === 'up' ? r.highLabel : r.lowLabel;
    c.push({ tone: 'info', title: `「${r.label}」と正答率には関係がありそうです`, text: `${r.label}が${better}ほど正答率が高い傾向です${r.lowAccPct !== null && r.highAccPct !== null ? `（${r.lowLabel} ${r.lowAccPct}% ／ ${r.highLabel} ${r.highAccPct}%）` : ''}。ただし原因とは限りません（もともと得意な人がそうしているだけの可能性もあります）。` });
  }
  const one = x.continuity[0]!; const many = x.continuity[2]!;
  if (one.accPct !== null && many.accPct !== null && one.devices >= 3 && many.devices >= 3) {
    const d = many.accPct - one.accPct;
    if (Math.abs(d) >= 5) c.push({ tone: d > 0 ? 'good' : 'info', title: d > 0 ? '続けている人ほど正答率が高めです' : '続けている人の正答率は高くありません', text: `4日以上来た端末 ${many.accPct}%（${many.devices}台）／ 1日だけ ${one.accPct}%（${one.devices}台）。` });
  }
  if (x.growth) {
    const g = x.growth;
    c.push({ tone: g.avgDeltaPt !== null && g.avgDeltaPt >= 2 ? 'good' : g.avgDeltaPt !== null && g.avgDeltaPt <= -2 ? 'warn' : 'info', title: '正答率は伸びているか', text: `${g.devices}台のうち、後半の正答率が前半より5pt以上上がったのは ${g.up}台、下がったのは ${g.down}台（平均 ${g.avgDeltaPt! >= 0 ? '+' : ''}${g.avgDeltaPt}pt）。` });
  }
  if (x.formatSelf.length >= 2) {
    const weak = x.formatSelf[0]!; const strong = x.formatSelf[x.formatSelf.length - 1]!;
    if (weak.avgDiffPt <= -5) c.push({ tone: 'warn', title: `自分の平均より落ちやすい形式：${weak.label}`, text: `${weak.devices}台の平均で、その人の全体の正答率より ${Math.abs(weak.avgDiffPt)}pt 低い。${strong.avgDiffPt >= 5 ? `逆に「${strong.label}」は ${strong.avgDiffPt}pt 高い。` : ''}` });
  }
  const hb = x.habits.filter((h) => h.id !== 'mixed').sort((a, b) => b.devices - a.devices)[0];
  if (hb && hb.devices >= 3) c.push({ tone: 'info', title: `学ぶ時間帯は「${hb.label}」が最多`, text: `${hb.devices}台が決まって${hb.label.split('（')[0]}に使っています${hb.accPct !== null ? `（その正答率 ${hb.accPct}%）` : ''}。` });
  if (c.length === 0) c.push({ tone: 'muted', title: 'はっきりした傾向はまだ出ていません', text: '差が小さい、または件数が少ないため、言い切れる傾向は見つかりませんでした。' });
  return c;
}

export function buildTendencyCsv(r: TendencyReport, withBom = true): string {
  const label = (id: string) => TAGS.find((t) => t.id === id)?.label || id;
  return buildCsvText(
    ['端末(先頭6文字)', '解答数', '正答率(%)', '平均秒/問', '時間切れ(%)', '選び直し/100問', '解説の平均秒', '聞き返し(%)', '完走率(%)', '来た日数', '1回の利用(分)', '学ぶ時間帯', 'タイプ'],
    r.profiles.map((p) => [p.id, p.answers, p.accPct ?? '', p.avgSec ?? '', p.timeoutPct ?? '', p.changesPer100 ?? '', p.avgExplSec ?? '', p.replayPct ?? '', p.donePct ?? '', p.activeDays, p.avgSessionMin ?? '',
      p.habit === null ? '' : p.habit === 'mixed' ? 'バラバラ' : DAY_PART_LABELS[p.habit], p.tags.map(label).join(' / ')]),
    withBom,
  );
}
