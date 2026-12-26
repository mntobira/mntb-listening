import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ListeningAudioPlayer } from '../src/components/ListeningAudioPlayer';
import { buildWrongReviewTargets, pickReviewQuestions, reviewAnswerState } from '../src/components/explanation/explanationLogic';
import { useQuizDraft } from '../src/hooks/useQuizDraft';
import { discardUnscoredAnswers, emptyRun, type ScoredQuestion } from '../src/utils/quizRunState';
import type { ListeningAudioTrack } from '../src/data/englishListeningQ1AProblems';
import type { Problem, SubQuestion } from '../src/types/curriculum';
import { fixture } from './helpers/fixture';

afterEach(() => vi.unstubAllGlobals());

describe('演習の再開と未提出解答の破棄', () => {
  function readDraft(saved: Record<string, string>, mode = 'practice') {
    vi.stubGlobal('localStorage', { getItem: (key: string) => saved[key] ?? null });
    let result: Pick<ReturnType<typeof useQuizDraft>, 'answers' | 'currentQuestionIndex' | 'showingExplanation' | 'stepIndex'> | undefined;
    function Probe() {
      const { answers, currentQuestionIndex, showingExplanation, stepIndex } = useQuizDraft('chapter', mode, 3);
      result = { answers, currentQuestionIndex, showingExplanation, stepIndex };
      return null;
    }
    renderToStaticMarkup(createElement(Probe));
    return result;
  }

  it('古い保存キーから解答・大問・小問・解説を復元し、モードを混ぜない', () => {
    const saved = {
      quiz_answers_chapter_practice: '{"a":"①"}', quiz_idx_chapter_practice: '1',
      quiz_step_chapter_practice: '2', quiz_expl_chapter_practice: 'true',
    };
    expect(readDraft(saved)).toEqual({ answers: { a: '①' }, currentQuestionIndex: 1, showingExplanation: true, stepIndex: 2 });
    expect(readDraft(saved, 'mini_test')).toEqual({ answers: {}, currentQuestionIndex: 0, showingExplanation: false, stepIndex: 0 });
  });

  it('壊れた解答を無視し、保存位置は問題数の上限に収める', () => {
    expect(readDraft({ quiz_answers_chapter_practice: '{"a":3}', quiz_idx_chapter_practice: '99', quiz_step_chapter_practice: '-1' }))
      .toEqual({ answers: {}, currentQuestionIndex: 2, showingExplanation: false, stepIndex: 0 });
  });

  it('離れた未採点の大問だけを消し、採点済みの大問・小問は保持する', () => {
    const q = fixture<Problem>({ id: 'q', subQuestions: [fixture<SubQuestion>({ id: 'a' })] });
    const answers = { a: '①', b: '②' };
    const score = fixture<ScoredQuestion>({ timeUsed: 3 });
    const run = emptyRun();
    expect(discardUnscoredAnswers(q, run, answers)).toEqual({ b: '②' });
    expect(answers).toEqual({ a: '①', b: '②' });
    expect(discardUnscoredAnswers(q, { ...run, perQuestion: { q: score } }, answers)).toBe(answers);
    expect(discardUnscoredAnswers(q, { ...run, perStep: { 'q::a': score } }, answers)).toBe(answers);
    expect(discardUnscoredAnswers(q, { ...run, perStep: { 'q_other::a': score } }, answers)).toEqual({ b: '②' });
  });
});

describe('演習と復習の音声プレーヤー', () => {
  const tracks: ListeningAudioTrack[] = [
    { subId: 'group', subIds: ['q1', 'q2'], label: '問1〜2', hint: '会話', audioUrl: '/test.mp3', script: 'Shared transcript.', translation: '共有台本', keyPhrases: [] },
    { subId: 'q3', label: '問3', hint: '別の会話', script: 'Speech synthesis.', translation: '別の台本', keyPhrases: [] },
  ];

  it('横帯には4速度・2回読みがあり、共有音源以外の音源や台本を出さない', () => {
    const html = renderToStaticMarkup(createElement(ListeningAudioPlayer, { tracks, focusSubId: 'q2', variant: 'inline', orientation: 'horizontal' }));
    for (const label of ['0.75倍', '標準', '1.25倍', '1.5倍']) expect(html).toContain(label);
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('2回続けて再生');
    expect(html).toContain('preload="none"');
    expect(html).not.toContain('Shared transcript.');
    expect(html).not.toContain('問3');
  });

  it('コンパクト復習ではスクリプトを開け、録音がある場合だけシークを出す', () => {
    const props = { tracks, mode: 'review' as const, compact: true };
    const closed = renderToStaticMarkup(createElement(ListeningAudioPlayer, props));
    const open = renderToStaticMarkup(createElement(ListeningAudioPlayer, { ...props, alwaysOpenScript: true }));
    expect(closed).toContain('スクリプトを開く');
    expect(closed).toContain('preload="metadata"');
    expect(closed.match(/type="range"/g)).toHaveLength(1);
    expect(closed).not.toContain('Shared transcript.');
    expect(open).not.toContain('スクリプトを開く');
    expect(open).toContain('Shared transcript.');
    expect(open).toContain('Speech synthesis.');
    expect(open.match(/<audio\b/g)).toHaveLength(1);
  });

  it('音源が空、または対象外の小問なら再生ボタンを表示しない', () => {
    expect(renderToStaticMarkup(createElement(ListeningAudioPlayer, { tracks, focusSubId: 'missing' }))).toBe('');
  });
});

describe('詳しい結果と解き直しの判定', () => {
  const sub = (id: string) => fixture<SubQuestion>({ id, type: 'multiple_choice', options: ['①', '②'], correctAnswer: '①' });
  const q = [fixture<Problem>({ id: 'q1', subQuestions: [sub('a'), sub('b'), sub('c')] }), fixture<Problem>({ id: 'q2', subQuestions: [sub('d')] })];

  it('章内の位置を維持し、単問表示を範囲指定より優先する', () => {
    expect(pickReviewQuestions(q).baseQuestions).toBe(q);
    expect(pickReviewQuestions(q, undefined, { startIndex: 1, endIndex: 99 })).toEqual({ rangeOffset: 1, baseQuestions: [q[1]] });
    expect(pickReviewQuestions(q, 0, { startIndex: 1, endIndex: 1 }).baseQuestions).toEqual([q[0]]);
    expect(pickReviewQuestions(q, 9).baseQuestions).toEqual([]);
  });

  it('未解答は不正解に含めず、解き直す小問を大問ごとにまとめる', () => {
    const answers = { a: '①', b: '②', c: ' ', d: '②' };
    expect(q[0].subQuestions.map((sq) => reviewAnswerState(sq, answers))).toEqual(['ok', 'ng', 'skip']);
    expect(buildWrongReviewTargets(q, answers)).toEqual([
      { questionId: 'q1', subQuestionIds: ['b'] }, { questionId: 'q2', subQuestionIds: ['d'] },
    ]);
  });
});
