import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Chapter, Problem } from '../src/types/curriculum';
import {
  CardResultShell,
  buildRetryTargets,
  formatResultDuration,
  formatRoundSubTitle,
  resolveSingleQuestionIndex,
  scopeQuestionsByRange,
  statusLabelJa,
  statusSymbol,
  type CardResultEntryBase,
} from '../src/components/explanation/CardResultShell';

function makeProblem(id: string, category = ''): Problem {
  return {
    id,
    category,
    text: '',
    subQuestions: [],
  } as unknown as Problem;
}

const dummyChapter: Chapter = {
  id: 'eg6_1',
  abstractTitle: 'テスト単元',
  realTitle: '実題テスト単元',
  practiceProblems: [],
  miniTest: [],
} as unknown as Chapter;

describe('CardResultShell の純粋ヘルパー', () => {
  it('formatResultDuration は秒と分秒を整形し、0以下や未指定では空文字を返す', () => {
    expect(formatResultDuration(undefined)).toBe('');
    expect(formatResultDuration(0)).toBe('');
    expect(formatResultDuration(-5)).toBe('');
    expect(formatResultDuration(0.2)).toBe('1秒');
    expect(formatResultDuration(42)).toBe('42秒');
    expect(formatResultDuration(60)).toBe('1分00秒');
    expect(formatResultDuration(125.6)).toBe('2分06秒');
  });

  it('resolveSingleQuestionIndex は単一範囲のみ有効なインデックスに丸めて返す', () => {
    expect(resolveSingleQuestionIndex(null, 5)).toBeNull();
    expect(resolveSingleQuestionIndex({ startIndex: 0, endIndex: 1 }, 5)).toBeNull();
    expect(resolveSingleQuestionIndex({ startIndex: 0, endIndex: 0 }, 0)).toBeNull();
    expect(resolveSingleQuestionIndex({ startIndex: -2, endIndex: -2 }, 5)).toBe(0);
    expect(resolveSingleQuestionIndex({ startIndex: 2, endIndex: 2 }, 5)).toBe(2);
    expect(resolveSingleQuestionIndex({ startIndex: 99, endIndex: 99 }, 5)).toBe(4);
  });

  it('scopeQuestionsByRange は範囲に応じて大問を切り出し、元のインデックスを保持する', () => {
    const problems = [makeProblem('p1'), makeProblem('p2'), makeProblem('p3'), makeProblem('p4')];
    expect(scopeQuestionsByRange(problems, null).map((x) => [x.problem.id, x.problemIndex])).toEqual([
      ['p1', 0],
      ['p2', 1],
      ['p3', 2],
      ['p4', 3],
    ]);
    expect(
      scopeQuestionsByRange(problems, { startIndex: 1, endIndex: 2 }).map((x) => [
        x.problem.id,
        x.problemIndex,
      ]),
    ).toEqual([
      ['p2', 1],
      ['p3', 2],
    ]);
    expect(
      scopeQuestionsByRange(problems, { startIndex: 2, endIndex: 1 }).map((x) => [
        x.problem.id,
        x.problemIndex,
      ]),
    ).toEqual([['p3', 2]]);
  });

  it('buildRetryTargets は大問IDごとに誤答設問IDを順序保持でまとめる', () => {
    const wrong = [
      { id: 's1', problemId: 'p1' },
      { id: 's2', problemId: 'p2' },
      { id: 's3', problemId: 'p1' },
    ];
    expect(buildRetryTargets(wrong)).toEqual([
      { questionId: 'p1', subQuestionIds: ['s1', 's3'] },
      { questionId: 'p2', subQuestionIds: ['s2'] },
    ]);
  });

  it('formatRoundSubTitle と statusSymbol / statusLabelJa が期待通りに変換する', () => {
    expect(formatRoundSubTitle([{ problem: makeProblem('p1', '第1回・基礎'), problemIndex: 0 }])).toBe(
      '第1回・基礎',
    );
    expect(formatRoundSubTitle([{ problem: makeProblem('p1'), problemIndex: 2 }])).toBe('第3回');
    expect(
      formatRoundSubTitle([
        { problem: makeProblem('p1'), problemIndex: 0 },
        { problem: makeProblem('p2'), problemIndex: 1 },
      ]),
    ).toBe('全2回');

    expect(statusSymbol('correct')).toBe('○');
    expect(statusSymbol('wrong')).toBe('×');
    expect(statusSymbol('blank')).toBe('−');
    expect(statusLabelJa('correct')).toBe('正解');
    expect(statusLabelJa('wrong')).toBe('不正解');
    expect(statusLabelJa('blank')).toBe('未回答');
  });
});

describe('CardResultShell のレンダリング', () => {
  const entries: CardResultEntryBase[] = [
    { id: 'q1', no: 1, problemId: 'p1', status: 'correct' },
    { id: 'q2', no: 2, problemId: 'p1', status: 'wrong' },
  ];
  const problems = [makeProblem('p1', '第1回')];
  const scrollRef = { current: null };

  const baseProps = {
    chapter: dummyChapter,
    allQuestions: problems,
    scopedQuestions: [{ problem: problems[0], problemIndex: 0 }],
    singleIndex: 0,
    resultTotalTimeSec: 75,
    entries,
    correctCount: 1,
    totalCount: 2,
    wrongCount: 1,
    pct: 50,
    studyReward: null,
    isGuest: true,
    filter: 'all' as const,
    onFilterChange: () => {},
    onSetAllOpen: () => {},
    onOpenDetail: () => {},
    onBackToSummary: () => {},
    onJumpToQuestion: () => {},
    scrollRef,
    onBack: () => {},
    retryTargets: [{ questionId: 'p1', subQuestionIds: ['q2'] }],
    onRetryWrong: () => {},
    summarySectionAriaLabel: '設問ごとの正誤一覧',
    wrongFilterLabel: '誤答のみ',
    formatChipAriaLabel: (e: CardResultEntryBase, action: 'view' | 'move') =>
      `問${e.no}:${action}`,
  };

  it('grammar / detail では navrow レイアウトと誤答フィルタ・子要素を描画する', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        CardResultShell,
        {
          ...baseProps,
          variant: 'grammar',
          step: 'detail',
          detailNavLayout: 'navrow',
        },
        React.createElement('div', { 'data-child-card': 'ok' }, 'card-body'),
      ),
    );
    expect(html).toContain('data-grammar-result="true"');
    expect(html).not.toContain('data-toeic-result');
    expect(html).toContain('gp-summary-navrow');
    expect(html).toContain('1分15秒');
    expect(html).toContain('誤答のみ (1)');
    expect(html).toContain('data-child-card="ok"');
  });

  it('toeic / summary では toolbar 側で使う extra と data-toeic-result を描画する', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        CardResultShell,
        {
          ...baseProps,
          variant: 'toeic',
          step: 'summary',
          detailNavLayout: 'toolbar',
          wrongFilterLabel: '誤答・未回答のみ',
          summaryExtra: React.createElement('p', { 'data-skill-extra': 'yes' }, '品詞 1/2'),
        },
        null,
      ),
    );
    expect(html).toContain('data-toeic-result="true"');
    expect(html).not.toContain('data-grammar-result');
    expect(html).toContain('data-skill-extra="yes"');
    expect(html).toContain('data-practice-open-detail');
    expect(html).toContain('誤答 1問');
  });
});
