import { isAnswerCorrect } from '../../utils/answerJudge';
import { listeningQuestionNumberOf } from '../../utils/listeningExplanation';
import { sliceListeningQuestionBlock } from '../../utils/listeningOptions';
import { isAttempted, textTracksOf } from './helpers';
import type { ReviewTargetItem } from '../../utils/reviewFocus';
import type { Problem, SubQuestion } from '../../types/curriculum';

/** 小問ID → 入力した解答 */
type Answers = Record<string, string | undefined>;

/** 結果画面のページ送り1件 */
export interface ResultPage {
  qIndex: number;
  sq: SubQuestion;
}

/**
 * 解答・解説画面の「画面に依存しない計算」。
 * useMemo / useCallback と依存配列は呼び出し側（Explanation.tsx）に置いている。
 *
 * 2026-10-14：統合版（化学・数学）由来の「記述問題の自己採点」「係数のグループ完答」
 * 「化学ロジックツリーの節探し」を外した。リスニング版の収録データ（選択式 1717 問）は
 * どれも使っていなかったので、計算結果は変わらない。
 */

/** 結果・詳しい解説・ノートで、同じ範囲と章内の通し番号を使う。 */
export function pickReviewQuestions(
  allQuestions: Problem[],
  singleQuestionIndex?: number,
  questionRange?: { startIndex: number; endIndex: number } | null,
) {
  if (singleQuestionIndex !== undefined) {
    const question = allQuestions[singleQuestionIndex];
    return { rangeOffset: 0, baseQuestions: question ? [question] : [] };
  }
  if (!questionRange) return { rangeOffset: 0, baseQuestions: allQuestions };
  const last = Math.max(0, allQuestions.length - 1);
  const rangeOffset = Math.min(Math.max(0, questionRange.startIndex), last);
  const end = Math.min(Math.max(rangeOffset, questionRange.endIndex), last);
  return { rangeOffset, baseQuestions: allQuestions.slice(rangeOffset, end + 1) };
}

export function reviewAnswerState(sq: SubQuestion, answers: Answers): 'skip' | 'ok' | 'ng' {
  const answer = answers[sq.id];
  return !isAttempted(answer) ? 'skip' : isAnswerCorrect(sq, answer) ? 'ok' : 'ng';
}

/** 未解答は「間違えた問題だけ」の対象に含めない。 */
export function buildWrongReviewTargets(questions: Problem[], answers: Answers): ReviewTargetItem[] {
  return questions.flatMap((question) => {
    const ids = (question.subQuestions ?? [])
      .filter((sq) => reviewAnswerState(sq, answers) === 'ng')
      .map(({ id }) => String(id));
    return ids.length ? [{ questionId: String(question.id), subQuestionIds: ids }] : [];
  });
}

/** 大問1つの正答率（%） */
export function computeQuestionScore(question: Problem, answers: Answers) {
  const subs: SubQuestion[] = question.subQuestions || [];
  if (subs.length === 0) return 0;
  const correct = subs.filter((sq) => isAnswerCorrect(sq, answers[sq.id])).length;
  return Math.round((correct / subs.length) * 100);
}

/** 復習推奨エリア（カテゴリごとの正答率・100%未満を低い順） */
export function computeWeakAreas(baseQuestions: Problem[], answers: Answers) {
  const analysis: Record<string, { total: number; correct: number }> = {};

  baseQuestions.forEach((q) => {
    const fallback = q.category || 'その他';
    q.subQuestions.forEach((sq) => {
      // 小問が分野（skill）を持つとき（TOEIC Part 5）は分野ごとに数える。持たない教科は従来どおり大問の category
      const category = typeof sq.skill === 'string' && sq.skill ? sq.skill : fallback;
      if (!analysis[category]) {
        analysis[category] = { total: 0, correct: 0 };
      }
      analysis[category].total += 1;
      if (isAnswerCorrect(sq, answers[sq.id])) {
        analysis[category].correct += 1;
      }
    });
  });

  return Object.entries(analysis)
    .map(([category, stats]) => ({
      category,
      percentage: Math.round((stats.correct / stats.total) * 100)
    }))
    .filter(item => item.percentage < 100)
    .sort((a, b) => a.percentage - b.percentage);
}

/** 結果画面のページ送りの一覧（小問1つ＝1ページ。音源1本に複数の小問がある第4問以降は先頭だけ。TOEIC リスニングは1問ずつ確認できるよう全問並べる） */
export function buildResultPages(baseQuestions: Problem[], singleQuestionIndex: number | undefined): ResultPage[] {
  if (singleQuestionIndex !== undefined) return [];
  const out: ResultPage[] = [];
  baseQuestions.forEach((q, qIndex: number) => {
    const isToeicListening = /^q_(?:tpl_\d+|tp[1-4]_1)_r\d+$/.test(String(q?.id || ''));
    const covered = new Set<string>();
    const tracks = textTracksOf(q);
    (q?.subQuestions || []).forEach((sq) => {
      const id = String(sq?.id);
      if (covered.has(id)) return;
      if (!isToeicListening) {
        const t = tracks.find((tr) => Array.isArray(tr?.subIds) && tr.subIds.map(String).includes(id));
        if (t) t.subIds?.forEach((x) => covered.add(String(x)));
      }
      out.push({ qIndex, sq });
    });
  });
  return out;
}

/** focusSubQuestionId があるとき、大問を「いま解いた問（と同じ音源の問）」だけに絞る */
export function scopeQuestionsToFocus(picked: Problem[], focusSubQuestionId: string | null): Problem[] {
  if (!focusSubQuestionId) return picked;
  return picked.map((q): Problem => {
    const isToeicListening = /^q_(?:tpl_\d+|tp[1-4]_1)_r\d+$/.test(String(q?.id || ''));
    const subs: SubQuestion[] = Array.isArray(q?.subQuestions) ? q.subQuestions : [];
    const hasAudio = Array.isArray(q?.audioTracks) && q.audioTracks.length > 0;
    const tracks = textTracksOf(q);
    // ★第4問以降：音源1本に複数の小問（問18〜21 など）★
    //   その音源（subIds）に属する小問は全部まとめて解いたので、解説も全部出す。
    //   TOEIC リスニングは詳しい解説でも Part 5・6・7 と同じく1問ずつ（1画面）で見せる。
    const focusedTracks = tracks.filter(
      (t) =>
        t?.subId === focusSubQuestionId ||
        (Array.isArray(t?.subIds) && t.subIds.includes(focusSubQuestionId)),
    );
    const focusIds = new Set<string>([focusSubQuestionId]);
    if (!isToeicListening) {
      focusedTracks.forEach((t) => {
        if (Array.isArray(t?.subIds)) t.subIds.forEach((id) => focusIds.add(String(id)));
      });
    }
    const hit = subs.filter((sq) => focusIds.has(String(sq?.id)));
    if (hit.length === 0) return q;
    // ★問題文も「いま見ている問のブロックだけ」に絞る（ご指摘：
    //   「左側も問題をなぜ問4まで乗せるの？問ごとに切ってるんだから
    //     解答と解説の方も対応させないと」）。
    //   問N の区切りを持たないデータでは全文のまま（安全側）。
    const focusNo = listeningQuestionNumberOf(hit[0]);
    const scopedText = focusNo !== null
      ? sliceListeningQuestionBlock(String(q?.text || ''), focusNo)
      : q?.text;
    return {
      ...q,
      text: scopedText,
      subQuestions: hit,
      // 音源も「その問のトラックだけ」にする。復習で問1〜問4の
      // スクリプトが全部開けると、未着手の問の答えが読めてしまう。
      ...(hasAudio
        ? { audioTracks: focusedTracks.length > 0 ? focusedTracks : tracks }
        : { explanationTracks: focusedTracks.length > 0 ? focusedTracks : tracks }),
    };
  });
}
