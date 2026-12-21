/**
 * TOEIC® L&R リスニング（Part 1〜4）のページ分割・解説引き当て・音声トラック案内（2026-12-21）
 *
 * toeicPageModel.ts を肥大化させないため、リスニング固有の計算をこのモジュールに分ける。
 *
 * ■ 単元は Part ごと（tp1_1 / tp2_1 / tp3_1 / tp4_1）。ページ割り：
 *   ・Part 1 写真描写 6問 → 3問ずつ2ページ（各問に写真1枚）
 *   ・Part 2 応答問題 6問 → 3問ずつ2ページ
 *   ・Part 3 会話問題 3問 → 1ページ（対話1本＋3問）
 *   ・Part 4 説明文問題 3問 → 1ページ（トーク1本＋3問）
 */
import type { SubQuestion } from '../../types/curriculum';
import { TOEIC_MARKS } from './toeicPart5Kit';
import {
  buildP2SpeechTurns,
  p2AnswerPositions,
  placeP2Choices,
  placeTalkChoices,
  talkAnswerPositions,
  TOEIC_LISTENING_CHAPTER_IDS,
  TOEIC_P2_MARKS,
  toeicListeningTrackId,
  type ToeicListeningPart,
  type ToeicListeningRoundData,
  type ToeicP2Item,
  type ToeicP3Set,
  type ToeicP4Set,
  type ToeicTalkQ,
} from './toeicListeningKit';
import { TOEIC_LISTENING_ROUNDS } from './toeicListeningRounds';
import {
  buildP1SpeechTurns,
  p1AnswerPositions,
  placeP1Choices,
  toeicP1PhotoUrl,
  type ToeicP1Item,
} from './toeicPart1Kit';
import { TOEIC_P1_ROUNDS } from './toeicPart1Rounds';
import { resolveCues, type ToeicExplanation } from '../../components/toeic/toeicPageModel';

export const TOEIC_LISTENING_PER_PAGE = 3;

const LISTENING_SUB_ID = /^q_tp([1-4])_1_r(\d+)_(\d+)$/;
/** Part ごとの問数 */
const QUESTIONS_PER_PART: Readonly<Record<ToeicListeningPart, number>> = { 1: 6, 2: 6, 3: 3, 4: 3 };

export type ToeicListeningPartKind = 'p1' | 'p2' | 'p3' | 'p4';

export interface LocatedToeicListening {
  part: ToeicListeningPart;
  round: number;
  /** Part の中の通し番号（0始まり。Part 1・2 は 0〜5、Part 3・4 は 0〜2） */
  index: number;
  /** ページグループ（3問ごとに 0, 1） */
  pageGroup: number;
  kind: ToeicListeningPartKind;
}

export function isToeicListeningChapter(chapterId: string | undefined | null): boolean {
  return Object.values(TOEIC_LISTENING_CHAPTER_IDS).includes(String(chapterId || ''));
}

/** Part 番号（リスニングの単元でなければ null） */
export function toeicListeningPartOfChapter(chapterId: string | undefined | null): ToeicListeningPart | null {
  const hit = (Object.entries(TOEIC_LISTENING_CHAPTER_IDS) as [string, string][]).find(([, id]) => id === chapterId);
  return hit ? (Number(hit[0]) as ToeicListeningPart) : null;
}

export function locateToeicListening(subId: string | undefined | null): LocatedToeicListening | null {
  const m = String(subId || '').match(LISTENING_SUB_ID);
  if (!m) return null;
  const part = Number(m[1]) as ToeicListeningPart;
  const round = Number(m[2]);
  const index = Number(m[3]) - 1;
  if (round < 1 || index < 0 || index >= QUESTIONS_PER_PART[part]) return null;
  return {
    part,
    round,
    index,
    pageGroup: Math.floor(index / TOEIC_LISTENING_PER_PAGE),
    kind: `p${part}` as ToeicListeningPartKind,
  };
}

/** ページ分け：同じ回・同じ3問のまとまりごとにまとめる */
export function splitToeicListeningPages<T extends Pick<SubQuestion, 'id'>>(items: readonly T[]): T[][] {
  const pages: T[][] = [];
  let key = '';
  for (const sq of items) {
    const at = locateToeicListening(sq.id);
    const k = at ? `${at.part}_${at.round}_${at.pageGroup}` : `x_${sq.id}`;
    if (k !== key || pages.length === 0) {
      pages.push([]);
      key = k;
    }
    pages[pages.length - 1].push(sq);
  }
  return pages;
}

/** Part 1 の1問ぶんの手書きデータ */
function p1ItemOf(at: LocatedToeicListening): ToeicP1Item | undefined {
  return at.part === 1 ? TOEIC_P1_ROUNDS[at.round - 1]?.[at.index] : undefined;
}

/** Part 1 の写真情報（写真URL・日本語の一言説明）。Part 1 以外は null */
export function toeicListeningPhotoOf(sq: Pick<SubQuestion, 'id'>): { url: string; alt: string; trackId: string } | null {
  const at = locateToeicListening(sq.id);
  const item = at ? p1ItemOf(at) : undefined;
  if (!at || !item) return null;
  return { url: toeicP1PhotoUrl(at.round, at.index), alt: item.alt, trackId: toeicListeningTrackId(at.round, 'p1', at.index) };
}

/** 問題カードに出す設問文（Part 1・2 は採点前は音声のみで伏せ、Part 3・4 は設問文を印刷する） */
export function toeicListeningStem(sq: Pick<SubQuestion, 'id'>, scored = false): string {
  const at = locateToeicListening(sq.id);
  if (!at) return '';
  if (at.part === 1) {
    const item = p1ItemOf(at);
    if (!item) return '';
    return scored ? `写真：${item.alt}` : '写真を見て、音声の最も適切な描写 (A)〜(D) を選びなさい。';
  }
  const roundData: ToeicListeningRoundData | undefined = TOEIC_LISTENING_ROUNDS[at.round - 1];
  if (!roundData) return '';
  if (at.part === 2) {
    const item = roundData.p2[at.index];
    if (!item) return '';
    return scored ? item.q : '音声を聞いて、最も適切な応答 (A)〜(C) を選びなさい。';
  }
  if (at.part === 3) return roundData.p3.q[at.index]?.q ?? '';
  return roundData.p4.q[at.index]?.q ?? '';
}

/** Part 1・2 の選択肢表示テキスト（採点前は英文を伏せ、採点後は実際の英文を出す） */
export function toeicListeningChoiceTexts(sq: SubQuestion, scored: boolean): readonly string[] {
  const at = locateToeicListening(sq.id);
  if (!at || at.part >= 3) return sq.optionTexts || [];
  if (at.part === 1) {
    const item = p1ItemOf(at);
    if (!scored || !item) return sq.optionTexts || [];
    return placeP1Choices(item, p1AnswerPositions(at.round)[at.index] ?? 0).texts;
  }
  const roundData = TOEIC_LISTENING_ROUNDS[at.round - 1];
  if (!scored) return sq.optionTexts || ['音声を聞いて選ぶ', '音声を聞いて選ぶ', '音声を聞いて選ぶ'];
  const item = roundData?.p2[at.index];
  if (!item) return sq.optionTexts || [];
  const pos = p2AnswerPositions(at.round)[at.index] ?? 0;
  return placeP2Choices(item, pos).texts;
}

export interface ToeicListeningAudioCardItem {
  trackId: string;
  buttonLabel: string;
  subLabel: string;
  turns: { who: string; text: string }[];
  fallbackScript: string;
  scriptLines: { speaker?: string; en: string; ja: string }[];
}

export interface ToeicListeningPageAudioInfo {
  partBadge: string;
  title: string;
  guide: string;
  isSetAudio: boolean;
  tracks: ToeicListeningAudioCardItem[];
}

const rangeLabel = (pageGroup: number, perPart: number): string =>
  perPart <= TOEIC_LISTENING_PER_PAGE ? `1〜${perPart}` : `${pageGroup * 3 + 1}〜${Math.min(perPart, pageGroup * 3 + 3)}`;

/** 現在のページに対応する音声バー情報を作る */
export function toeicListeningPageAudioOf(page: readonly Pick<SubQuestion, 'id'>[]): ToeicListeningPageAudioInfo | null {
  const first = page[0];
  const at = first ? locateToeicListening(first.id) : null;
  if (!at) return null;
  const roundData = TOEIC_LISTENING_ROUNDS[at.round - 1];

  if (at.part === 1) {
    const tracks: ToeicListeningAudioCardItem[] = [];
    for (const sq of page) {
      const loc = locateToeicListening(sq.id);
      const item = loc ? p1ItemOf(loc) : undefined;
      if (!loc || !item) continue;
      const placed = placeP1Choices(item, p1AnswerPositions(loc.round)[loc.index] ?? 0);
      const turns = buildP1SpeechTurns(loc.round, loc.index, item);
      tracks.push({
        trackId: toeicListeningTrackId(loc.round, 'p1', loc.index),
        buttonLabel: `問${loc.index + 1}を再生`,
        subLabel: 'Part 1 写真描写（4択）',
        turns,
        fallbackScript: turns.map((t) => t.text).join(' '),
        scriptLines: placed.texts.map((en, j) => ({ speaker: TOEIC_MARKS[j], en, ja: placed.translations[j] ?? '' })),
      });
    }
    return {
      partBadge: 'Part 1',
      title: `写真描写問題（問${rangeLabel(at.pageGroup, 6)}）`,
      guide: '写真を見て、流れる (A)〜(D) の描写から合うものを選びます（英文は採点後に開きます）',
      isSetAudio: false,
      tracks,
    };
  }

  if (!roundData) return null;

  if (at.part === 2) {
    const tracks: ToeicListeningAudioCardItem[] = [];
    for (const sq of page) {
      const loc = locateToeicListening(sq.id);
      if (!loc || loc.part !== 2) continue;
      const item: ToeicP2Item = roundData.p2[loc.index];
      const pos = p2AnswerPositions(loc.round)[loc.index] ?? 0;
      const placed = placeP2Choices(item, pos);
      const turns = buildP2SpeechTurns(loc.round, loc.index, item);
      tracks.push({
        trackId: toeicListeningTrackId(loc.round, 'p2', loc.index),
        buttonLabel: `問${loc.index + 1}を再生`,
        subLabel: `Part 2 応答（3択）`,
        turns,
        fallbackScript: turns.map((t) => t.text).join(' '),
        scriptLines: [
          { speaker: item.sp === 'W' ? '質問（女性）' : '質問（男性）', en: item.q, ja: item.qtr },
          ...placed.texts.map((en, j) => ({
            speaker: TOEIC_P2_MARKS[j],
            en,
            ja: placed.translations[j] ?? '',
          })),
        ],
      });
    }
    return {
      partBadge: 'Part 2',
      title: `応答問題（問${rangeLabel(at.pageGroup, 6)}）`,
      guide: '質問と (A)〜(C) の応答がすべて音声で流れます（採点後にスクリプトが開きます）',
      isSetAudio: false,
      tracks,
    };
  }

  if (at.part === 3) {
    const p3: ToeicP3Set = roundData.p3;
    return {
      partBadge: 'Part 3',
      title: `会話問題：${p3.situation}`,
      guide: '男女の対話を聞いて、問1〜問3の4択に答えましょう（先に設問に目を通すのがおすすめ）',
      isSetAudio: true,
      tracks: [
        {
          trackId: toeicListeningTrackId(at.round, 'p3'),
          buttonLabel: '会話を再生（問1〜3）',
          subLabel: p3.situation,
          turns: p3.turns.map((t) => ({ who: t.sp, text: t.en })),
          fallbackScript: p3.turns.map((t) => t.en).join(' '),
          scriptLines: p3.turns.map((t) => ({
            speaker: t.sp === 'W' ? '女性 (W)' : '男性 (M)',
            en: t.en,
            ja: t.ja,
          })),
        },
      ],
    };
  }

  const p4: ToeicP4Set = roundData.p4;
  return {
    partBadge: 'Part 4',
    title: `説明文問題：${p4.genre}`,
    guide: 'アナウンス・説明を聞いて、問1〜問3の4択に答えましょう',
    isSetAudio: true,
    tracks: [
      {
        trackId: toeicListeningTrackId(at.round, 'p4'),
        buttonLabel: '説明文を再生（問1〜3）',
        subLabel: p4.genre,
        turns: p4.p.map((text) => ({ who: p4.sp, text })),
        fallbackScript: p4.p.join(' '),
        scriptLines: p4.p.map((en, idx) => ({
          speaker: idx === 0 ? (p4.sp === 'W' ? '話し手（女性）' : '話し手（男性）') : `段落 ${idx + 1}`,
          en,
          ja: p4.tr[idx] ?? '',
        })),
      },
    ],
  };
}

/** 1問ぶんの解説データ（ToeicExplanationPanel とそのまま互換） */
export function toeicListeningExplanationFor(sq: SubQuestion): ToeicExplanation | null {
  const at = locateToeicListening(sq.id);
  if (!at) return null;

  if (at.part === 1) {
    const item = p1ItemOf(at);
    if (!item) return null;
    const placed = placeP1Choices(item, p1AnswerPositions(at.round)[at.index] ?? 0);
    return {
      sentence: item.c,
      completed: item.c,
      prompt: `写真：${item.alt}`,
      why: item.why,
      choices: TOEIC_MARKS.map((mark, i) => ({
        mark,
        text: `${placed.texts[i]}（${placed.translations[i]}）`,
        correct: mark === sq.correctAnswer,
        reason: mark === sq.correctAnswer ? '' : (placed.reasons[i] || ''),
      })),
      translation: `写真：${item.alt}\n正解の描写：${item.ctr}`,
      keywords: item.kw.map(([en, ja]) => ({ en, ja })),
      skill: item.k,
      subType: item.t,
      hint: item.h.trim(),
      rule: item.r.trim(),
      tip: item.tip.trim(),
      cues: resolveCues(item.c, item.why, item.cues),
    };
  }

  const roundData = TOEIC_LISTENING_ROUNDS[at.round - 1];
  if (!roundData) return null;

  if (at.part === 2) {
    const item = roundData.p2[at.index];
    if (!item) return null;
    const pos = p2AnswerPositions(at.round)[at.index] ?? 0;
    const placed = placeP2Choices(item, pos);
    return {
      sentence: item.q,
      completed: item.q,
      prompt: `Part 2 質問文（音声）`,
      why: item.why,
      choices: TOEIC_P2_MARKS.map((mark, i) => ({
        mark,
        text: `${placed.texts[i]}（${placed.translations[i]}）`,
        correct: mark === sq.correctAnswer,
        reason: mark === sq.correctAnswer ? '' : (placed.reasons[i] || ''),
      })),
      translation: `質問：${item.qtr}\n正解の応答：${item.ctr}`,
      keywords: item.kw.map(([en, ja]) => ({ en, ja })),
      skill: item.k,
      subType: item.t,
      hint: item.h.trim(),
      rule: item.r.trim(),
      tip: item.tip.trim(),
      cues: resolveCues(item.q, item.why, item.cues),
    };
  }

  const q: ToeicTalkQ | undefined = at.part === 3 ? roundData.p3.q[at.index] : roundData.p4.q[at.index];
  if (!q) return null;
  // 分割前と同じ正解位置：Part 3 は 0〜2 番目、Part 4 は 3〜5 番目
  const pos = talkAnswerPositions(at.round)[at.index + (at.part === 3 ? 0 : 3)] ?? 0;
  const placed = placeTalkChoices(q, pos);
  return {
    sentence: q.e,
    completed: q.e,
    prompt: q.q,
    why: q.why,
    choices: TOEIC_MARKS.map((mark, i) => ({
      mark,
      text: placed.texts[i] ?? '',
      correct: mark === sq.correctAnswer,
      reason: mark === sq.correctAnswer ? '' : (placed.reasons[i] || ''),
    })),
    translation: `設問：${q.qtr}\n根拠：${q.etr}`,
    keywords: q.kw.map(([en, ja]) => ({ en, ja })),
    skill: q.k,
    subType: q.t,
    hint: q.h.trim(),
    rule: q.r.trim(),
    tip: q.tip.trim(),
    cues: resolveCues(q.e, q.why, q.cues),
  };
}
