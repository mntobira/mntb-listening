import { describe, expect, it } from 'vitest';
import { REVIEW_INTERVALS_DAYS, isDueForReview, type ReviewItem } from '../src/utils/reviewList';
import { buildChapterProgressRows, summarizeReviewDiscipline } from '../src/utils/studySummary';

const NOW = 1_800_000_000_000;
const last = REVIEW_INTERVALS_DAYS.length - 1;
const item = (key: string, box: number): ReviewItem => ({
  key, chapterId: 'el1', questionId: 'q1', subQuestionId: key, box, dueAt: NOW - 1000,
  wrongCount: 1, correctCount: box, createdAt: 1, updatedAt: 1,
});

describe('習得済みは復習の件数に数えない', () => {
  it('期限が過ぎていても、習得済みは対象外', () => {
    expect(isDueForReview(item('a', 0), NOW)).toBe(true);
    expect(isDueForReview(item('b', last), NOW)).toBe(false);
    expect(isDueForReview({ box: 0, dueAt: NOW + 1000 }, NOW)).toBe(false);
  });

  it('先生画面の期限超過と単元の復習待ちも同じ数え方', () => {
    const items = [item('a', 0), item('b', last)];
    const review = summarizeReviewDiscipline(items, last, NOW);
    expect(review).toMatchObject({ total: 2, overdue: 1, mastered: 1 });
    const rows = buildChapterProgressRows([{ id: 'el1', title: 'A', totalProblems: 1 }], {}, items, NOW);
    expect(rows[0]!.pendingReviews).toBe(1);
  });
});
