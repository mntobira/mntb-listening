/**
 * 1ページに複数問を出す演習（英文法・TOEIC）の「解き方の記録」（2026-12-26）。
 * 通常の演習（Quiz.tsx）と同じものを数える：開いた／途中でやめた／答えの選び直し／解説を開いていた秒数。
 * 「最後まで解いた」は共通の終了処理（quizNavigationActions.ts）が数える。
 */
import { useEffect } from 'react';
import { classifyOutcomeFormat } from '../utils/learningOutcomes';
import { recordAnswerChange, recordQuizLifecycle } from '../utils/solveStats';
import { useExplanationReadTimer } from './useExplanationReadTimer';

export function useQuizSolveTracking(chapterId: string, mode: string, showingResult: boolean) {
  const format = classifyOutcomeFormat(chapterId);
  useExplanationReadTimer(showingResult, format);
  useEffect(() => { recordQuizLifecycle('open', format); }, [chapterId, mode, format]);
  return {
    answerChanged(before: string | undefined, after: string) {
      if (before && before !== after) recordAnswerChange(format);
    },
    quit() {
      if (!showingResult) recordQuizLifecycle('quit', format);
    },
  };
}
