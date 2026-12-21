/**
 * TOEIC（Part 5/6/7・リスニング）専用：2段構成の結果＆解説画面
 *
 * ■ 流れ（英文法と同じ2段構成。1問ずつの細切れページは作らない）
 *   1. 結果画面（`step === 'summary'`・初期表示）：
 *      ・`ResultInsight`（正答率リング・正解数・所要時間・挑戦回数・前回比・自己ベスト・満点3回目標・回の棒グラフ）
 *      ・分野別の正解数＋設問ごとの正誤チップ（タップで該当問の解説カードへ移動）
 *      ・`ResultStage`（とびら君イラスト／全問正解動画・吹き出し・獲得マナコイン＆XP）
 *      ・下部アクション：主ボタン「詳しい解説・答え合わせを見る」＋「一覧」「解き直す」「次へ進む／ホームへ」
 *   2. 詳しい解説・答え合わせ（`step === 'detail'`）：
 *      ・全問を1ページに一覧表示（インライン `[誤答 → 正解]` 空所・番号つき黄色マーカー・要点・和訳・全選択肢理由・保存）
 *      ・「← 結果へ」でいつでも結果画面へ戻れる
 */
import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  MinusCircle,
  XCircle,
} from 'lucide-react';
import { auth } from '../../firebase';
import type { Chapter, Problem, SubQuestion } from '../../types/curriculum';
import type { ReviewTargetItem } from '../../utils/reviewFocus';
import { isAnswerCorrect } from '../../utils/answerJudge';
import { notify } from '../../utils/dialog';
import { formatText } from '../../utils/textFormatter';
import { logRejection } from '../../utils/reportError';
import {
  CardResultShell,
  buildRetryTargets,
  resolveSingleQuestionIndex,
  scopeQuestionsByRange,
  useCardResultNavigation,
  useStudySessionReward,
  type CardResultEntryBase,
  type CardResultStatus,
  type CardResultStep,
} from '../explanation/CardResultShell';
import { StemWithBlank, ToeicExplanationPanel } from './ToeicExplanationPanel';
import { isToeicNoteSaved, saveToeicNote } from './toeicNote';
import {
  isToeicListeningChapter,
  isToeicPart6Chapter,
  isToeicPart7Chapter,
  p6Snippet,
  p7Stem,
  prefersMobileSingleColumn,
  prefersSingleColumn,
  toeicExplanationFor,
} from './toeicPageModel';
import {
  toeicListeningChoiceTexts,
  toeicListeningStem,
} from '../../data/toeic/toeicListeningPage';
import '../step-explanation.css';
import './toeic-page.css';
import '../grammar/grammar-page.css';

export interface ToeicResultViewProps {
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
  initialStep?: CardResultStep;
}

const markLetter = (mark: string) => mark.replace(/[()]/g, '');

function questionNumber(sq: SubQuestion, fallback: number): number {
  const m = String(sq.label || '').match(/(\d+)/);
  return m ? Number(m[1]) : fallback;
}

function stemForResult(problem: Problem, sq: SubQuestion, chapterId: string): string {
  if (isToeicListeningChapter(chapterId)) {
    const tpl = toeicListeningStem(sq, true);
    if (tpl) return tpl;
  }
  const p7 = p7Stem(sq);
  if (p7) return p7;
  const p6 = p6Snippet(sq);
  if (p6) return p6;
  const ex = toeicExplanationFor(sq);
  if (ex) return ex.sentence;
  const label = String(sq.label || '');
  const line = String(problem.text || '').split('\n').find((l) => l.startsWith(`${label}　`));
  return line ? line.slice(label.length + 1) : label;
}

interface ToeicResultEntry extends CardResultEntryBase {
  problem: Problem;
  problemIndex: number;
  sq: SubQuestion;
  chosen: string;
}

export function ToeicResultView({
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
}: ToeicResultViewProps) {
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

  const entries: ToeicResultEntry[] = useMemo(() => {
    const out: ToeicResultEntry[] = [];
    let serial = 1;
    for (const { problem, problemIndex } of scopedQuestions) {
      for (const sq of problem.subQuestions || []) {
        const chosen = answers[sq.id] || '';
        const ok = Boolean(chosen) && isAnswerCorrect(sq, chosen);
        const status: CardResultStatus = !chosen ? 'blank' : ok ? 'correct' : 'wrong';
        out.push({
          id: sq.id,
          no: questionNumber(sq, serial),
          problemId: problem.id,
          status,
          problem,
          problemIndex,
          sq,
          chosen,
        });
        serial += 1;
      }
    }
    return out;
  }, [scopedQuestions, answers]);

  const isListening = isToeicListeningChapter(chapter.id);
  const isP6 = isToeicPart6Chapter(chapter.id);
  const isP7 = isToeicPart7Chapter(chapter.id);

  const totalCount = entries.length || resultTotalJudgeable || 0;
  const computedCorrect = entries.filter((e) => e.status === 'correct').length;
  const correctCount = entries.length > 0 ? computedCorrect : resultTotalCorrect ?? 0;
  const wrongEntries = entries.filter((e) => e.status !== 'correct');
  const wrongCount = wrongEntries.length;
  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const skillSummary = useMemo(() => {
    const map = new Map<string, { c: number; n: number }>();
    for (const e of entries) {
      const k = String(e.sq.skill || toeicExplanationFor(e.sq)?.skill || 'その他');
      const row = map.get(k) || { c: 0, n: 0 };
      row.n += 1;
      if (e.status === 'correct') row.c += 1;
      map.set(k, row);
    }
    return [...map.entries()];
  }, [entries]);

  const studyReward = useStudySessionReward('toeicResult.subscribeStudySession');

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
    itemIdPrefix: 'tp-res-item-',
    initialStep,
  });

  const noteUid = auth.currentUser?.uid || 'guest';
  const [savedNotes, setSavedNotes] = useState<Record<string, boolean>>({});
  const isSaved = (id: string) => savedNotes[id] ?? isToeicNoteSaved(noteUid, id);

  const saveNote = (entry: ToeicResultEntry) => {
    const ex = toeicExplanationFor(entry.sq);
    if (!ex || isSaved(entry.sq.id)) return;
    const m = String(entry.problem.id || '').match(/_r(\d+)$/);
    const roundNo = m ? Number(m[1]) : entry.problemIndex + 1;
    try {
      saveToeicNote({
        uid: noteUid,
        chapter,
        problem: entry.problem,
        sq: entry.sq,
        ex,
        questionNo: entry.no,
        roundNo,
      });
      setSavedNotes((prev) => ({ ...prev, [entry.sq.id]: true }));
      notify(
        isGuest
          ? 'ノートに保存しました！（ゲスト利用のため、この端末にだけ保存されます）'
          : 'ノートに保存しました！',
      );
    } catch (e) {
      logRejection('toeicResult.saveNote')(e);
      notify('保存に失敗しました。');
    }
  };

  const retryTargets = useMemo(() => buildRetryTargets(wrongEntries), [wrongEntries]);
  const visibleEntries =
    filter === 'wrong' ? entries.filter((e) => e.status !== 'correct') : entries;

  const skillSummaryNode = skillSummary.length > 0 && (
    <p className="tp-result-skills" data-toeic-result-skills>
      {skillSummary.map(([k, v]) => (
        <span key={k} className="tp-result-skill">
          <span>{k}</span>
          <b>
            {v.c}/{v.n}
          </b>
        </span>
      ))}
    </p>
  );

  return (
    <CardResultShell
      variant="toeic"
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
      summarySectionAriaLabel="分野別・設問ごとの正誤"
      summaryExtra={skillSummaryNode}
      summaryChipsMinCount={2}
      detailExtra={skillSummaryNode}
      detailNavLayout="toolbar"
      wrongFilterLabel="誤答・未回答のみ"
      formatChipAriaLabel={(entry, action) =>
        action === 'view' ? `問${entry.no}の解説を見る` : `問${entry.no}へ移動`
      }
    >
      {visibleEntries.map((entry) => {
        const { problem, sq, no, chosen, status } = entry;
        const texts = isListening
          ? toeicListeningChoiceTexts(sq, true)
          : sq.optionTexts || [];
        const ex = toeicExplanationFor(sq);
        const filled = chosen ? texts[sq.options.indexOf(chosen)] ?? '' : '';
        const correctText =
          ex?.choices.find((c) => c.correct)?.text ??
          texts[sq.options.indexOf(sq.correctAnswer)] ??
          '';
        const labelId = `tp-res-q-${sq.id}`;

        return (
          <article
            key={sq.id}
            id={`tp-res-item-${sq.id}`}
            className="tp-item"
            data-status={status}
            data-toeic-question={no}
          >
            <p className="tp-sentence" id={labelId}>
              <span className="tp-no" aria-hidden="true">
                {no}
              </span>
              <span className="tp-sr">問{no}　</span>
              <StemWithBlank
                stem={stemForResult(problem, sq, chapter.id)}
                filled={status === 'correct' ? correctText : filled}
                correctWord={correctText}
                result={
                  status === 'correct' ? 'right' : status === 'wrong' ? 'wrong' : 'blank'
                }
                cues={isP6 || isP7 || isListening ? undefined : ex?.cues}
              />
              {status === 'blank' && <span className="tp-tag">未回答</span>}
            </p>

            <div
              role="group"
              aria-labelledby={labelId}
              aria-disabled="true"
              className={`tp-choices is-scored${
                prefersSingleColumn(texts) ? ' is-single' : ''
              }${prefersMobileSingleColumn(texts) ? ' is-mobile-single' : ''}`}
            >
              {sq.options.map((mark, i) => {
                const checked = chosen === mark;
                const isRight = mark === sq.correctAnswer;
                const isWrongPick = checked && !isRight;
                return (
                  <div
                    key={mark}
                    className="tp-choice"
                    data-checked={checked || undefined}
                    data-result={isRight ? 'right' : isWrongPick ? 'wrong' : undefined}
                  >
                    <span className="tp-bubble" aria-hidden="true">
                      {markLetter(mark)}
                    </span>
                    <span className="tp-choice-body">
                      <span className="tp-choice-text">
                        {formatText(texts[i] ?? mark, [], {
                          prose: true,
                          noMath: true,
                        })}
                      </span>
                    </span>
                    {(isRight || isWrongPick) && (
                      <span
                        className="tp-choice-badge"
                        data-tone={isRight ? 'right' : 'wrong'}
                      >
                        {isRight && checked
                          ? 'あなた・正解'
                          : isRight
                          ? '正解'
                          : 'あなた'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="tp-meta">
              <p className="tp-judge" data-result={status}>
                {status === 'correct' ? (
                  <CheckCircle2 size={17} aria-hidden="true" />
                ) : status === 'wrong' ? (
                  <XCircle size={17} aria-hidden="true" />
                ) : (
                  <MinusCircle size={17} aria-hidden="true" />
                )}
                <span>
                  {status === 'correct'
                    ? '正解'
                    : status === 'wrong'
                    ? `不正解（正解 ${sq.correctAnswer}）`
                    : `未回答（正解 ${sq.correctAnswer}）`}
                </span>
              </p>
              {ex && (
                <span className="tp-skill">
                  {ex.skill}
                  <small>{ex.subType}</small>
                </span>
              )}
              {ex && (
                <button
                  type="button"
                  className="tp-save"
                  data-saved={isSaved(sq.id) || undefined}
                  onClick={() => saveNote(entry)}
                  disabled={isSaved(sq.id)}
                >
                  {isSaved(sq.id) ? (
                    <BookmarkCheck size={15} aria-hidden="true" />
                  ) : (
                    <Bookmark size={15} aria-hidden="true" />
                  )}
                  <span>{isSaved(sq.id) ? '保存済み' : '保存'}</span>
                </button>
              )}
            </div>

            {ex && (
              <ToeicExplanationPanel
                ex={ex}
                correctText={correctText}
                open={openEx[sq.id] ?? status !== 'correct'}
                onToggle={(next) =>
                  setOpenEx((prev) => ({ ...prev, [sq.id]: next }))
                }
              />
            )}
          </article>
        );
      })}
    </CardResultShell>
  );
}
