/**
 * ===================================================================
 * 満点タイムライン（フレンドが「どの問題で満点を取ったか」を流す）— 中身の計算だけ（Firebase を使わない）
 * ===================================================================
 * ■ 何を流すか
 *   「回（1セット）を解いて、全問正解だった」ときの1件だけ。1問ごと・満点でないときは書かない
 *   （Firestore の書き込みを減らすため。ルールでも correct == total を要求して二重に縛る）。
 *
 * ■ 保存先（Firestore）
 *   solve_feed/{uid}_{回のハッシュ} = { uid, nickname, unit, round, correct, total, at }
 *   同じ回で満点をもう一度取ると同じ文書を上書き（＝最新の時刻にして上へ）。履歴が無限に増えない。
 *
 * ■ だれが読めるか … 本人とそのフレンドだけ（firestore.rules）。共有は本人がオンにするまで書かない（初期はオフ）。
 */

export const SOLVE_FEED = 'solve_feed';
/** 1つのクエリで読む件数（画面に出すのもこの件数まで） */
export const FEED_LIMIT = 20;
/** Firestore の `in` は30件まで。フレンドが多い人は組に分ける */
export const IN_CHUNK = 30;
/** 組の上限（読み取りが際限なく増えないように。30×3＝90人ぶん） */
export const MAX_GROUPS = 3;
export const UNIT_MAX = 40;
export const ROUND_MAX = 24;
export const NAME_MAX = 24;

export interface SolveEvent {
  id: string; uid: string; nickname: string; unit: string; round: string; correct: number; total: number; at: number;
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

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';
const millis = (v: unknown) => (v && typeof (v as { toMillis?: unknown }).toMillis === 'function' ? (v as { toMillis: () => number }).toMillis() : 0);

/** Firestore から読んだままの値 → 表示用。形が違えば null（読み捨てる） */
export function parseSolveEvent(id: string, v: unknown): SolveEvent | null {
  if (!isObj(v) || typeof v.uid !== 'string' || typeof v.nickname !== 'string' || typeof v.unit !== 'string' || typeof v.round !== 'string') return null;
  if (typeof v.correct !== 'number' || typeof v.total !== 'number' || v.total < 1 || v.correct !== v.total) return null;
  const at = millis(v.at);
  if (!at) return null;
  return {
    id, uid: v.uid, nickname: v.nickname.slice(0, NAME_MAX), unit: v.unit.slice(0, UNIT_MAX), round: v.round.slice(0, ROUND_MAX),
    correct: Math.floor(v.correct), total: Math.floor(v.total), at,
  };
}

/** 組ごとに読んだ結果を、新しい順の1本にまとめる（重複はIDで除く） */
export function mergeEvents(groups: readonly (readonly SolveEvent[])[], limit = FEED_LIMIT): SolveEvent[] {
  const by = new Map<string, SolveEvent>();
  for (const g of groups) for (const e of g) by.set(e.id, e);
  return [...by.values()].sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1)).slice(0, limit);
}

/** uid を30人ずつの組に（重複・空は除く。組の数は MAX_GROUPS まで） */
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
