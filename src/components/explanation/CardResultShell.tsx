/**
 * カード型演習（英文法・TOEIC）の2段構成「結果＆答え合わせ」画面の共通シェル・フック・純粋ヘルパー。
 *
 * `GrammarResultView` と `ToeicResultView` で重複していた以下の構造を一元化する：
 *   - 対象問題範囲の解決（`resolveSingleQuestionIndex` / `scopeQuestionsByRange`）
 *   - 所要時間・回タイトル整形（`formatResultDuration` / `formatRoundSubTitle`）
 *   - 誤答リトライ対象リスト構築（`buildRetryTargets`）
 *   - 学習報酬（マナコイン・XP）の購読フック（`useStudySessionReward`）
 *   - 2段ステップ（summary / detail）・フィルタ・全開/全閉・設問ジャンプ管理（`useCardResultNavigation`）
 *   - 共通ヘッダー・summary 画面・detail サマリーバー・下部アクションバー（`CardResultShell`）
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Flag,
  Home,
  RotateCcw,
} from 'lucide-react';
import { QUESTION_REPORT_FORM_URL } from '../../features/legal/legalText';
import type { Chapter, Problem } from '../../types/curriculum';
import type { ReviewTargetItem } from '../../utils/reviewFocus';
import { logRejection } from '../../utils/reportError';
import { ResultInsight } from './ResultInsight';
import { ResultStage } from './ResultSummary';

export type CardResultStep = 'summary' | 'detail';
export type CardResultStatus = 'correct' | 'wrong' | 'blank';
export type CardResultFilter = 'all' | 'wrong';

export interface CardResultEntryBase {
  /** 設問（SubQuestion）の一意ID */
  id: string;
  /** 画面上の設問番号 */
  no: number;
  /** 所属する大問（Problem）のID */
  problemId: string;
  /** 採点状態 */
  status: CardResultStatus;
}

export interface StudyRewardSummary {
  coins: number;
  xp: number;
  count: number;
}

export interface ScopedQuestion {
  problem: Problem;
  problemIndex: number;
}

export type QuestionRange = { startIndex: number; endIndex: number } | null | undefined;

export function formatResultDuration(sec?: number): string {
  if (!sec || sec <= 0) return '';
  const s = Math.max(1, Math.round(sec));
  if (s < 60) return `${s}秒`;
  return `${Math.floor(s / 60)}分${String(s % 60).padStart(2, '0')}秒`;
}

export function resolveSingleQuestionIndex(
  questionRange: QuestionRange,
  totalQuestions: number,
): number | null {
  if (!questionRange || questionRange.startIndex !== questionRange.endIndex) return null;
  if (totalQuestions === 0) return null;
  return Math.min(Math.max(0, questionRange.startIndex), totalQuestions - 1);
}

export function scopeQuestionsByRange(
  allQuestions: readonly Problem[],
  questionRange: QuestionRange,
): ScopedQuestion[] {
  if (!questionRange) {
    return allQuestions.map((problem, problemIndex) => ({ problem, problemIndex }));
  }
  const last = Math.max(0, allQuestions.length - 1);
  const start = Math.min(Math.max(0, questionRange.startIndex), last);
  const end = Math.min(Math.max(start, questionRange.endIndex), last);
  return allQuestions.slice(start, end + 1).map((problem, offset) => ({
    problem,
    problemIndex: start + offset,
  }));
}

export function buildRetryTargets(
  wrongEntries: ReadonlyArray<Pick<CardResultEntryBase, 'id' | 'problemId'>>,
): ReviewTargetItem[] {
  const byProblem = new Map<string, string[]>();
  for (const e of wrongEntries) {
    const arr = byProblem.get(e.problemId) || [];
    arr.push(e.id);
    byProblem.set(e.problemId, arr);
  }
  return [...byProblem.entries()].map(([questionId, subQuestionIds]) => ({
    questionId,
    subQuestionIds,
  }));
}

export function formatRoundSubTitle(scopedQuestions: readonly ScopedQuestion[]): string {
  if (scopedQuestions.length === 1) {
    return scopedQuestions[0].problem.category || `第${scopedQuestions[0].problemIndex + 1}回`;
  }
  return `全${scopedQuestions.length}回`;
}

export function statusSymbol(status: CardResultStatus): string {
  return status === 'correct' ? '○' : status === 'wrong' ? '×' : '−';
}

export function statusLabelJa(status: CardResultStatus): string {
  return status === 'correct' ? '正解' : status === 'wrong' ? '不正解' : '未回答';
}

export function useStudySessionReward(logContext: string): StudyRewardSummary | null {
  const [studyReward, setStudyReward] = useState<StudyRewardSummary | null>(null);
  useEffect(() => {
    let off = () => {};
    let alive = true;
    void import('../../battle/data/growthStore')
      .then(({ currentStudySession, subscribeStudySession }) => {
        if (!alive) return;
        setStudyReward(currentStudySession());
        off = subscribeStudySession(setStudyReward);
      })
      .catch(logRejection(logContext));
    return () => {
      alive = false;
      off();
    };
  }, [logContext]);
  return studyReward;
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

export interface UseCardResultNavigationOptions {
  entries: readonly CardResultEntryBase[];
  /** DOM の各設問カード id の接頭辞（例: `gp-res-item-` / `tp-res-item-`） */
  itemIdPrefix: string;
  initialStep: CardResultStep;
  onBeforeOpenDetail?: () => void;
  onBeforeBackToSummary?: () => void;
}

export function useCardResultNavigation({
  entries,
  itemIdPrefix,
  initialStep,
  onBeforeOpenDetail,
  onBeforeBackToSummary,
}: UseCardResultNavigationOptions) {
  const [step, setStep] = useState<CardResultStep>(initialStep);
  const [filter, setFilter] = useState<CardResultFilter>('all');
  const [openEx, setOpenEx] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const ensureVisibleFilter = (targetSqId?: string) => {
    if (targetSqId && filter === 'wrong') {
      const hit = entries.find((e) => e.id === targetSqId);
      if (hit?.status === 'correct') setFilter('all');
    }
  };

  const setAllOpen = (open: boolean) => {
    const next: Record<string, boolean> = {};
    for (const e of entries) {
      next[e.id] = open;
    }
    setOpenEx(next);
  };

  const openDetailScreen = (targetSqId?: string) => {
    onBeforeOpenDetail?.();
    ensureVisibleFilter(targetSqId);
    setStep('detail');
    window.requestAnimationFrame(() => {
      if (targetSqId) {
        const el = document.getElementById(`${itemIdPrefix}${targetSqId}`);
        if (el) {
          el.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
          return;
        }
      }
      scrollRef.current?.scrollTo({ top: 0 });
    });
  };

  const backToSummaryScreen = () => {
    onBeforeBackToSummary?.();
    setStep('summary');
    window.requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: 0 });
    });
  };

  const jumpToQuestion = (sqId: string) => {
    ensureVisibleFilter(sqId);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`${itemIdPrefix}${sqId}`);
      el?.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
    });
  };

  return {
    step,
    filter,
    setFilter,
    openEx,
    setOpenEx,
    scrollRef,
    setAllOpen,
    openDetailScreen,
    backToSummaryScreen,
    jumpToQuestion,
  };
}

interface ResultJumpStripProps {
  entries: readonly CardResultEntryBase[];
  action: 'view' | 'move';
  onSelect: (sqId: string) => void;
  formatAriaLabel: (entry: CardResultEntryBase, action: 'view' | 'move') => string;
}

function ResultJumpStrip({ entries, action, onSelect, formatAriaLabel }: ResultJumpStripProps) {
  return (
    <ol className="gp-jump-strip" aria-label="設問ごとの正誤">
      {entries.map((entry) => (
        <li key={entry.id}>
          <button
            type="button"
            className="gp-jump-chip"
            data-result={entry.status}
            onClick={() => onSelect(entry.id)}
            aria-label={formatAriaLabel(entry, action)}
          >
            <span>{entry.no}</span>
            <b aria-hidden="true">{statusSymbol(entry.status)}</b>
          </button>
        </li>
      ))}
    </ol>
  );
}

interface ResultSubActionsProps {
  onBack: () => void;
  retryTargets: readonly ReviewTargetItem[];
  wrongCount: number;
  onRetryWrong?: (targets: ReviewTargetItem[]) => void;
  onNextAction?: () => void;
  nextActionLabel?: string;
  onHome?: () => void;
  markNextButton?: boolean;
}

function ResultSubActions({
  onBack,
  retryTargets,
  wrongCount,
  onRetryWrong,
  onNextAction,
  nextActionLabel,
  onHome,
  markNextButton = false,
}: ResultSubActionsProps) {
  return (
    <>
      <button type="button" className="gp-btn gp-btn-sub" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>一覧</span>
      </button>

      {retryTargets.length > 0 && onRetryWrong && (
        <button
          type="button"
          className="gp-btn gp-btn-retry"
          onClick={() => onRetryWrong([...retryTargets])}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>解き直す ({wrongCount})</span>
        </button>
      )}

      {onNextAction ? (
        <button
          type="button"
          className="gp-btn gp-btn-main"
          data-summary-next={markNextButton || undefined}
          onClick={onNextAction}
        >
          <span>{nextActionLabel ? `${nextActionLabel}へ` : '次へ進む'}</span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      ) : (
        onHome && (
          <button type="button" className="gp-btn gp-btn-main" onClick={onHome}>
            <Home size={16} aria-hidden="true" />
            <span>ホームへ</span>
          </button>
        )
      )}
    </>
  );
}

export interface CardResultShellProps {
  variant: 'grammar' | 'toeic';
  chapter: Chapter;
  allQuestions: Problem[];
  scopedQuestions: readonly ScopedQuestion[];
  singleIndex: number | null;
  resultTotalTimeSec?: number;
  entries: readonly CardResultEntryBase[];
  correctCount: number;
  totalCount: number;
  wrongCount: number;
  pct: number;
  studyReward: StudyRewardSummary | null;
  isGuest: boolean;
  step: CardResultStep;
  filter: CardResultFilter;
  onFilterChange: (next: CardResultFilter) => void;
  onSetAllOpen: (open: boolean) => void;
  onOpenDetail: (targetSqId?: string) => void;
  onBackToSummary: () => void;
  onJumpToQuestion: (sqId: string) => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onBack: () => void;
  onReturnToBattle?: () => void;
  retryTargets: readonly ReviewTargetItem[];
  onRetryWrong?: (targets: ReviewTargetItem[]) => void;
  onNextAction?: () => void;
  nextActionLabel?: string;
  onHome?: () => void;
  summarySectionAriaLabel: string;
  summaryExtra?: React.ReactNode;
  summaryChipsMinCount?: number;
  detailExtra?: React.ReactNode;
  detailNavLayout: 'navrow' | 'toolbar';
  wrongFilterLabel: string;
  formatChipAriaLabel: (entry: CardResultEntryBase, action: 'view' | 'move') => string;
  children: React.ReactNode;
}

export function CardResultShell({
  variant,
  chapter,
  allQuestions,
  scopedQuestions,
  singleIndex,
  resultTotalTimeSec,
  entries,
  correctCount,
  totalCount,
  wrongCount,
  pct,
  studyReward,
  isGuest,
  step,
  filter,
  onFilterChange,
  onSetAllOpen,
  onOpenDetail,
  onBackToSummary,
  onJumpToQuestion,
  scrollRef,
  onBack,
  onReturnToBattle,
  retryTargets,
  onRetryWrong,
  onNextAction,
  nextActionLabel,
  onHome,
  summarySectionAriaLabel,
  summaryExtra,
  summaryChipsMinCount = 1,
  detailExtra,
  detailNavLayout,
  wrongFilterLabel,
  formatChipAriaLabel,
  children,
}: CardResultShellProps) {
  const durationText = formatResultDuration(resultTotalTimeSec);
  const roundSubTitle = formatRoundSubTitle(scopedQuestions);
  const showSummaryChips = entries.length >= summaryChipsMinCount;
  const showSummaryQCard = Boolean(summaryExtra) || showSummaryChips;

  const filterPills = wrongCount > 0 && (
    <div className="gp-filter-pills" role="group" aria-label="問題の絞り込み">
      <button
        type="button"
        className="gp-filter-pill"
        data-active={filter === 'all' || undefined}
        onClick={() => onFilterChange('all')}
      >
        全問 ({entries.length})
      </button>
      <button
        type="button"
        className="gp-filter-pill"
        data-active={filter === 'wrong' || undefined}
        onClick={() => onFilterChange('wrong')}
      >
        {wrongFilterLabel} ({wrongCount})
      </button>
    </div>
  );

  return (
    <div
      className="gp-root"
      data-grammar-result={variant === 'grammar' || undefined}
      data-toeic-result={variant === 'toeic' || undefined}
      data-result-step={step}
    >
      {onReturnToBattle && (
        <button type="button" onClick={onReturnToBattle} className="gp-battle-return">
          バトル結果・解説に戻る
        </button>
      )}

      <header className="gp-head" data-quiz-header>
        {step === 'detail' ? (
          <button
            type="button"
            className="gp-back-summary"
            data-back-to-summary
            onClick={onBackToSummary}
            aria-label="結果画面に戻る"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>結果へ</span>
          </button>
        ) : (
          <button
            type="button"
            className="gp-back"
            onClick={onBack}
            aria-label="単元一覧に戻る"
            title="単元一覧に戻る"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
        )}
        <span className="gp-mode gp-mode-done">
          {step === 'summary' ? '演習結果' : '答え合わせ'}
        </span>
        <div className="gp-title-wrap">
          <h2 className="gp-title">{chapter.abstractTitle || chapter.realTitle}</h2>
          <p className="gp-sub">{roundSubTitle}</p>
        </div>
        {onHome && (
          <button
            type="button"
            className="gp-home-btn"
            onClick={onHome}
            aria-label="ホームへ戻る"
            title="ホームへ戻る"
          >
            <Home size={17} aria-hidden="true" />
          </button>
        )}
      </header>

      {step === 'summary' ? (
        <>
          <div ref={scrollRef} className="gp-scroll">
            <div className="gp-result-summary-body">
              <ResultInsight
                chapterId={chapter.id}
                allQuestions={allQuestions}
                singleIndex={singleIndex}
                correct={correctCount}
                judgeable={totalCount}
                timeSec={resultTotalTimeSec ?? 0}
              />

              {showSummaryQCard && (
                <section className="gp-result-qcard" aria-label={summarySectionAriaLabel}>
                  {summaryExtra}
                  {showSummaryChips && (
                    <>
                      <div className="gp-result-qcard-head">
                        <span>設問ごとの結果</span>
                        <span className="gp-result-qcard-hint">番号を押すとその解説へ移動</span>
                      </div>
                      <ResultJumpStrip
                        entries={entries}
                        action="view"
                        onSelect={(id) => onOpenDetail(id)}
                        formatAriaLabel={formatChipAriaLabel}
                      />
                    </>
                  )}
                </section>
              )}

              <ResultStage
                resultTotalJudgeable={totalCount}
                resultTotalCorrect={correctCount}
                studyReward={studyReward}
                isGuest={isGuest}
              />

              <a
                className="practice-report-link"
                data-practice-report
                href={QUESTION_REPORT_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Flag size={15} aria-hidden="true" />
                この問題の不具合を報告する
              </a>
            </div>
          </div>

          <footer className="gp-summary-foot" data-practice-summary-actions>
            <div className="gp-summary-foot-inner">
              <button
                type="button"
                className="gp-btn-detail"
                data-practice-open-detail
                onClick={() => onOpenDetail()}
              >
                <BookOpen size={18} aria-hidden="true" />
                <span className="gp-btn-detail-label">詳しい解説・答え合わせを見る</span>
                {wrongCount > 0 ? (
                  <span className="gp-btn-detail-badge">誤答 {wrongCount}問</span>
                ) : (
                  <span className="gp-btn-detail-badge is-perfect">全問正解</span>
                )}
                <ChevronRight size={18} aria-hidden="true" />
              </button>

              <div className="gp-summary-subactions">
                <ResultSubActions
                  onBack={onBack}
                  retryTargets={retryTargets}
                  wrongCount={wrongCount}
                  onRetryWrong={onRetryWrong}
                  onNextAction={onNextAction}
                  nextActionLabel={nextActionLabel}
                  onHome={onHome}
                  markNextButton
                />
              </div>
            </div>
          </footer>
        </>
      ) : (
        <>
          <div ref={scrollRef} className="gp-scroll">
            <section
              className="gp-summary"
              data-perfect={wrongCount === 0 && totalCount > 0 ? true : undefined}
              aria-label="演習結果サマリー"
            >
              <div className="gp-summary-top">
                <div className="gp-score-row">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span className="gp-score-fraction">
                    <b>{correctCount}</b>
                    <small>/{totalCount}問正解</small>
                  </span>
                  <span className="gp-score-pct">{pct}%</span>
                  {durationText && (
                    <span className="gp-pill-meta">
                      <Clock size={12} aria-hidden="true" />
                      <span>{durationText}</span>
                    </span>
                  )}
                  {!isGuest && studyReward && studyReward.coins > 0 && (
                    <span className="gp-pill-meta gp-pill-coin">
                      <Coins size={12} aria-hidden="true" />
                      <span>+{studyReward.coins}</span>
                    </span>
                  )}
                </div>

                <div className="gp-bulk-btns">
                  <button
                    type="button"
                    className="gp-bulk-btn"
                    onClick={() => onSetAllOpen(true)}
                  >
                    全開
                  </button>
                  <button
                    type="button"
                    className="gp-bulk-btn"
                    onClick={() => onSetAllOpen(false)}
                  >
                    全閉
                  </button>
                </div>
              </div>

              {detailExtra}

              {detailNavLayout === 'navrow' ? (
                (entries.length > 1 || wrongCount > 0) && (
                  <div className="gp-summary-navrow">
                    {entries.length > 1 && (
                      <ResultJumpStrip
                        entries={entries}
                        action="move"
                        onSelect={onJumpToQuestion}
                        formatAriaLabel={formatChipAriaLabel}
                      />
                    )}
                    {filterPills}
                  </div>
                )
              ) : (
                <>
                  {entries.length > 1 && (
                    <ResultJumpStrip
                      entries={entries}
                      action="move"
                      onSelect={onJumpToQuestion}
                      formatAriaLabel={formatChipAriaLabel}
                    />
                  )}
                  {filterPills && <div className="gp-toolbar">{filterPills}</div>}
                </>
              )}
            </section>

            <div className="gp-list is-scored">{children}</div>
          </div>

          <footer className="gp-foot">
            <ResultSubActions
              onBack={onBack}
              retryTargets={retryTargets}
              wrongCount={wrongCount}
              onRetryWrong={onRetryWrong}
              onNextAction={onNextAction}
              nextActionLabel={nextActionLabel}
              onHome={onHome}
            />
          </footer>
        </>
      )}
    </div>
  );
}
