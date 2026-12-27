import { describe, expect, it } from 'vitest';
import { buildStudentSummary } from '../src/utils/studySummary';
import { buildKantenReport } from '../src/utils/kantenReport';

const NOW = new Date(2026, 11, 26, 12).getTime();
const firstSolved = new Date(2026, 10, 1, 12).getTime();
const solved = { 'el1::q1': firstSolved };

describe('学習日の数え方（解き直しだけの日）', () => {
  const base = { uid: 'u', displayName: 'A', solved, reviewItems: [], masteredBox: 6, now: NOW };

  it('解答した日を渡すと、解き直しだけの日も学習日になる', () => {
    const summary = buildStudentSummary({ ...base, answerDays: ['2026-12-25', '2026-12-26'] });
    expect(summary.activeDaysIn14).toBe(2);
    expect(summary.lastStudiedAt).toBe('2026-12-26');
  });

  it('解答した日が無い記録は、今までどおり', () => {
    const summary = buildStudentSummary(base);
    expect(summary.activeDaysIn14).toBe(0);
    expect(summary.lastStudiedAt).toBe('2026-11-01');
  });

  it('観点別評価レポートも一覧と同じ数になる', () => {
    const report = buildKantenReport({ ...base, subjectLabel: '英語リスニング', chapters: [], answerDays: ['2026-12-26'] });
    expect(report.attitude.activeDaysIn14).toBe(1);
    expect(report.attitude.lastStudiedAt).toBe('2026-12-26');
  });
});
