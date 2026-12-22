/**
 * ===================================================================
 * TOEIC® L&R リスニング Part 1（写真描写）の型と組み立て道具（2026-12-21）
 * ===================================================================
 *
 * ■ 1問のしくみ（本番と同じ）
 *   写真が1枚出る → 音声で (A)〜(D) の4つの描写が1回ずつ流れる → 写真に最も合う描写を選ぶ。
 *   画面には記号 (A)〜(D) だけを出し、英文は採点後に開く（Part 2 と同じ扱い）。
 *
 * ■ 1回6問・全15回＝90問（単元ID tp1_1・問題ID q_tp1_1_rNN・小問ID q_tp1_1_rNN_1〜6）
 *   ・音声は1問1トラック（tpl_rNN_p1_q1〜q6.mp3）。話者はナレーター1人。
 *   ・写真は public/toeic_listening_p1/<トラックID>.jpg（4:3）。写真ファイルが無いときは
 *     「写真は準備中です」の枠を出して演習は続けられる（画像は別途 AI 画像生成で作る。台本は docs/toeic_listening_part1/ の PDF）。
 *
 * ■ 問題データは手書き（自動生成・市販の転載なし）。社名・人名はすべて架空、写真は実在の場所・人物を指さない。
 *   ・誤答3つは「別の動作・写っていない物・位置の取り違え・似た音の語」など、本番に近いひっかけ。
 *   ・誤答には必ず「写真と合わない理由」を書く。正解の理由（why）の中に、手がかり（cues）の語句を含める。
 *
 * ※ TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.
 */
import type { SubQuestion } from '../../types/curriculum';
import audioIndex from '../../../public/audio/toeic_listening/index.json';
import { answerPositions, TOEIC_MARKS, type ToeicLevel, type ToeicScene } from './toeicPart5Kit';
import type { ToeicCue } from './toeicPart5NoteTypes';
import {
  TOEIC_LISTENING_P1_COUNT,
  TOEIC_LISTENING_SEC_PER_QUESTION,
  toeicListeningProblemId,
  toeicListeningTrackId,
  type BuiltToeicListeningProblem,
  type BuiltToeicListeningTrack,
  type ToeicListeningSkill,
} from './toeicListeningKit';

/** 写真の置き場所（public 配下）。ファイル名は音声のトラックIDと同じ */
export const TOEIC_P1_PHOTO_BASE = '/toeic_listening_p1';

/**
 * 収録済み MP3 があるトラックだけ、再生に使う URL を返す（無ければ undefined ＝ ブラウザの読み上げで代用）。
 * MP3 を public/audio/toeic_listening/ に置いて import_mp3.py で index.json を更新し、ビルドし直すと自動で切り替わる。
 */
export function toeicP1AudioUrl(trackId: string): string | undefined {
  const idx = audioIndex as { rev?: string; ids?: string[] };
  if (!Array.isArray(idx.ids) || !idx.ids.includes(trackId)) return undefined;
  const rev = idx.rev ? `?v=${encodeURIComponent(idx.rev)}` : '';
  return `/audio/toeic_listening/${trackId}.mp3${rev}`;
}

/** Part 1 の1問ぶんの手書きデータ */
export interface ToeicP1Item {
  /** 分野：人物が主役か、物・風景が主役か */
  k: Extract<ToeicListeningSkill, '写真描写（人物）' | '写真描写（物・風景）'>;
  /** 小分類（例：一人の動作・複数人の動作・物の状態・位置関係・屋外の風景・受け身） */
  t: string;
  d: ToeicLevel;
  sc: ToeicScene;
  /** ナレーター（'W' 女性 / 'M' 男性） */
  sp: 'W' | 'M';
  /** 画像生成用：写真の場面を説明する英文（構図・人物・物・場所・光。文字やロゴは入れない） */
  img: string;
  /** 画像生成用：誤答が当てはまらないようにするための指定（写すもの・写さないもの。英文） */
  guard: string;
  /** 写真の内容を日本語で一言（採点後の解説に出す。写真がまだ無いときの代わりにもなる） */
  alt: string;
  /** 正解の描写（英語） */
  c: string;
  /** 正解の描写の和訳 */
  ctr: string;
  /** 誤答3つ：[英文, 和訳, 写真と合わない理由] */
  w: [[string, string, string], [string, string, string], [string, string, string]];
  /** 正解の理由（cues の語句を含めること） */
  why: string;
  kw: [string, string][];
  /** 着眼点・ポイント・TOEICでのコツ */
  h: string;
  r: string;
  tip: string;
  /** 手がかり（p は正解の描写 c の中の語句。w を省くと why の中の同じ語句に当てる） */
  cues?: ToeicCue[];
}

export type ToeicP1RoundData = readonly [ToeicP1Item, ToeicP1Item, ToeicP1Item, ToeicP1Item, ToeicP1Item, ToeicP1Item];

/** 回番号から Part 1 の6問の正解位置（0〜3）を決める（A〜D が偏らず3連続しない） */
export function p1AnswerPositions(round: number): number[] {
  return answerPositions(round + 5000, TOEIC_LISTENING_P1_COUNT);
}

/** 1問の4択を並べる：正解を pos に置き、誤答3つは書いた順に残りへ */
export function placeP1Choices(item: ToeicP1Item, pos: number): { texts: string[]; translations: string[]; reasons: string[] } {
  const texts: string[] = [];
  const translations: string[] = [];
  const reasons: string[] = [];
  let wi = 0;
  for (let i = 0; i < 4; i += 1) {
    if (i === pos) {
      texts.push(item.c);
      translations.push(item.ctr);
      reasons.push('');
    } else {
      texts.push(item.w[wi][0]);
      translations.push(item.w[wi][1]);
      reasons.push(item.w[wi][2]);
      wi += 1;
    }
  }
  return { texts, translations, reasons };
}

/** 写真のURL（ファイル名は音声のトラックIDと同じ） */
export function toeicP1PhotoUrl(round: number, index: number): string {
  return `${TOEIC_P1_PHOTO_BASE}/${toeicListeningTrackId(round, 'p1', index)}.jpg`;
}

/** Web Speech 用の発話列（ナレーター1人が (A)〜(D) を読む） */
export function buildP1SpeechTurns(round: number, qIndex: number, item: ToeicP1Item): { who: string; text: string }[] {
  const placed = placeP1Choices(item, p1AnswerPositions(round)[qIndex] ?? 0);
  return placed.texts.map((t, i) => ({ who: item.sp, text: `${'ABCD'[i]}. ${t}` }));
}

/** ElevenLabs v4 用の読み上げ文（1問＝1トラック。間は [pause]） */
export function buildP1ElevenLabsText(round: number, qIndex: number, item: ToeicP1Item): string {
  const placed = placeP1Choices(item, p1AnswerPositions(round)[qIndex] ?? 0);
  return [`Number ${qIndex + 1}. Look at the picture marked number ${qIndex + 1} in your test book. [long pause]`, ...placed.texts.map((t, i) => `${'ABCD'[i]}. ${t}${i < 3 ? ' [pause]' : ''}`)].join(' ');
}

export function validateToeicP1Round(items: readonly ToeicP1Item[]): string[] {
  const issues: string[] = [];
  if (items.length !== TOEIC_LISTENING_P1_COUNT) issues.push(`Part 1 が ${items.length} 問（${TOEIC_LISTENING_P1_COUNT}問必要）`);
  items.forEach((it, idx) => {
    const all = [it.c, ...it.w.map((x) => x[0])];
    if (new Set(all.map((s) => s.toLowerCase())).size !== 4) issues.push(`Part 1 問${idx + 1}: 選択肢の重複`);
    if (!it.img.trim() || !it.alt.trim() || !it.ctr.trim() || !it.why.trim()) issues.push(`Part 1 問${idx + 1}: 空の項目`);
    if (it.w.some((x) => !x[1].trim() || !x[2].trim())) issues.push(`Part 1 問${idx + 1}: 誤答の和訳または理由が空`);
  });
  return issues;
}

/** Part 1 の1回ぶん（写真描写6問・6トラック） */
export function buildToeicP1Round(round: number, items: ToeicP1RoundData): BuiltToeicListeningProblem {
  const base = toeicListeningProblemId(1, round);
  const pos = p1AnswerPositions(round);
  const subQuestions: SubQuestion[] = [];
  const audioTracks: BuiltToeicListeningTrack[] = [];
  const bodies: string[] = [];

  items.forEach((item, i) => {
    const p = pos[i] ?? 0;
    const placed = placeP1Choices(item, p);
    const subId = `${base}_${i + 1}`;
    const choiceLines = placed.texts.map((t, j) => `${TOEIC_MARKS[j]} ${t}`).join('\n');
    const trLines = placed.translations.map((t, j) => `${TOEIC_MARKS[j]} ${t}`).join(' ／ ');

    const trackId = toeicListeningTrackId(round, 'p1', i);
    audioTracks.push({
      subId,
      trackId,
      audioUrl: toeicP1AudioUrl(trackId),
      label: `問${i + 1}`,
      hint: `Part 1 写真描写（${item.t}）`,
      script: choiceLines,
      turns: buildP1SpeechTurns(round, i, item),
      translation: `写真：${item.alt}\n${trLines}`,
      keyPhrases: item.kw.map(([phrase, meaning]) => ({ phrase, meaning })),
    });

    subQuestions.push({
      id: subId,
      // 第2問と同じ画面（見出しの右に短い設問文）。英文は音声だけで、画面には (A)〜(D) の記号だけを出す
      label: `問${i + 1}　写真に合う描写`,
      type: 'multiple_choice',
      options: [...TOEIC_MARKS],
      correctAnswer: TOEIC_MARKS[p],
      // 写真は図として出す（第2問のイラストと同じ。ファイルが無いときは「写真は準備中です」の枠）
      imageUrl: toeicP1PhotoUrl(round, i),
      imageCaption: item.alt,
      imageMissingLabel: '写真は準備中です',
      skill: item.k,
      scene: item.sc,
      detailedExplanation: { theme: `${item.k}（${item.t}）`, type: item.k, difficulty: item.d, steps: [] },
    });

    const lines = placed.texts.map((t, j) =>
      j === p ? `${TOEIC_MARKS[j]} ${t}（${placed.translations[j]}）　○ 正解`
        : `${TOEIC_MARKS[j]} ${t}（${placed.translations[j]}）　× ${placed.reasons[j]}`,
    );
    bodies.push(`問${i + 1}　正解は ${TOEIC_MARKS[p]}\n【写真】${item.alt}\n【ポイント】${item.why}\n【選択肢】\n${lines.join('\n')}`);
  });

  return {
    id: base,
    category: `第${round}回 写真描写6問`,
    readCount: 1,
    timeLimitSec: TOEIC_LISTENING_P1_COUNT * TOEIC_LISTENING_SEC_PER_QUESTION,
    audioTracks,
    text:
      `第${round}回　TOEIC Part 1 写真描写問題（6問）\n\n` +
      `写真を見て、音声で流れる (A)〜(D) の描写から最も適切なものを選びなさい。採点するとスクリプト・和訳・選択肢ごとの理由が開きます。`,
    subQuestions,
    explanation: `第${round}回の解説。写真の内容・流れた英文・和訳・語句と、選択肢ごとの理由を確認しよう。\n\n${bodies.join('\n\n')}`,
    surroundingKnowledge: [],
    deepDiveTopics: [],
  };
}
