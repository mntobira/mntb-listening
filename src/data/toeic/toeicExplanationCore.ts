/** TOEIC 各Partで共有する解説の型と、根拠マーカーの位置計算。 */
import type { ToeicCue } from './toeicPart5NoteTypes';

export interface ToeicChoiceNote {
  mark: string;
  text: string;
  correct: boolean;
  /** 不正解の選択肢が合わない理由（正解の選択肢は空） */
  reason: string;
}

export interface ToeicExplanation {
  /** 問題文（空所は ______ のまま） */
  sentence: string;
  /** 空所を埋めた完成文 */
  completed: string;
  /** 正解の理由 */
  why: string;
  choices: ToeicChoiceNote[];
  /** 和訳 */
  translation: string;
  /** 重要語句 */
  keywords: { en: string; ja: string }[];
  /** 分野（結果画面の集計と同じラベル） */
  skill: string;
  /** 小分類（例：名詞・時制）。分野タグに添える */
  subType: string;
  /** 着眼点・ポイント・TOEICでのコツ（任意。空なら画面に出さない） */
  hint: string;
  rule: string;
  tip: string;
  /** 手がかり（問題文と正解の理由の両方で位置が分かったものだけ。番号は1から） */
  cues: ResolvedCue[];
  /** Part 7 だけ：設問文（英語）。sentence には根拠の英文が入る */
  prompt?: string;
}

export interface ResolvedCue {
  n: number;
  phrase: string;
  /** 問題文（空所 ______ のまま）の中の位置 */
  start: number;
  /** 正解の理由の中で対応する語句と、その位置（最初に出てくるところ） */
  anchor: string;
  whyStart: number;
}

export const TOEIC_BLANK = '______';

/** text の中で phrase が occurrence 回目に出てくる位置（無ければ -1） */
export function nthIndexOf(text: string, phrase: string, occurrence: number): number {
  let from = 0;
  let at = -1;
  for (let k = 0; k < Math.max(1, occurrence); k += 1) {
    at = text.indexOf(phrase, from);
    if (at < 0) return -1;
    from = at + phrase.length;
  }
  return at;
}

/**
 * 手がかりを問題文・正解の理由の中の位置に直す。
 * 次のどれかに当たるものは捨てる（画面では引かない。検証スクリプトでは失敗にする）
 *   ・問題文に無い／空所にかかる／他の手がかりと重なる
 *   ・正解の理由に対応する語句（w。省略時は p）が無い／理由の中で他の手がかりと重なる
 *     （理由で述べた根拠と対応しないマーカーは引かない）
 */
export function resolveCues(sentence: string, why: string, cues: readonly ToeicCue[] | undefined): ResolvedCue[] {
  const blankAt = sentence.indexOf(TOEIC_BLANK);
  const out: ResolvedCue[] = [];
  for (const cue of cues || []) {
    const phrase = cue?.p || '';
    const occ = cue?.o ?? 1;
    const anchor = cue?.w || phrase;
    if (!phrase.trim() || !anchor.trim()) continue;
    const start = nthIndexOf(sentence, phrase, occ);
    if (start < 0) continue;
    const end = start + phrase.length;
    if (blankAt >= 0 && start < blankAt + TOEIC_BLANK.length && end > blankAt) continue;
    if (out.some((c) => start < c.start + c.phrase.length && end > c.start)) continue;
    const whyStart = why.indexOf(anchor);
    if (whyStart < 0) continue;
    if (out.some((c) => whyStart < c.whyStart + c.anchor.length && whyStart + anchor.length > c.whyStart)) continue;
    out.push({ n: out.length + 1, phrase, start, anchor, whyStart });
  }
  return out;
}

/** 文を「ふつうの文字」と「手がかり（番号つき）」に分ける */
export interface MarkedPiece { text: string; cue?: number }
export function splitByMarks(text: string, marks: readonly { start: number; length: number; n: number }[]): MarkedPiece[] {
  const sorted = marks.filter((m) => m.start >= 0 && m.start + m.length <= text.length).slice().sort((a, b) => a.start - b.start);
  const out: MarkedPiece[] = [];
  let pos = 0;
  for (const m of sorted) {
    if (m.start < pos) continue;
    if (m.start > pos) out.push({ text: text.slice(pos, m.start) });
    out.push({ text: text.slice(m.start, m.start + m.length), cue: m.n });
    pos = m.start + m.length;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}

/** 問題文の中の手がかりの位置を、空所に答えを入れた完成文の中の位置に直す */
export function cueMarksInCompleted(sentence: string, answer: string, cues: readonly ResolvedCue[]) {
  const blankAt = sentence.indexOf(TOEIC_BLANK);
  const shift = answer.length - TOEIC_BLANK.length;
  return cues.map((c) => ({ start: blankAt >= 0 && c.start > blankAt ? c.start + shift : c.start, length: c.phrase.length, n: c.n }));
}

/** 正解の理由の中の手がかりの位置 */
export function cueMarksInWhy(cues: readonly ResolvedCue[]) {
  return cues.map((c) => ({ start: c.whyStart, length: c.anchor.length, n: c.n }));
}
