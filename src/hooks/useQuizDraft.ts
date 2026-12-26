import { useEffect, useState } from 'react';
import { parseStoredNonNegativeInteger, parseStoredStringRecord } from '../utils/progress';
import { quizAnswersKey, quizExplKey, quizIndexKey, quizStepKey } from '../utils/quizStorageKeys';
import { safeGetItem } from '../utils/safeLocalStorage';
import { safeSetItem } from '../utils/storageGuard';

/** A mounted quiz owns one draft. Keep the four legacy keys and save each field independently. */
export function useQuizDraft(chapterId: string, mode: string, questionCount: number) {
  const answersKey = quizAnswersKey(chapterId, mode);
  const indexKey = quizIndexKey(chapterId, mode);
  const explanationKey = quizExplKey(chapterId, mode);
  const stepKey = quizStepKey(chapterId, mode);

  const [answers, setAnswers] = useState(() => parseStoredStringRecord(safeGetItem(answersKey)));
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(() =>
    parseStoredNonNegativeInteger(safeGetItem(indexKey), Math.max(0, questionCount - 1)),
  );
  const [showingExplanation, setShowingExplanation] = useState(() => safeGetItem(explanationKey) === 'true');
  const [stepIndex, setStepIndex] = useState(() => parseStoredNonNegativeInteger(safeGetItem(stepKey)));

  useEffect(() => { safeSetItem(answersKey, JSON.stringify(answers)); }, [answersKey, answers]);
  useEffect(() => { safeSetItem(stepKey, stepIndex.toString()); }, [stepKey, stepIndex]);
  useEffect(() => { safeSetItem(indexKey, currentQuestionIndex.toString()); }, [indexKey, currentQuestionIndex]);
  useEffect(() => { safeSetItem(explanationKey, showingExplanation.toString()); }, [explanationKey, showingExplanation]);

  return { answers, setAnswers, currentQuestionIndex, setCurrentQuestionIndex, showingExplanation, setShowingExplanation, stepIndex, setStepIndex };
}
