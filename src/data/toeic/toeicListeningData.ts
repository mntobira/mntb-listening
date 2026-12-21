/**
 * ===================================================================
 * TOEIC® L&R リスニング（Part 1・Part 2・Part 3・Part 4）データ（2026-12-21）
 * ===================================================================
 *
 * Part 5・Part 6・Part 7 と同じ「parts → chapters → practiceProblems」の形。
 * 以前は1単元（tpl_1）に Part 2・3・4 が混ざっていたが、Part ごとに単元を分けた。
 *   Part 1 写真描写   tp1_1：1回6問（写真1枚＋音声 (A)〜(D)）
 *   Part 2 応答問題   tp2_1：1回6問（質問＋音声 (A)〜(C)）
 *   Part 3 会話問題   tp3_1：1回3問（会話1本）
 *   Part 4 説明文問題 tp4_1：1回3問（トーク1本）
 * 回数はどれも「第1回〜第15回」。教科は既存の TOEIC（toeic_part5）にまとめる。
 */
import type { Problem } from '../../types/curriculum';
import { applyListeningPostProcess } from '../listeningPostProcess';
import { countProblemsInChapters } from '../problemCount';
import type { ToeicChapter, ToeicPart } from './toeicPart5Data';
import {
  buildToeicP2Round,
  buildToeicP3Round,
  buildToeicP4Round,
  TOEIC_LISTENING_CHAPTER_IDS,
  type BuiltToeicListeningProblem,
  type ToeicListeningRoundData,
} from './toeicListeningKit';
import { buildToeicP1Round } from './toeicPart1Kit';
import { TOEIC_P1_ROUNDS } from './toeicPart1Rounds';
import { TOEIC_LISTENING_ROUNDS } from './toeicListeningRounds';

function buildProblems(
  rounds: readonly ToeicListeningRoundData[],
  build: (round: number, data: ToeicListeningRoundData) => BuiltToeicListeningProblem,
): Problem[] {
  return rounds.map((roundData, i) => build(i + 1, roundData) as unknown as Problem);
}

export const toeicListeningData: { parts: ToeicPart[] } = {
  parts: [
    {
      id: 'tp1',
      title: 'TOEIC Part 1',
      chapters: [
        {
          id: TOEIC_LISTENING_CHAPTER_IDS[1],
          abstractTitle: 'Part 1 写真描写',
          realTitle: 'Part 1',
          questionGroup: 'Part 1',
          topics: ['1回6問（写真を見て、音声の (A)〜(D) から選ぶ）', '人物の動作・物の状態・位置関係', 'スクリプト・全訳・選択肢ごとの理由つき'],
          practiceProblems: TOEIC_P1_ROUNDS.map((items, i) => buildToeicP1Round(i + 1, items) as unknown as Problem),
          miniTest: [],
        },
      ],
    },
    {
      id: 'tp2',
      title: 'TOEIC Part 2',
      chapters: [
        {
          id: TOEIC_LISTENING_CHAPTER_IDS[2],
          abstractTitle: 'Part 2 応答問題',
          realTitle: 'Part 2',
          questionGroup: 'Part 2',
          topics: ['1回6問（質問に合う応答を (A)〜(C) から選ぶ）', 'WH疑問文・Yes/No・依頼・提案・付加疑問', 'スクリプト・全訳・選択肢ごとの理由つき'],
          practiceProblems: buildProblems(TOEIC_LISTENING_ROUNDS, buildToeicP2Round),
          miniTest: [],
        },
      ],
    },
    {
      id: 'tp3',
      title: 'TOEIC Part 3',
      chapters: [
        {
          id: TOEIC_LISTENING_CHAPTER_IDS[3],
          abstractTitle: 'Part 3 会話問題',
          realTitle: 'Part 3',
          questionGroup: 'Part 3',
          topics: ['1回3問（2人の会話を聞いて答える）', '目的・理由・次の行動・話者の意図', 'スクリプト・全訳・選択肢ごとの理由つき'],
          practiceProblems: buildProblems(TOEIC_LISTENING_ROUNDS, buildToeicP3Round),
          miniTest: [],
        },
      ],
    },
    {
      id: 'tp4',
      title: 'TOEIC Part 4',
      chapters: [
        {
          id: TOEIC_LISTENING_CHAPTER_IDS[4],
          abstractTitle: 'Part 4 説明文問題',
          realTitle: 'Part 4',
          questionGroup: 'Part 4',
          topics: ['1回3問（アナウンス・説明を聞いて答える）', '目的・詳細・依頼・次の行動', 'スクリプト・全訳・選択肢ごとの理由つき'],
          practiceProblems: buildProblems(TOEIC_LISTENING_ROUNDS, buildToeicP4Round),
          miniTest: [],
        },
      ],
    },
  ],
};

(() => {
  applyListeningPostProcess(toeicListeningData, { decisive: false });
  for (const c of toeicListeningData.parts.flatMap((p) => p.chapters)) {
    // Part 1（写真描写）は、マナトビリスニング第2問と同じ「1問ずつ・写真を大きく・音源は問題の下」の画面で解く。
    // 音源（audioTracks）を演習画面に残す。Part 2〜4 は従来のページ式で、音声バーが別に持つので audioTracks を外す。
    const keepAudioInQuiz = c.id === TOEIC_LISTENING_CHAPTER_IDS[1];
    for (const problem of c.practiceProblems) {
      if (Array.isArray(problem.audioTracks)) {
        problem.explanationTracks = problem.audioTracks;
        if (!keepAudioInQuiz) delete (problem as { audioTracks?: unknown }).audioTracks;
      }
      problem.stepwise = true;
    }
  }
})();

export function getAllToeicListeningChapters(): ToeicChapter[] {
  return toeicListeningData.parts.flatMap((p) => p.chapters);
}

/** 収録状況（単元数・回数・問題数）。データから数える */
export function getToeicListeningStats() {
  const chapters = getAllToeicListeningChapters();
  const questions = countProblemsInChapters(chapters);
  const marks = chapters.reduce(
    (sum, c) => sum + c.practiceProblems.reduce((n, p) => n + (Array.isArray(p?.subQuestions) ? p.subQuestions.length : 0), 0),
    0,
  );
  return { chapters: chapters.length, questions, marks };
}
