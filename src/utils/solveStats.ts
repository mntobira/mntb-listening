/**
 * ===================================================================
 * 「解き方」の記録（2026-12-19）  solve_sessions
 * ===================================================================
 *
 * ■ 何が分かるようになるか（運営だけが見られる・匿名）
 *   ・形式ごと（リスニング短文／会話・講義／文法／単語／読解／TOEIC…）の解いた数・正答率・1問あたりの時間・時間切れ
 *   ・モード配分（演習／ミニテスト／対戦／読解／単語）
 *   ・問題ごとの正答率・かかった時間・よく選ばれた間違いの選択肢（難問ランキング）
 *   ・始めた／最後まで解いた／途中でやめた（離脱）
 *   ・リスニング：音源を再生した回数・聞き返した回数・スクリプトを開いた回数・5秒戻しの回数
 *   ・答えを選び直した回数、解説を開いていた秒数（形式別）
 *
 * ■ 集め方
 *   analytics.ts（使われ方の記録）と同じタイミング（閉じる／裏に回す）で、端末の中で数えた結果を1件だけ送る。
 *   solve_sessions/{自動ID} { day, platform, appVersion, install, signedIn, m{名前:数}, qn{問題:数}, qok, qt, qw, createdAt }
 *   ・uid・名前・メール・入力した文章は送らない。install は analytics.ts と同じ「端末のランダムID」
 *   ・選んだ選択肢は「A〜Z・数字3文字以内」のときだけ数える（自由記述の中身は絶対に送らない）
 *   ・設定 → 「使われ方の記録」をオフにすると何も数えない・送らない（analytics.ts と同じスイッチ）
 */
import { addDoc, collection, serverTimestamp } from './firestoreMetered';
import { auth, db, FIREBASE_CONFIGURED, USE_EMULATORS } from '../firebase';
import { analyticsEnabled, getInstallId, onUsageFlush } from './analytics';
import { getAppPlatform } from '../native/platform';
import { measuredVersion } from './measureRev';

export const SOLVE_COLLECTION = 'solve_sessions';
/** 1件に持てる種類の上限（firestore.rules と同じ） */
export const SOLVE_M_MAX = 150;
export const SOLVE_Q_MAX = 40;
const KEY_RE = /^[A-Za-z0-9_\-:]{1,60}$/;

export type SolveMode = 'mini_test' | 'practice' | 'battle' | 'reading' | 'vocab';
export type ListenKind = 'play' | 'replay' | 'script' | 'seekback';

interface SolveSession {
  m: Record<string, number>;
  qn: Record<string, number>;
  qok: Record<string, number>;
  qt: Record<string, number>;
  qw: Record<string, number>;
  startedAt: number;
}

function fresh(): SolveSession {
  return { m: {}, qn: {}, qok: {}, qt: {}, qw: {}, startedAt: Date.now() };
}
let sess = fresh();

function bump(map: Record<string, number>, key: string, by: number, max: number) {
  if (!KEY_RE.test(key) || !Number.isFinite(by)) return;
  if (!(key in map) && Object.keys(map).length >= max) return;
  map[key] = Math.min(1_000_000, Math.round((map[key] || 0) + by));
}
const bm = (key: string, by = 1) => {
  // 日付は「最初に数えた時」。前回送った時刻のままにすると、翌日に解いた分が前日になる
  if (Object.keys(sess.m).length === 0) sess.startedAt = Date.now();
  bump(sess.m, key, by, SOLVE_M_MAX);
};

/** 選んだ選択肢を短い記号にする（①→1、(B)→B）。自由記述は null（絶対に数えない） */
export function choiceCode(raw: unknown): string | null {
  const s = String(raw ?? '').trim();
  const circled = s.length === 1 ? '①②③④⑤⑥⑦⑧⑨⑩'.indexOf(s) : -1;
  if (circled >= 0) return String(circled + 1);
  const mark = /^\(([A-Za-z])\)$/.exec(s);
  if (mark) return mark[1]!;
  return /^[A-Za-z0-9]{1,3}$/.test(s) ? s : null;
}

/** 問題のキー（大問ID など。使えない文字は _ に置き換える） */
export function solveKey(...parts: Array<string | number>): string {
  return parts.map((p) => String(p).replace(/[^A-Za-z0-9_\-]/g, '_')).join('__').slice(0, 60);
}

export interface SolveInput {
  mode: SolveMode;
  /** classifyOutcomeFormat の結果（listening_short など） */
  format: string;
  /** 問題のキー（solveKey で作る）。無ければ形式別の集計だけ */
  qkey?: string;
  /** 採点した小問の数 */
  answered: number;
  correct: number;
  /** その問題にかけた秒数（分からなければ省略） */
  timeSec?: number;
  timedOut?: boolean;
  /** 間違えた小問と選んだ選択肢（短い英数字だけ数える） */
  wrong?: Array<{ sub: string; ans: string }>;
}

/** 1回の採点（大問または1問）を数える */
export function recordSolve(p: SolveInput): void {
  if (!analyticsEnabled() || p.answered <= 0) return;
  try {
    const f = p.format.replace(/[^a-z0-9_]/g, '').slice(0, 20) || 'other';
    bm(`a:${f}`, p.answered);
    bm(`c:${f}`, p.correct);
    bm(`ma:${p.mode}`, p.answered);
    bm(`mc:${p.mode}`, p.correct);
    const t = typeof p.timeSec === 'number' && Number.isFinite(p.timeSec) ? Math.min(600, Math.max(0, Math.round(p.timeSec))) : null;
    // p・to は小問の数で数える（1ページに何問あっても「1問あたり」になる）
    if (t !== null) { bm(`t:${f}`, t); bm(`p:${f}`, p.answered); }
    if (p.timedOut) bm(`to:${f}`, p.answered);
    if (p.qkey) {
      bump(sess.qn, p.qkey, p.answered, SOLVE_Q_MAX);
      bump(sess.qok, p.qkey, p.correct, SOLVE_Q_MAX);
      if (t !== null) bump(sess.qt, p.qkey, t, SOLVE_Q_MAX);
      for (const w of p.wrong || []) {
        const ans = choiceCode(w.ans);
        if (ans === null) continue;
        bump(sess.qw, `${p.qkey}__${solveKey(w.sub)}__${ans}`, 1, SOLVE_Q_MAX);
      }
    }
  } catch { /* 数えられなくても学習は止めない */ }
}

/** 単元（演習）を開いた／最後まで解いた／途中でやめた */
export function recordQuizLifecycle(kind: 'open' | 'done' | 'quit', format: string): void {
  if (!analyticsEnabled()) return;
  const f = format.replace(/[^a-z0-9_]/g, '').slice(0, 20) || 'other';
  bm(`${kind === 'open' ? 'qo' : kind === 'done' ? 'qd' : 'qq'}:${f}`);
}

/** リスニングの聞き方。practice＝解いている最中、review＝解説で聞き返す */
export function recordListen(kind: ListenKind, review: boolean): void {
  if (!analyticsEnabled()) return;
  const code = { play: 'lp', replay: 'lr', script: 'ls', seekback: 'lb' }[kind];
  bm(`${code}${review ? 'v' : ''}`);
}

/** 答えを選び直した（選択済みの別の選択肢に変えた）回数。形式別 */
export function recordAnswerChange(format: string): void {
  if (!analyticsEnabled()) return;
  bm(`ch:${format.replace(/[^a-z0-9_]/g, '').slice(0, 20) || 'other'}`);
}

/** 解説を開いていた秒数（1回の表示。放置で膨らまないよう 300 秒まで）。形式別 */
export function recordExplanationRead(format: string, sec: number): void {
  if (!analyticsEnabled() || !Number.isFinite(sec) || sec < 1) return;
  const f = format.replace(/[^a-z0-9_]/g, '').slice(0, 20) || 'other';
  bm(`ex:${f}`, Math.min(300, Math.round(sec)));
  bm(`en:${f}`);
}

export interface SolveSummary {
  day: string; platform: string; appVersion: string; install: string; signedIn: boolean;
  m: Record<string, number>; qn: Record<string, number>; qok: Record<string, number>; qt: Record<string, number>; qw: Record<string, number>;
}

const pad = (n: number) => String(n).padStart(2, '0');
function dayKey(ms: number) { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }

/** 送る形にまとめる（数えたものが無ければ null） */
export function buildSolveSummary(): SolveSummary | null {
  if (Object.keys(sess.m).length === 0) return null;
  return {
    day: dayKey(sess.startedAt),
    platform: getAppPlatform(),
    appVersion: measuredVersion(import.meta.env?.VITE_APP_VERSION),
    install: getInstallId(),
    signedIn: Boolean(auth.currentUser),
    m: { ...sess.m }, qn: { ...sess.qn }, qok: { ...sess.qok }, qt: { ...sess.qt }, qw: { ...sess.qw },
  };
}

export async function flushSolve(): Promise<boolean> {
  if (!analyticsEnabled() || (!FIREBASE_CONFIGURED && !USE_EMULATORS)) { sess = fresh(); return false; }
  const summary = buildSolveSummary();
  sess = fresh();
  if (!summary) return false;
  try {
    await addDoc(collection(db, SOLVE_COLLECTION), { ...summary, createdAt: serverTimestamp() });
    return true;
  } catch { return false; } // 送れなくても利用は止めない（記録は捨てる）
}

// 使われ方の記録を送るとき（閉じる／裏に回す）に一緒に送る
onUsageFlush(flushSolve);

/** テスト用 */
export function __resetSolveForTest() { sess = fresh(); }
