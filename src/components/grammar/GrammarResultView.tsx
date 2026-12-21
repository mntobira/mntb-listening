/**
 * 英文法（第1〜20章）専用：2段構成の結果＆解説画面
 *
 * ■ 流れ（1問ずつの細切れページは作らず、結果画面とカード一覧解説の両方を活かす）
 *   1. 結果画面（`step === 'summary'`・初期表示）：
 *      ・`ResultInsight`（大きな正答率リング・正解数・所要時間・挑戦回数・前回比・自己ベスト・満点3回目標・単元内の回の棒グラフ）
 *      ・問1〜問5の正誤チップ（タップで該当問のカード解説へ直接ジャンプ）
 *      ・`ResultStage`（とびら君イラスト／全問正解動画・吹き出し・今回獲得したマナコイン＆XP）
 *      ・下部アクション：主ボタン「詳しい解説・答え合わせを見る」＋「単元一覧」「誤答だけ解き直す」「第N+1回へ」
 *   2. 詳しい解説・答え合わせ（`step === 'detail'`）：
 *      ・演習画面そのままの白カード一覧（1問ずつのページ送りではなく全問を1ページで一覧確認）
 *      ・インライン `[誤答 → 正解]` 空所・番号つき黄色マーカー `¹` `²`・和訳・要点・音声・着眼点・4択正誤理由・プラス解説
 *      ・「← 結果に戻る」でいつでも結果画面へ戻れる
 */
import React, { useEffect, useMemo, useState } from 'react';
import { auth } from '../../firebase';
import type { Chapter, Problem } from '../../types/curriculum';
import type { ReviewTargetItem } from '../../utils/reviewFocus';
import { saveQuestionNote } from '../../utils/questionNote';
import { notify } from '../../utils/dialog';
import { formatText } from '../../utils/textFormatter';
import { logRejection } from '../../utils/reportError';
import { readJsonArray } from '../../utils/safeLocalStorage';
import {
  CardResultShell,
  buildRetryTargets,
  resolveSingleQuestionIndex,
  scopeQuestionsByRange,
  statusLabelJa,
  useCardResultNavigation,
  useStudySessionReward,
  type CardResultEntryBase,
  type CardResultStep,
} from '../explanation/CardResultShell';
import {
  buildGrammarSubReviews,
  prefersMobileSingleColumnGrammarChoices,
  prefersSingleColumnGrammarChoices,
  type GrammarSubReview,
} from './grammarPageModel';
import {
  GrammarCompactReview,
  GrammarQuestionStem,
} from './GrammarQuestionCardParts';
import { stopGrammarSpeech } from './grammarSpeech';
import '../step-explanation.css';
import './grammar-page.css';

export interface GrammarResultViewProps {
  mode: 'mini_test' | 'practice';
  chapter: Chapter;
  answers: Record<string, string>;
  onBack: () => void;
  onReturnToBattle?: () => void;
  isGuest: boolean;
  resultTotalCorrect?: number;
  resultTotalJudgeable?: number;
  resultTotalTimeSec?: number;
  questionRange?: { startIndex: number; endIndex: number } | null;
  onRetryWrong?: (targets: ReviewTargetItem[]) => void;
  onNextAction?: () => void;
  nextActionLabel?: string;
  onHome?: () => void;
  /** テスト等で初期ステップを指定したい場合（通常は 'summary'＝結果画面から開始） */
  initialStep?: CardResultStep;
}

interface ScopedReviewEntry extends CardResultEntryBase {
  problem: Problem;
  problemIndex: number;
  rev: GrammarSubReview;
}

export function GrammarResultView({
  mode,
  chapter,
  answers,
  onBack,
  onReturnToBattle,
  isGuest,
  resultTotalCorrect,
  resultTotalJudgeable,
  resultTotalTimeSec,
  questionRange,
  onRetryWrong,
  onNextAction,
  nextActionLabel,
  onHome,
  initialStep = 'summary',
}: GrammarResultViewProps) {
  const allQuestions: Problem[] =
    mode === 'mini_test' ? chapter.miniTest || [] : chapter.practiceProblems || [];

  const singleIndex = useMemo(
    () => resolveSingleQuestionIndex(questionRange, allQuestions.length),
    [questionRange, allQuestions.length],
  );

  const scopedQuestions = useMemo(
    () => scopeQuestionsByRange(allQuestions, questionRange),
    [allQuestions, questionRange],
  );

  const entries: ScopedReviewEntry[] = useMemo(() => {
    const out: ScopedReviewEntry[] = [];
    let serial = 1;
    for (const { problem, problemIndex } of scopedQuestions) {
      const revs = buildGrammarSubReviews(problem, answers, serial);
      for (const rev of revs) {
        out.push({
          id: rev.sq.id,
          no: rev.displayNo,
          problemId: problem.id,
          status: rev.status,
          problem,
          problemIndex,
          rev,
        });
        serial += 1;
      }
    }
    return out;
  }, [scopedQuestions, answers]);

  const totalCount = entries.length || resultTotalJudgeable || 0;
  const computedCorrect = entries.filter((e) => e.status === 'correct').length;
  const correctCount = entries.length > 0 ? computedCorrect : resultTotalCorrect ?? 0;
  const wrongEntries = entries.filter((e) => e.status !== 'correct');
  const wrongCount = wrongEntries.length;
  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const studyReward = useStudySessionReward('grammarResult.subscribeStudySession');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const {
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
  } = useCardResultNavigation({
    entries,
    itemIdPrefix: 'gp-res-item-',
    initialStep,
    onBeforeOpenDetail: stopGrammarSpeech,
    onBeforeBackToSummary: () => {
      stopGrammarSpeech();
      setSpeakingKey(null);
    },
  });

  useEffect(() => {
    return () => stopGrammarSpeech();
  }, []);

  const noteUid = auth.currentUser?.uid || 'guest';
  const [savedNotes, setSavedNotes] = useState<Record<string, boolean>>(() => {
    const existing = readJsonArray<{ chapterId?: string; questionId?: string }>(
      `notes_${noteUid}`,
    );
    const map: Record<string, boolean> = {};
    for (const n of existing) {
      if (n.chapterId === chapter.id && n.questionId) {
        map[n.questionId] = true;
      }
    }
    return map;
  });

  const handleSaveNote = (problem: Problem, problemIndex: number) => {
    if (savedNotes[problem.id]) return;
    try {
      saveQuestionNote({
        uid: noteUid,
        question: problem,
        chapter,
        questionIndex: problemIndex + 1,
      });
      setSavedNotes((prev) => ({ ...prev, [problem.id]: true }));
      notify(
        isGuest
          ? 'ノートに保存しました！（ゲスト利用のため、この端末に保存されます）'
          : 'ノートに保存しました！',
      );
    } catch (e) {
      logRejection('grammarResult.saveNote')(e);
      notify('保存に失敗しました。');
    }
  };

  const retryTargets = useMemo(() => buildRetryTargets(wrongEntries), [wrongEntries]);
  const visibleEntries =
    filter === 'wrong' ? entries.filter((e) => e.status !== 'correct') : entries;

  return (
    <CardResultShell
      variant="grammar"
      chapter={chapter}
      allQuestions={allQuestions}
      scopedQuestions={scopedQuestions}
      singleIndex={singleIndex}
      resultTotalTimeSec={resultTotalTimeSec}
      entries={entries}
      correctCount={correctCount}
      totalCount={totalCount}
      wrongCount={wrongCount}
      pct={pct}
      studyReward={studyReward}
      isGuest={isGuest}
      step={step}
      filter={filter}
      onFilterChange={setFilter}
      onSetAllOpen={setAllOpen}
      onOpenDetail={openDetailScreen}
      onBackToSummary={backToSummaryScreen}
      onJumpToQuestion={jumpToQuestion}
      scrollRef={scrollRef}
      onBack={onBack}
      onReturnToBattle={onReturnToBattle}
      retryTargets={retryTargets}
      onRetryWrong={onRetryWrong}
      onNextAction={onNextAction}
      nextActionLabel={nextActionLabel}
      onHome={onHome}
      summarySectionAriaLabel="設問ごとの正誤一覧"
      summaryChipsMinCount={1}
      detailNavLayout="navrow"
      wrongFilterLabel="誤答のみ"
      formatChipAriaLabel={(entry, action) =>
        action === 'view'
          ? `問${entry.no}（${statusLabelJa(entry.status)}）の解説を見る`
          : `問${entry.no}（${statusLabelJa(entry.status)}）へ移動`
      }
    >
      {visibleEntries.map(({ problem, problemIndex, rev }) => {
        const {
          sq,
          displayNo,
          focusLabel,
          stem,
          choices,
          cues,
          chosen,
          status,
          filledWord,
          correctWord,
        } = rev;
        const choiceTextsList = choices.map((c) => c.text);
        const singleCol = prefersSingleColumnGrammarChoices(choiceTextsList);
        const mobileSingleCol = prefersMobileSingleColumnGrammarChoices(choiceTextsList);
        const labelId = `gp-res-q-${sq.id}`;
        const isOpen = openEx[sq.id] ?? status !== 'correct';

        return (
          <article
            key={sq.id}
            id={`gp-res-item-${sq.id}`}
            className="gp-item"
            data-status={status}
            data-grammar-question={displayNo}
          >
            <GrammarQuestionStem
              displayNo={displayNo}
              stem={stem}
              filled={status === 'correct' ? correctWord : filledWord}
              correctWord={correctWord}
              result={
                status === 'correct' ? 'right' : status === 'wrong' ? 'wrong' : 'blank'
              }
              unansweredTag={status === 'blank'}
              focusLabel={focusLabel}
              labelId={labelId}
              cues={cues}
            />

            <div
              role="group"
              aria-labelledby={labelId}
              aria-disabled="true"
              className={`gp-choices is-scored${singleCol ? ' is-single' : ''}${
                mobileSingleCol ? ' is-mobile-single' : ''
              }`}
            >
              {choices.map((c) => {
                const checked = chosen === c.mark;
                const tone = c.correct ? 'right' : checked ? 'wrong' : undefined;
                return (
                  <div
                    key={c.mark}
                    className="gp-choice"
                    data-checked={checked || undefined}
                    data-result={tone}
                  >
                    <span className="gp-bubble" aria-hidden="true">
                      {c.numberLabel}
                    </span>
                    <span className="gp-choice-body">
                      <span className="gp-choice-text" lang="en">
                        {formatText(c.text, [], { prose: true, noMath: true })}
                      </span>
                    </span>
                    {(c.correct || checked) && (
                      <span
                        className="gp-choice-badge"
                        data-tone={c.correct ? 'right' : 'wrong'}
                      >
                        {c.correct && checked
                          ? 'あなた・正解'
                          : c.correct
                          ? '正解'
                          : 'あなた'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <GrammarCompactReview
              review={rev}
              isOpen={isOpen}
              onToggleOpen={(next) =>
                setOpenEx((prev) => ({ ...prev, [sq.id]: next }))
              }
              saved={Boolean(savedNotes[problem.id])}
              onSaveNote={() => handleSaveNote(problem, problemIndex)}
              speakingKey={speakingKey}
              setSpeakingKey={setSpeakingKey}
            />
          </article>
        );
      })}
    </CardResultShell>
  );
}
