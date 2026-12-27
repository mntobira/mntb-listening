import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { REVIEW_INTERVALS_DAYS, type ReviewItem } from '../src/utils/reviewList';
import { aggregateClassStumbles, collectStumbles, isStillStuck, rankWeakUnits, stumblesOfSubject } from '../src/utils/weakPoints';
import { WeakUnitsPanel } from '../src/components/WeakUnitsPanel';
import { ClassStumblesCard } from '../src/components/teacher/ClassStumblesCard';
import type { StudentSummary } from '../src/utils/studySummary';

const mastered = REVIEW_INTERVALS_DAYS.length - 1;
const item = (chapterId: string, questionId: string, sub: string, over: Partial<ReviewItem> = {}): ReviewItem => ({
  key: `${chapterId}::${questionId}::${sub}`, chapterId, chapterTitle: `単元${chapterId}`, questionIndex: 1, questionId, subQuestionId: sub,
  questionText: '問題文ひみつ', correctAnswer: '正答ひみつ', lastWrongAnswer: '誤答ひみつ',
  box: 0, dueAt: 0, wrongCount: 1, correctCount: 0, createdAt: 1, updatedAt: 1, lastResult: 'wrong', ...over,
});

describe('つまずきの集計', () => {
  const items = [
    item('el1_A', 'q1', '1', { wrongCount: 3 }),
    item('el1_A', 'q1', '2', { lastResult: 'correct' }),
    item('el1_A', 'q2', '1', { box: mastered, lastResult: 'correct' }),
    item('eg1_1', 'q9', '1'),
  ];

  it('習得済みと、あとで正解した問題は「直せていない」に数えない', () => {
    expect(isStillStuck({ box: mastered, lastResult: 'wrong' })).toBe(false);
    expect(isStillStuck({ box: 0, lastResult: 'correct' })).toBe(false);
    expect(isStillStuck({ box: 0 })).toBe(true);
    expect(isStillStuck({ box: 2 })).toBe(false);
  });

  it('単元は苦手の多い順で、習得しきった単元は出さない', () => {
    const units = rankWeakUnits(collectStumbles(items));
    expect(units.map((u) => u.chapterId)).toEqual(['el1_A', 'eg1_1']);
    expect(units[0]).toMatchObject({ left: 2, open: 1, repeated: 1, wrongCount: 5 });
    expect(rankWeakUnits(collectStumbles([item('el1_A', 'q1', '1', { box: mastered })]))).toEqual([]);
  });

  it('先生にはクラスの科目だけを、直せていない人数の多い順に出す', () => {
    const students = [
      { stumbles: collectStumbles(items) },
      { stumbles: collectStumbles([item('el1_A', 'q1', '1', { lastResult: 'correct' })]) },
    ];
    expect(stumblesOfSubject(students[0]!.stumbles, 'english_listening').every((s) => s.chapterId.startsWith('el'))).toBe(true);
    const rows = aggregateClassStumbles(students, 'english_listening');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ key: 'el1_A::q1', stuck: 1, missed: 2 });
  });

  it('画面に問題文・正答・選んだ答えを持ち出さない', () => {
    const students = [{ uid: 'u', stumbles: collectStumbles(items) }] as unknown as StudentSummary[];
    const html = renderToStaticMarkup(createElement(WeakUnitsPanel, { items }))
      + renderToStaticMarkup(createElement(ClassStumblesCard, { students, subject: 'english_listening' }));
    expect(html).toContain('苦手が多い単元');
    expect(html).toContain('まだ直せていない');
    expect(html).not.toContain('ひみつ');
    expect(JSON.stringify(students)).not.toContain('ひみつ');
  });

  it('記録が無いときは何も出さない', () => {
    expect(renderToStaticMarkup(createElement(WeakUnitsPanel, { items: [] }))).toBe('');
    expect(renderToStaticMarkup(createElement(ClassStumblesCard, { students: [], subject: 'english_listening' }))).toBe('');
  });
});
