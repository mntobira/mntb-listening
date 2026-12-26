import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useElimination, ELIM_HINT_SEEN_KEY } from '../hooks/useElimination';
import { useExplanationReadTimer } from '../hooks/useExplanationReadTimer';
import { useIsDesktop } from '../hooks/useMediaQuery';
import { useLatest } from '../hooks/useLatest';
import { useMountEffect } from '../hooks/useMountEffect';
import { usePreventZoom } from '../hooks/usePreventZoom';
import { useQuestionDerived } from '../hooks/useQuestionDerived';
import { useQuizDraft } from '../hooks/useQuizDraft';
import { useQuizInputFocus } from '../hooks/useQuizInputFocus';
import { useQuizKeyboardNavigation } from '../hooks/useQuizKeyboardNavigation';
import { useVirtualKeyboard } from '../hooks/useVirtualKeyboard';
import { buildFigureNumberMap } from '../utils/figureNumbering';
import { classifyOutcomeFormat } from '../utils/learningOutcomes';
import { isShortAnswerType } from '../utils/quizBlanks';
import { createQuizFocusActions, createQuizStepActions } from '../utils/quizNavigationActions';
import { resolveQuizRange } from '../utils/quizRange';
import { discardUnscoredAnswers, loadRun, type ChapterRunState } from '../utils/quizRunState';
import { createScoreCurrentQuestion } from '../utils/quizScoring';
import { deriveQuizStepState } from '../utils/quizStepState';
import { logRejection } from '../utils/reportError';
import { safeGetItem } from '../utils/safeLocalStorage';
import { calcQuestionTimeLimit, type ScoreBreakdown } from '../utils/scoring';
import { recordQuizLifecycle, recordAnswerChange } from '../utils/solveStats';
import { safeSetItem } from '../utils/storageGuard';
import type { Chapter, Problem, SubQuestion } from '../types/curriculum';
import { AnswerPane } from './AnswerPane';
import { ExplanationScreen } from './ExplanationScreen';
import { ListeningBriefing } from './ListeningBriefing';
import { MobileFloatingBar } from './MobileFloatingBar';
import { MultipleChoiceControl } from './MultipleChoiceControl';
import { ProblemPane } from './ProblemPane';
import { QuizEmptyState } from './QuizEmptyState';
import { QuizHeader } from './QuizHeader';
import { QuizTimerBar } from './QuizTimerBar';
import { SortingControl } from './SortingControl';
import { GrammarPageQuiz } from './grammar/GrammarPageQuiz';
import { isGrammarPageChapterId } from './grammar/grammarPageModel';
import { ToeicPageQuiz } from './toeic/ToeicPageQuiz';
import { isToeicPageChapter } from './toeic/toeicPageModel';

interface QuizProps {
  mode: 'mini_test' | 'practice';
  chapter: Chapter;
  onFinish: (answers: Record<string, string>, result?: ChapterRunState) => void;
  onBack: () => void;
  onReturnToBattle?: () => void;
  isGuest: boolean;
  isMobileView?: boolean;
  onExplanationChange?: (isExplanation: boolean) => void;
  onScored?: (breakdown: ScoreBreakdown, meta: { timeLimit: number; timeUsed: number; questionId: string }) => void;
  /** 両端を含む章内の演習範囲。回を選んでも保存キーに使う章IDは変えない。 */
  questionRange?: { startIndex: number; endIndex: number } | null;
}

/** 専用のページ式演習と、共通の演習を振り分ける。 */
export function Quiz(props: QuizProps) {
  if (isToeicPageChapter(props.chapter?.id)) {
    const { isMobileView: _mobile, ...rest } = props;
    return <ToeicPageQuiz {...rest} />;
  }
  if (isGrammarPageChapterId(props.chapter?.id)) {
    const { isMobileView: _mobile, ...rest } = props;
    return <GrammarPageQuiz {...rest} />;
  }
  return <QuizBody {...props} />;
}

function QuizBody({ mode, chapter, onFinish, onBack, onReturnToBattle, isGuest, isMobileView, onExplanationChange, onScored, questionRange }: QuizProps) {
  // ===== タイマー & スコア用 state =====
  const [run, setRun] = useState<ChapterRunState>(() => loadRun(chapter.id, mode));
  const timeUsedRef = useRef(0); // タイマーから250msごとに通知される最新値
  const lastScoredQuestionRef = useRef<string | null>(null);
  // 記述/短答入力欄の参照を sub-question id 単位で保持（化学記号パレットの
  // カーソル位置挿入に使用）。
  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  // 「前へ/次へ」やキーボードの「次へ(next)」でフォーカスを移すとき、
  // 再レンダー後に描画前（同期）で確実に .focus() するための一時保持。
  // iOS でソフトキーボードが一瞬閉じてしまう不具合の防止に用いる。
  const pendingFocusIdRef = useRef<string | null>(null);
  // 問題文ペインのスクロールコンテナ。スマホでキーボード表示中に
  // 「いま入力している穴抜きのカッコ」（黄色ハイライト）へ自動スクロール
  // させるために使う（ご要望：「問題(穴抜きなどのカッコの場所)は見えるようにしたい」）。
  const problemScrollRef = useRef<HTMLDivElement | null>(null);
  const getInputRef = (sqId: string): React.RefObject<HTMLInputElement | HTMLTextAreaElement | null> => ({
    get current() {
      return inputRefs.current[sqId] ?? null;
    },
    set current(el: HTMLInputElement | HTMLTextAreaElement | null) {
      inputRefs.current[sqId] = el;
    },
  });

  const questions: Problem[] = mode === 'mini_test' ? chapter.miniTest : (chapter.practiceProblems || []);
  const {
    answers, setAnswers, currentQuestionIndex, setCurrentQuestionIndex,
    showingExplanation, setShowingExplanation, stepIndex, setStepIndex,
  } = useQuizDraft(chapter.id, mode, questions.length);

  // 解き方の記録：解説を開いていた秒数（匿名・運営だけが見る）
  useExplanationReadTimer(showingExplanation, classifyOutcomeFormat(chapter.id));

  // 解き方の記録：この単元を開いた回数（匿名・運営だけが見る）
  useEffect(() => { recordQuizLifecycle('open', classifyOutcomeFormat(chapter.id)); }, [chapter.id, mode]);

  // 一人で学ぶ：この単元を開いてからもらったマナコイン・XP を数え直す（結果画面に出す）
  useEffect(() => {
    void import('../battle/data/growthStore').then(({ resetStudySession }) => resetStudySession()).catch(logRejection('growth.resetStudySession'));
  }, [chapter.id, mode]);

  // 消去の状態は採点対象の解答とは別に管理する。
  const {
    eliminated,
    isEliminated,
    restoreOption,
    strikeOptionAnimated,
    justStruck,
    beginLongPress,
    endLongPress,
    longPressFired,
    elimHintOpen,
    setElimHintOpen,
    dismissElimHint,
  } = useElimination(chapter.id, mode);

  const [isProblemExpanded, setIsProblemExpanded] = useState(false);
  const [isProblemCollapsed, setIsProblemCollapsed] = useState(false);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [focusedSubId, setFocusedSubId] = useState<string | null>(null);
  const [mobileAnsIdx, setMobileAnsIdx] = useState(0);
  const [showingBriefing, setShowingBriefing] = useState(false);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  // スマホ（タッチ）並べ替え用：タップで選択中の要素インデックス。
  // 「1つ目タップで選択 → 2つ目タップで位置を入れ替え」に使う。
  // sqId 単位で管理し、別設問へ移ったら選択解除する。
  const [tapSortSelect, setTapSortSelect] = useState<{ sqId: string; index: number } | null>(null);
  // Score animation state
  const [showScoreAnimation, setShowScoreAnimation] = useState(false);
  const [scoreAnimationData, setScoreAnimationData] = useState<{
    breakdown: ScoreBreakdown;
    totalScore: number;
  } | null>(null);
  // スマホ/PC判定は共有フックに一元化（lg=1024px 以上をPCとみなす）。
  // isMobileView が渡された場合（スマホプレビュー枠）はそれを優先する。
  const isDesktop = useIsDesktop(isMobileView !== undefined ? !isMobileView : undefined);

  const clearUnscoredAnswers = (index: number) => {
    setAnswers((prev) => discardUnscoredAnswers(questions[index], run, prev));
  };
  const clearUnscoredAnswersRef = useLatest(clearUnscoredAnswers);
  const prevQuestionIndexRef = useRef(currentQuestionIndex);

  // 大問が切り替わるときだけタイマー・ハイライトを戻し、離れた大問の未提出解答を破棄する。
  useEffect(() => {
    setHighlights([]);
    timeUsedRef.current = 0;
    lastScoredQuestionRef.current = null;
    const leftIndex = prevQuestionIndexRef.current;
    if (leftIndex !== currentQuestionIndex) {
      clearUnscoredAnswersRef.current(leftIndex);
      prevQuestionIndexRef.current = currentQuestionIndex;
    }
  }, [currentQuestionIndex, clearUnscoredAnswersRef]);

  // 端末から復元した解説表示も App のビューポート制御へ通知する。
  const onExplanationChangeRef = useLatest(onExplanationChange);
  useEffect(() => {
    if (onExplanationChangeRef.current) onExplanationChangeRef.current(showingExplanation);
  }, [showingExplanation, onExplanationChangeRef]);

  // 解答中だけズームを抑止する。viewport の変更は App が担当する。
  usePreventZoom({ enabled: !showingExplanation, blockGesture: true });
  // 解説へ移る瞬間: スクロール位置を最上部へ（viewport は App 側が制御）
  useEffect(() => {
    if (showingExplanation) window.scrollTo(0, 0);
  }, [showingExplanation]);

  useEffect(() => {
    if (!showingExplanation) {
      window.scrollTo(0, 0);
    }
  }, [currentQuestionIndex, showingExplanation]);

  // ソフトキーボードの表示/非表示と、入力バーを貼り付ける位置（hooks/useVirtualKeyboard.ts）。
  // キーボードが閉じたら、テキスト入力の設問だけフォーカスを外して通常表示に戻す（要件1）。
  // ただし選択式・並べ替え等のテキスト非入力設問は元々キーボードを
  // 開かないため、この resize 起因の解除対象から除外する
  // （除外しないと固定パネルが即座に閉じてしまう）。
  const { keyboardVisible, keyboardOffset } = useVirtualKeyboard(() => {
    setFocusedSubId((prev) => {
      if (!prev) return prev;
      const cur = (currentQuestionRef.current?.subQuestions || []).find(
        (sq) => sq.id === prev
      );
      const isText = cur && (isShortAnswerType(cur) || cur.type === 'descriptive');
      return isText ? null : prev;
    });
  });

  const elimHintOpenRef = useLatest(elimHintOpen);
  useEffect(() => {
    setFocusedSubId(null);
    setTapSortSelect(null);
    setMobileAnsIdx(0);
    setIsProblemCollapsed(false);
    // 初回の操作説明だけを自動で閉じる。手動で開いた場合は閉じない。
    if (currentQuestionIndex > 0 && elimHintOpenRef.current && safeGetItem(ELIM_HINT_SEEN_KEY) !== 'true') {
      safeSetItem(ELIM_HINT_SEEN_KEY, 'true');
      setElimHintOpen(false);
    }
  }, [currentQuestionIndex, elimHintOpenRef, setElimHintOpen]);

  // 選んだ解答欄へのフォーカス・スクロール（effect 3つ。順番はそのまま）は hooks/useQuizInputFocus.ts
  useQuizInputFocus({ focusedSubId, isDesktop, pendingFocusIdRef, inputRefs, getCurrentQuestion: () => currentQuestionRef.current, problemScrollRef });

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      const selectedText = selection.toString().trim();
      if (selectedText.length > 0 && selectedText.length <= 100) {
        setHighlights(prev => Array.from(new Set([...prev, selectedText])));
        selection.removeAllRanges();
      }
    }
  };

  const handleOptionSelect = (sqId: string, option: string) => {
    // 解き方の記録：すでに選んでいた別の選択肢に変えた回数（複数選択・並べ替えは対象外）
    const before = answers[sqId];
    if (before && option && before !== option && !/[・、,]| > /.test(before + option)) {
      recordAnswerChange(classifyOutcomeFormat(chapter.id));
    }
    setAnswers(prev => ({ ...prev, [sqId]: option }));
  };

  const handleTextChange = (sqId: string, text: string) => {
    setAnswers(prev => ({ ...prev, [sqId]: text }));
  };

  const renderMultipleChoiceControl = (sq: SubQuestion) => (
    <MultipleChoiceControl
      sq={sq}
      answers={answers}
      onSelect={handleOptionSelect}
      eliminated={eliminated}
      isEliminated={isEliminated}
      restoreOption={restoreOption}
      strikeOptionAnimated={strikeOptionAnimated}
      beginLongPress={beginLongPress}
      endLongPress={endLongPress}
      elimHintOpen={elimHintOpen}
      setElimHintOpen={setElimHintOpen}
      dismissElimHint={dismissElimHint}
      listeningOptionTexts={listeningOptionTexts}
      isEnglishProse={isEnglishProse}
      justStruck={justStruck}
      longPressFired={longPressFired}
      listeningMobileNoFigure={listeningMobileNoFigure}
      /*
        図つきのスマホ（第1問B・第2問など）では、マークだけの選択肢を
        4列×1行にして、浮いた約60pxを図の高さに回す。
        listeningMobileNoFigure の裏返しなので、両方が同時に真になることはない。
      */
      listeningMaterialsMobile={listeningMaterialsMobile}
      listeningMobileWithFigure={listeningMobileSplit && !listeningMobileNoFigure}
    />
  );

  const renderSortingControl = (sq: SubQuestion) => (
    <SortingControl
      sq={sq}
      answers={answers}
      onSelect={handleOptionSelect}
      isDesktop={isDesktop}
      draggingIndex={draggingIndex}
      setDraggingIndex={setDraggingIndex}
      dragOverIndex={dragOverIndex}
      setDragOverIndex={setDragOverIndex}
      tapSortSelect={tapSortSelect}
      setTapSortSelect={setTapSortSelect}
    />
  );

  // 章内の図版へ通し番号（図1・図2 …）を割り当てるためのマップ。
  const figureNumberMap = useMemo(() => buildFigureNumberMap(questions), [questions]);

  // 今回解く範囲（両端を含む）と進捗ピルの位置は utils/quizRange.ts（純粋関数。丸め方の理由もそちら）
  const { rangeStart, rangeEnd, rangeCount, rangePosition } = resolveQuizRange(questions.length, questionRange, currentQuestionIndex);

  const currentQuestion = questions[currentQuestionIndex];

  // 「いまどの問を表示しているか」の計算は utils/quizStepState.ts（純粋関数。各値の意味と理由もそちら）。
  // 以前ここに並んでいた式を同じ順番のまま移しただけで、結果は変わらない。
  const {
    perStep, listeningSteps, safeStepIndex, activeStepSubs, activeStepSub,
    isLastStep, progressPill, canGoPrevious, isLastQuestion,
  } = deriveQuizStepState({
    currentQuestion, currentQuestionIndex, stepIndex, showingExplanation,
    rangeStart, rangeEnd, rangeCount, rangePosition,
  });

  // visualViewport の resize ハンドラ（マウント時登録・依存なし）から
  // 最新の currentQuestion を参照するための ref。
  const currentQuestionRef = useRef<Problem | undefined>(currentQuestion);
  useEffect(() => {
    currentQuestionRef.current = currentQuestion;
  }, [currentQuestion]);

  // この問題の制限時間を計算（メモ化）
  const questionTimeLimit = useMemo(() => {
    if (!currentQuestion) return 60;
    // 問題側で明示された制限時間（リスニング第4問以降：音声長＋解答時間）を優先
    const explicit = Number(currentQuestion.timeLimitSec);
    if (Number.isFinite(explicit) && explicit > 0) return Math.round(explicit);
    return calcQuestionTimeLimit(currentQuestion.subQuestions || []);
  }, [currentQuestion]);

  const {
    mobileAnswerSubs,
    safeMobileAnsIdx,
    renderedAnswerGroups,
    questionNeedsMathPalette,
    isEnglishProse,
    combinedHighlights,
    inlineQuestionRows,
    hideRedundantSubQuestionList,
    inputNavSubs,
    listeningTracks,
    hasTrackFor,
    listeningOptionTexts,
    listeningUnified,
    listeningMobileSplit,
    listeningMobileNoFigure,
    listeningMaterialsMobile,
  } = useQuestionDerived({
    currentQuestion,
    perStep,
    activeStepSub,
    activeStepSubs,
    focusedSubId,
    highlights,
    isDesktop,
    isProblemExpanded,
    isProblemCollapsed,
    keyboardVisible,
    mobileAnsIdx,
  });

  // 音声のある回は最初に説明を表示する。大問・小問の移動では繰り返さない。
  useMountEffect(() => {
    if (listeningTracks.length > 0) setShowingBriefing(true);
    // 回のマウント時のみ（問の移動では再表示しない）
  });

  // 現在フォーカス中の設問オブジェクト（全形式対象）。
  const focusedSub = useMemo(() => {
    if (!focusedSubId) return null;
    return inputNavSubs.find((sq) => sq.id === focusedSubId) || null;
  }, [focusedSubId, inputNavSubs]);

  // inputNavSubs 内での現在フォーカスのインデックス（前へ/次へ判定用）。
  const focusedIndex = useMemo(() => {
    if (!focusedSubId) return -1;
    return inputNavSubs.findIndex((sq) => sq.id === focusedSubId);
  }, [focusedSubId, inputNavSubs]);

  // フォーカス移動・スマホの解答欄ページ送り・Enter キーは utils/quizNavigationActions.ts（フックなし）
  const { moveFocus, goMobileAns, jumpMobileAns, isLastNavSub, handleMobileCardKeyDown } = createQuizFocusActions({
    inputNavSubs, mobileAnswerSubs, focusedSubId, focusedIndex, safeMobileAnsIdx,
    pendingFocusIdRef, setFocusedSubId, setMobileAnsIdx,
  });

  // 解説画面に入る瞬間だけ採点する。
  const scoreCurrentQuestionIfNeeded = createScoreCurrentQuestion({
    currentQuestion, perStep, activeStepSub, activeStepSubs,
    run, setRun, lastScoredQuestionRef, timeUsedRef,
    answers, questionTimeLimit, chapter, mode, isGuest,
    currentQuestionIndex, onScored,
  });

  // 次へ／前へ（採点 → 解説 → 次の問 → 次の回 → 結果）と章の送信は utils/quizNavigationActions.ts（フックなし）
  const { handleNext, handlePrevious } = createQuizStepActions({
    chapter, mode, isGuest, questions, answers, questionRange, rangeStart, rangeEnd,
    currentQuestionIndex, perStep, isLastStep, isLastQuestion, safeStepIndex, showingExplanation,
    scoreCurrentQuestionIfNeeded, setScoreAnimationData, setShowScoreAnimation, setShowingExplanation,
    setStepIndex, setCurrentQuestionIndex, onExplanationChange, onFinish,
  });

  useQuizKeyboardNavigation(handleNext, handlePrevious);

  // 空の章でも、先に必ず全フックを呼ぶ。
  if (questions.length === 0) {
    return <QuizEmptyState abstractTitle={chapter.abstractTitle} onBack={onBack} />;
  }

  // 解説を開く前に戻る場合は、未提出の解答だけを破棄する。
  const handleExit = () => {
    if (!showingExplanation) {
      clearUnscoredAnswers(currentQuestionIndex);
      // 途中でやめた（問題を見たまま・まだ採点していない）ことを数える
      recordQuizLifecycle('quit', classifyOutcomeFormat(chapter.id));
    }
    onBack();
  };

  if (showingExplanation) {
    return (
      <ExplanationScreen
        onReturnToBattle={onReturnToBattle}
        mode={mode}
        chapter={chapter}
        answers={answers}
        isGuest={isGuest}
        currentQuestion={currentQuestion}
        currentQuestionIndex={currentQuestionIndex}
        perStep={perStep}
        activeStepSub={activeStepSub}
        run={run}
        isLastQuestion={isLastQuestion}
        isMobileForExplanation={isMobileView}
        handleNext={handleNext}
        onBackFromExplanation={() => {
          setShowingExplanation(false);
          if (onExplanationChange) onExplanationChange(false);
        }}
        scoreAnimationData={scoreAnimationData}
        showScoreAnimation={showScoreAnimation}
      />
    );
  }

  if (showingBriefing && listeningUnified && currentQuestion) {
    return (
      <ListeningBriefing
        onReturnToBattle={onReturnToBattle}
        currentQuestion={currentQuestion}
        chapterAbstractTitle={chapter.abstractTitle}
        mode={mode}
        handleExit={handleExit}
        onStart={() => setShowingBriefing(false)}
      />
    );
  }

  return (
    <div className="fixed inset-0 w-full flex flex-col quiz-shell-paper overflow-hidden z-40">
      {onReturnToBattle && <button type="button" onClick={onReturnToBattle} className="min-h-11 shrink-0 border-b border-blue-200 bg-blue-50 px-3 py-2 text-sm font-bold text-blue-900">バトル結果・解説に戻る</button>}

      {/* ヘッダー帯（単元名・スコア・順位・進捗）の JSX は
          components/QuizHeader.tsx へ切り出した。
          「入力中だけ隠す」条件もあちらが持っている（PC には掛からない）。 */}
      <QuizHeader
        chapterAbstractTitle={chapter.abstractTitle}
        mode={mode}
        isDesktop={isDesktop}
        keyboardVisible={keyboardVisible}
        handleExit={handleExit}
        run={run}
        progressPosition={progressPill.position}
        progressPositionEnd={progressPill.positionEnd}
        progressTotal={progressPill.total}
        topics={Array.isArray(chapter.topics) ? chapter.topics : []}
      />

      {/* タイマーバー（ヘッダー直下、問題本文の上） ー 控えめな細いバー
          ★B-3：入力中は隠す（3%）★
            計測は running のまま続くので、隠しても時間の進みは変わらない。
            表示だけを止めている（＝止めたら不正になる、を避ける）。 */}
      <div className={`flex-none bg-[#FFFAF0] border-b border-[#EADFC8] ${
        !isDesktop && keyboardVisible ? 'hidden' : ''
      }`}>
        <QuizTimerBar
          timeLimit={questionTimeLimit}
          running={!showingExplanation}
          onTick={(e) => { timeUsedRef.current = e; }}
          resetKey={`${chapter.id}_${currentQuestionIndex}`}
        />
      </div>

      {/* 問題文はスマホで上、PCで左。解答欄はその後に置く。 */}
      <div className={`flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden relative ${listeningMaterialsMobile ? 'pb-[calc(4.75rem+env(safe-area-inset-bottom))]' : ''}`}>

        {/*
          Section 1: 問題文ペイン（左 58% ／スマホでは上）
          実体は components/ProblemPane.tsx に切り出した。
          高さの取り合い（listeningMobileSplit）や max-h の根拠コメントも
          そちらに一緒に移してある。
        */}
        <ProblemPane
          currentQuestion={currentQuestion}
          currentQuestionIndex={currentQuestionIndex}
          isDesktop={isDesktop}
          isProblemExpanded={isProblemExpanded}
          setIsProblemExpanded={setIsProblemExpanded}
          isProblemCollapsed={isProblemCollapsed}
          setIsProblemCollapsed={setIsProblemCollapsed}
          keyboardVisible={keyboardVisible}
          listeningUnified={listeningUnified}
          listeningMobileSplit={listeningMobileSplit}
          listeningMobileNoFigure={listeningMobileNoFigure}
          listeningMaterialsMobile={listeningMaterialsMobile}
          listeningSteps={listeningSteps}
          safeStepIndex={safeStepIndex}
          activeStepSub={activeStepSub}
          selectedAnswerSub={mobileAnswerSubs[safeMobileAnsIdx]?.sq}
          listeningTracks={listeningTracks}
          hasTrackFor={hasTrackFor}
          isEnglishProse={isEnglishProse}
          questionNeedsMathPalette={questionNeedsMathPalette}
          figureNumberMap={figureNumberMap}
          combinedHighlights={combinedHighlights}
          highlights={highlights}
          setHighlights={setHighlights}
          handleTextSelection={handleTextSelection}
          inlineQuestionRows={inlineQuestionRows}
          hideRedundantSubQuestionList={hideRedundantSubQuestionList}
          problemScrollRef={problemScrollRef}
        />

        {/* 解答ペイン（右42%／スマホ下）の JSX は components/AnswerPane.tsx へ切り出した。
            渡しているのは「状態」と「判定」だけで、見た目はあちらが持っている。 */}
        <AnswerPane
          currentQuestion={currentQuestion}
          isDesktop={isDesktop}
          answers={answers}
          handleTextChange={handleTextChange}
          getInputRef={getInputRef}
          inputRefs={inputRefs}
          listeningUnified={listeningUnified}
          listeningMobileSplit={listeningMobileSplit}
          listeningMobileNoFigure={listeningMobileNoFigure}
          listeningMaterialsMobile={listeningMaterialsMobile}
          focusedSubId={focusedSubId}
          setFocusedSubId={setFocusedSubId}
          mobileAnswerSubs={mobileAnswerSubs}
          safeMobileAnsIdx={safeMobileAnsIdx}
          goMobileAns={goMobileAns}
          jumpMobileAns={jumpMobileAns}
          handleMobileCardKeyDown={handleMobileCardKeyDown}
          isLastNavSub={isLastNavSub}
          renderedAnswerGroups={renderedAnswerGroups}
          renderMultipleChoiceControl={renderMultipleChoiceControl}
          renderSortingControl={renderSortingControl}
          questionNeedsMathPalette={questionNeedsMathPalette}
          isProblemExpanded={isProblemExpanded}
          canGoPrevious={canGoPrevious}
          handlePrevious={handlePrevious}
          handleNext={handleNext}
        />
      </div>

      {/* スマホの下部固定バー2本（ナビ／入力）の JSX は
          components/MobileFloatingBar.tsx へ切り出した。
          「(ア) 前へ 1/9 次へ 完了」バーは必要と明言されたもの。消さないこと。 */}
      <MobileFloatingBar
        currentQuestion={currentQuestion}
        isDesktop={isDesktop}
        isProblemExpanded={isProblemExpanded}
        keyboardVisible={keyboardVisible}
        keyboardOffset={keyboardOffset}
        focusedSub={focusedSub}
        focusedSubId={focusedSubId}
        setFocusedSubId={setFocusedSubId}
        inputNavSubs={inputNavSubs}
        focusedIndex={focusedIndex}
        moveFocus={moveFocus}
        inputRefs={inputRefs}
        questionNeedsMathPalette={questionNeedsMathPalette}
        canGoPrevious={canGoPrevious}
        handlePrevious={handlePrevious}
        handleNext={handleNext}
      />
    </div>
  );
}
