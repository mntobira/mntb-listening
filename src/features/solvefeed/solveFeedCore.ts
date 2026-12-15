/**
 * ===================================================================
 * 満点タイムライン（フレンドが「どの問題で満点を取ったか」を流す）— 中身の計算だけ（Firebase を使わない）
 * ===================================================================
 * ■ 何を流すか（3種類。どれも「1件ずつまとめて」書く＝Firestore の書き込みを増やさない）
 *   perfect … 「回（1セット）を解いて、全問正解だった」ときの1件だけ。1問ごと・満点でないときは書かない
 *             （ルールでも correct == total を要求して二重に縛る）。
 *   title   … 称号（バッジ）を手に入れたとき。1つの称号につき1件（作るだけ・上書きしない）。
 *   study   … 今日の勉強時間。15分たまるごと（15・30・45…分）に1回。1日1件を上書きし、日付が変わると新しい件
 *             ＝毎日リセット（昨日の分は画面に出さない）。
 *
 * ■ 保存先（Firestore）
 *   perfect: solve_feed/{uid}_{回のハッシュ} = { uid, nickname, unit, round, correct, total, at }
 *            同じ回で満点をもう一度取ると同じ文書を上書き（＝最新の時刻にして上へ）。履歴が無限に増えない。
 *   title:   solve_feed/{uid}_t{称号のハッシュ} = { uid, nickname, kind:'title', label, at }
 *   study:   solve_feed/{uid}_s{YYYYMMDD} = { uid, nickname, kind:'study', day, minutes, at }
 *
 * ■ だれが読めるか … 本人とそのフレンドだけ（firestore.rules）。共有は本人がオンにするまで書かない（初期はオフ）。
 */

export const SOLVE_FEED = 'solve_feed';
/** 1つのクエリで読む件数（画面に出すのもこの件数まで） */
export const FEED_LIMIT = 20;
/** 1投稿者につき友人文書と公開プロフィールを検査するため、ルールのアクセス呼び出し上限内に収める */
export const IN_CHUNK = 4;
/** 友人90人＋自分1人を購読できる上限（4×23＝92 UID） */
export const MAX_GROUPS = 23;
export const UNIT_MAX = 40;
export const ROUND_MAX = 24;
export const NAME_MAX = 24;

export type FeedKind = 'perfect' | 'title' | 'study';
/** 勉強時間を流す間隔（分）。ルールの `minutes % 15 == 0` と同じ */
export const STUDY_STEP_MIN = 15;
/** 1日に流せる上限（分）。ルールの 720 と同じ（12時間） */
export const STUDY_MAX_MIN = 720;
export const LABEL_MAX = 30;

export interface SolveEvent {
  id: string; uid: string; nickname: string;
  /** 古い文書（kind なし）は perfect */
  kind: FeedKind;
  /** perfect のとき：単元・回・点。title / study のときは空と 0 */
  unit: string; round: string; correct: number; total: number; at: number;
  /** title のとき：称号の名前 */
  label?: string;
  /** study のとき：その日（YYYYMMDD）の勉強時間（分・15分きざみ） */
  day?: string; minutes?: number;
}

/** 文字列 → 英小文字と数字だけの短いハッシュ（文書ID用）。同じ入力なら必ず同じ */
function hash36(s: string, seed: number): string {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h.toString(36);
}

/** 文書ID：自分のuid＋回のハッシュ（ルールの `uid_[a-z0-9]{1,20}` に合う） */
export function solveEventId(uid: string, chapterId: string, roundKey: string): string {
  const key = `${chapterId}|${roundKey}`;
  return `${uid}_${hash36(key, 2166136261)}${hash36(key, 5381)}`.slice(0, uid.length + 1 + 20);
}

/** 称号の文書ID：自分のuid＋「t」＋称号IDのハッシュ（ルールの `uid_t[a-z0-9]{1,19}` に合う） */
export function titleEventId(uid: string, badgeId: string): string {
  return `${uid}_t${hash36(badgeId, 2166136261)}${hash36(badgeId, 5381)}`.slice(0, uid.length + 2 + 19);
}

/** 勉強時間の文書ID：自分のuid＋「s」＋日付（YYYYMMDD）。日付が変わると別の文書＝毎日リセット */
export function studyEventId(uid: string, day: string): string {
  return `${uid}_s${day}`;
}

/** 端末の日付 → 'YYYYMMDD'（ルールの `[0-9]{8}`） */
export function dayKeyOf(time: number): string {
  const d = new Date(time);
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}

const oneLine = (s: string) => (s || '').replace(/[\r\n]+/g, ' ').trim();
/** ルールと同じ形の連絡先チェック（URL・@・7けた以上の数字） */
export const looksLikeContact = (s: string) => /https?:|www\.|@|＠|[0-9０-９]{7,}/i.test(s);

/** 「第3回 短い対話の内容一致（易しめ）」→「第3回」。取れなければ位置から「第N回」 */
export function roundLabelOf(category: string | undefined, indexFallback: number): string {
  const m = /^\s*第\s*([0-9０-９]+)\s*回/.exec(category || '');
  if (m) return `第${m[1].replace(/[０-９]/g, (c) => String(c.charCodeAt(0) - 0xff10))}回`;
  return `第${indexFallback + 1}回`;
}

export interface PerfectInput {
  /** 単元名（例：第3問） */
  unit: string;
  /** 1つの回だけを解いたときの回ラベル。単元まるごとのときは null */
  round: string | null;
  correct: number;
  total: number;
}

/** 満点のときだけ、書く中身を返す（満点でなければ null＝何も書かない） */
export function buildPerfectEvent(i: PerfectInput): { unit: string; round: string; correct: number; total: number } | null {
  if (!Number.isInteger(i.correct) || !Number.isInteger(i.total)) return null;
  if (i.total < 1 || i.total > 200 || i.correct !== i.total) return null;
  const unit = oneLine(i.unit).slice(0, UNIT_MAX);
  const round = oneLine(i.round ?? '全部の回').slice(0, ROUND_MAX);
  if (!unit || looksLikeContact(unit) || looksLikeContact(round)) return null;
  return { unit, round, correct: i.correct, total: i.total };
}

/** 称号を流す中身（連絡先っぽい・空なら null） */
export function buildTitleEvent(label: string): { label: string } | null {
  const l = oneLine(label).slice(0, LABEL_MAX);
  if (!l || looksLikeContact(l)) return null;
  return { label: l };
}

/**
 * 今日の勉強時間（秒）のうち、まだ流していない「15分の区切り」があればその分数（15の倍数）を返す。
 * lastPostedMin はこの日にすでに流した分数（0なら未）。区切りに届いていない・もう流した → null。
 */
export function studyMilestone(todaySeconds: number, lastPostedMin: number): number | null {
  if (!Number.isFinite(todaySeconds) || todaySeconds < 0) return null;
  const step = Math.min(STUDY_MAX_MIN, Math.floor(todaySeconds / 60 / STUDY_STEP_MIN) * STUDY_STEP_MIN);
  return step >= STUDY_STEP_MIN && step > Math.max(0, lastPostedMin) ? step : null;
}

/** 75 → 「1時間15分」、45 → 「45分」、120 → 「2時間」 */
export function minutesLabelJa(min: number): string {
  const m = Math.max(0, Math.floor(min));
  const h = Math.floor(m / 60);
  if (h === 0) return `${m}分`;
  return m % 60 ? `${h}時間${m % 60}分` : `${h}時間`;
}

/** 画面に出してよいか：勉強時間は「今日」の分だけ（昨日までの分は出さない＝毎日リセット） */
export function isFeedEventShown(e: SolveEvent, todayKey: string): boolean {
  return e.kind !== 'study' || e.day === todayKey;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';
const millis = (v: unknown) => (v && typeof (v as { toMillis?: unknown }).toMillis === 'function' ? (v as { toMillis: () => number }).toMillis() : 0);

/** Firestore から読んだままの値 → 表示用。形が違えば null（読み捨てる） */
export function parseSolveEvent(id: string, v: unknown): SolveEvent | null {
  if (!isObj(v) || typeof v.uid !== 'string' || typeof v.nickname !== 'string') return null;
  const at = millis(v.at);
  if (!at) return null;
  const base = { id, uid: v.uid, nickname: v.nickname.slice(0, NAME_MAX), at };
  if (v.kind === 'title') {
    if (typeof v.label !== 'string' || !v.label) return null;
    return { ...base, kind: 'title', unit: '', round: '', correct: 0, total: 0, label: v.label.slice(0, LABEL_MAX) };
  }
  if (v.kind === 'study') {
    if (typeof v.day !== 'string' || !/^\d{8}$/.test(v.day) || typeof v.minutes !== 'number') return null;
    const minutes = Math.floor(v.minutes);
    if (minutes < STUDY_STEP_MIN || minutes > STUDY_MAX_MIN) return null;
    return { ...base, kind: 'study', unit: '', round: '', correct: 0, total: 0, day: v.day, minutes };
  }
  if (v.kind !== undefined && v.kind !== 'perfect') return null;
  if (typeof v.unit !== 'string' || typeof v.round !== 'string') return null;
  if (typeof v.correct !== 'number' || typeof v.total !== 'number' || v.total < 1 || v.correct !== v.total) return null;
  return { ...base, kind: 'perfect', unit: v.unit.slice(0, UNIT_MAX), round: v.round.slice(0, ROUND_MAX), correct: Math.floor(v.correct), total: Math.floor(v.total) };
}

/** 組ごとに読んだ結果を、新しい順の1本にまとめる（重複はIDで除く） */
export function mergeEvents(groups: readonly (readonly SolveEvent[])[], limit = FEED_LIMIT): SolveEvent[] {
  const by = new Map<string, SolveEvent>();
  for (const g of groups) for (const e of g) by.set(e.id, e);
  return [...by.values()].sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1)).slice(0, limit);
}

/** uid をFirestoreルールの参照上限を守る小組に（重複・空は除く。組の数は MAX_GROUPS まで） */
export function chunkUids(uids: readonly string[]): string[][] {
  const ids = [...new Set(uids)].filter(Boolean);
  const out: string[][] = [];
  for (let i = 0; i < ids.length && out.length < MAX_GROUPS; i += IN_CHUNK) out.push(ids.slice(i, i + IN_CHUNK));
  return out;
}

/** 「たった今／3分前／2時間前／昨日／5日前」 */
export function timeAgoJa(at: number, now: number): string {
  const s = Math.max(0, Math.floor((now - at) / 1000));
  if (s < 60) return 'たった今';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}分前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}時間前`;
  const d = Math.floor(h / 24);
  return d === 1 ? '昨日' : `${d}日前`;
}
