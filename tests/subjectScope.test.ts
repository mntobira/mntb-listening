import { describe, expect, it } from 'vitest';
import { getChapterCatalog } from '../src/data/chapterCatalog';
import { SUBJECT_REGISTRY, subjectOfChapterId } from '../src/data/subjects';
import type { ReviewItem } from '../src/utils/reviewList';
import { scopeOutcomesToSubject, scopeProgressToSubject } from '../src/utils/studySummary';
import type { SyncedOutcomesSummary } from '../src/utils/learningOutcomesSchema';

const at = new Date(2026, 11, 20, 12).getTime();
const item = (chapterId: string): ReviewItem => ({
  key: `${chapterId}::q::1`, chapterId, questionId: 'q', subQuestionId: '1', box: 0, dueAt: 0,
  wrongCount: 1, correctCount: 0, createdAt: at, updatedAt: at,
});
const solved = { 'el1_A::q1': at, 'eg1_1::q1': new Date(2026, 11, 22, 12).getTime() };

describe('先生に出す件数はクラスの科目だけ', () => {
  it('他の科目の解いた記録と誤答は数えず、学習した日は残す', () => {
    const out = scopeProgressToSubject(solved, [item('el1_A'), item('eg1_1')], ['2026-12-25'], 'english_listening');
    expect(Object.keys(out.solved)).toEqual(['el1_A::q1']);
    expect(out.reviewItems.map((x) => x.chapterId)).toEqual(['el1_A']);
    expect(out.answerDays).toEqual(['2026-12-20', '2026-12-22', '2026-12-25']);
  });

  it('科目が分からないクラスは絞らない（全部0にしない）', () => {
    const out = scopeProgressToSubject(solved, [item('el1_A')], [], 'chemistry');
    expect(Object.keys(out.solved)).toHaveLength(2);
    expect(out.reviewItems).toHaveLength(1);
  });

  it('教材の章IDは、すべてその科目と判定できる（絞り込みで取りこぼさない）', () => {
    for (const s of SUBJECT_REGISTRY) {
      const chapters = getChapterCatalog(s.id);
      expect(chapters.length).toBeGreaterThan(0);
      expect(chapters.filter((c) => subjectOfChapterId(c.id) !== s.id)).toEqual([]);
    }
  });
});

describe('先生に出す形式別の正答率', () => {
  const track = { total: 1, correct: 1, firstN: 1, firstC: 1, recentN: 1, recentC: 1, bins: [] };
  const outcomes: SyncedOutcomesSummary = {
    v: 1, firstDay: '2026-12-01', daily: { '2026-12-25': 3 },
    battles: { total: 1, toReview: 0, toPractice: 0, converted: 0 },
    formats: { listening_short: track, grammar: track, toeic_p5: track, vocab_quiz: track, other_subject: track },
  };

  it('リスニングのクラスには、文法・TOEIC・他教科を出さない', () => {
    const out = scopeOutcomesToSubject(outcomes, 'english_listening')!;
    expect(Object.keys(out.formats)).toEqual(['listening_short', 'vocab_quiz']);
    expect(out.daily).toEqual(outcomes.daily);
    expect(Object.keys(outcomes.formats)).toHaveLength(5);
  });

  it('記録が無い生徒は、そのまま無し', () => {
    expect(scopeOutcomesToSubject(null, 'english_grammar')).toBeNull();
  });
});
