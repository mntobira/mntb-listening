import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, FileText, Headphones, Pause, Play, Repeat2, RotateCcw } from 'lucide-react';
import { recordListen } from '../../utils/solveStats';
import { hasRealAudio } from '../../utils/listeningSpeech';
import { ListeningEvidenceScript } from '../ListeningEvidenceScript';
import { ListeningAudioElement, ListeningSpeedControls, type ListeningPlayerViewProps } from './ListeningPlayerControls';

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Full player and compact review layout; practice never displays the transcript. */
export function ListeningPlayerPanel({ list, readCount, isReview, className, playback, theme, heading, isCompact, alwaysOpenScript }: ListeningPlayerViewProps & {
  heading: string;
  isCompact: boolean;
  alwaysOpenScript: boolean;
}) {
  const { playingId, openScriptId, setOpenScriptId, usesSpeech, speechBlocked, play, toggle, progressMap, seek } = playback;
  const { panelClass, headingClass, subTextClass, idleBtnClass, activeBtnClass, scriptBoxClass } = theme;
  return (
    <section
      className={`rounded-2xl border-2 ${
        isCompact ? 'p-2' : 'p-3 sm:p-4'
      } shadow-sm ${panelClass} ${className}`}
      aria-label={heading}
    >
      {/* ── 見出し ──
          compact（スマホの解答・解説）は1行だけ。
          ヘッドホンバッジ（h-9 w-9）とサブテキスト2〜3行を落とすことで
          ここだけで約70px 節約できる。「音源」の文字は残すので
          何のブロックかは分かる。 */}
      {isCompact ? (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <h3 className={`flex items-center gap-1 text-xs font-bold leading-none ${headingClass}`}>
            <Headphones size={13} className="shrink-0" />
            <span>音源・スクリプト</span>
          </h3>
          <ListeningSpeedControls layout="compact" playback={playback} theme={theme} />
        </div>
      ) : (
      /* ── 見出し（ヘッドホンアイコンで「ここが音源」と即座に分かるようにする） ── */
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#3E9C93] text-white shadow-sm">
            <Headphones size={18} />
          </span>
          <div className="min-w-0">
            <h3 className={`text-sm sm:text-base font-bold leading-tight ${headingClass}`}>
              {heading}
            </h3>
            <p className={`text-xs font-bold leading-snug ${subTextClass}`}>
              {isReview
                ? 'スクリプト・和訳を見ながら聞き直せます'
                : `ボタンを押すと音声が流れます（本番は${readCount}回読み）`}
            </p>
            {/*
              MP3 未収録の類題集では読み上げ音声で代替している。
              「録音音声ではない」ことを伝えないと、発音の癖を本番のものだと
              誤解してしまうため、必ず明示する。
            */}
            {usesSpeech && (
              <p className={`mt-0.5 text-xs font-bold leading-snug ${subTextClass}`}>
                {speechBlocked
                  ? '※この端末では読み上げに対応していません。スクリプトを黙読して練習してください。'
                  : '※この回は端末の読み上げ音声で再生します（録音音源ではありません）'}
              </p>
            )}
          </div>
        </div>

        <ListeningSpeedControls layout="panel" playback={playback} theme={theme} />
      </div>
      )}

      {/* ── 音源ボタン（常時表示。隠さないことが「わかりやすい場所」の条件） ──
          compact では ［▶問N］＋［スクリプト］を横1組にして2列に詰める
          （縦積み3段 × 4問 → 横1段 × 4問）。 */}
      <div
        className={
          isCompact
            ? 'grid grid-cols-2 gap-1.5'
            : list.length === 1
              ? 'grid grid-cols-1 gap-2 sm:max-w-md'
              : 'grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:grid-cols-4'
        }
      >
        {list.map((track) => {
          const isPlaying = playingId === track.subId;
          return (
            <div
              key={track.subId}
              className={isCompact ? 'flex items-stretch gap-1' : 'flex flex-col gap-1.5'}
            >
              {/* 再生ボタンと「もう1回」は横並び（2026-10-12 ご要望） */}
              <div className="flex min-w-0 items-stretch gap-1.5">
              <button
                type="button"
                onClick={() => toggle(track.subId)}
                aria-label={`${track.label}（${track.hint}）の音源を${isPlaying ? '停止' : '再生'}`}
                className={`flex items-center font-bold shadow-sm transition-all cursor-pointer ${
                  isCompact
                    ? 'min-h-[2.25rem] min-w-0 flex-1 gap-1 rounded-lg border px-1.5 py-1'
                    : 'min-h-[3rem] min-w-0 flex-1 gap-2 rounded-xl border-2 px-2.5 py-2 text-left'
                } ${isPlaying ? activeBtnClass : idleBtnClass}`}
              >
                <span className="shrink-0">
                  {isPlaying ? (
                    <Pause size={isCompact ? 14 : 18} />
                  ) : (
                    <Play size={isCompact ? 14 : 18} />
                  )}
                </span>
                {isCompact ? (
                  /* compact は問ラベルだけ。hint（内容の要約）は下の
                     スクリプト側で読めるので二重に置かない。 */
                  <span className="min-w-0 truncate text-[12px] leading-none">{track.label}</span>
                ) : (
                  <span className="min-w-0">
                    <span className="block text-[13px] leading-tight">{track.label}</span>
                    <span
                      className={`block truncate text-xs font-bold leading-tight ${
                        isPlaying ? 'text-white/80' : subTextClass
                      }`}
                    >
                      {track.hint}
                    </span>
                  </span>
                )}
              </button>

              {/* もう1回だけ流す（聞き取れなかったときの即リトライ）。
                  compact では上の再生ボタンで足りるため出さない（高さ優先）。 */}
              {!isCompact && (
                <button
                  type="button"
                  onClick={() => play(track.subId, false)}
                  aria-label={`${track.label} をもう一度再生`}
                  className={`flex min-h-[3rem] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-xl border px-2.5 py-1 text-[12px] font-bold transition-colors cursor-pointer ${idleBtnClass}`}
                >
                  <RotateCcw size={13} />
                  もう1回
                </button>
              )}
              </div>

              {/* 復習モードのみ：スクリプト・和訳・語句を開く
                  ★compact でも必ず残す★ ご要望は「スクリプトを載せて」なので、
                  ここを削ると要件そのものが消える。アイコン主体に縮めるだけ。 */}
              {/* ★alwaysOpenScript のときは開閉ボタンを出さない★
                  常に開いているので「閉じる／開く」の操作自体が要らないし、
                  押せてしまうと「絶対に出して欲しい」というご要望に反して
                  また隠せる状態に戻ってしまう。 */}
              {isReview && !alwaysOpenScript && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (openScriptId !== track.subId) recordListen('script', true);
                      setOpenScriptId(openScriptId === track.subId ? null : track.subId);
                    }}
                    aria-expanded={openScriptId === track.subId}
                    aria-label={`${track.label} のスクリプトを${
                      openScriptId === track.subId ? '閉じる' : '開く'
                    }`}
                    className={`flex items-center justify-center rounded-lg border font-bold transition-colors cursor-pointer ${
                      isCompact
                        ? 'min-h-[2.25rem] shrink-0 gap-0.5 px-1.5 py-1 text-xs'
                        : 'min-h-[2rem] gap-1 px-2 py-1 text-xs'
                    } ${idleBtnClass}`}
                  >
                    <FileText size={11} />
                    {!isCompact && 'スクリプト'}
                    <ChevronDown
                      size={11}
                      className={`transition-transform ${
                        openScriptId === track.subId ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </>
              )}

              {/* 復習モード：シークバー＋5秒戻しで途中から再生・聞き返しができるようにする */}
              {isReview && hasRealAudio(track) && (
                <div className={`flex items-center gap-1.5 ${isCompact ? 'col-span-2 mt-0.5' : 'mt-0.5'}`}>
                  <button
                    type="button"
                    onClick={() => seek(track.subId, Math.max(0, (progressMap[track.subId]?.cur ?? 0) - 5), playingId === track.subId)}
                    aria-label={`${track.label} を5秒戻す`}
                    title="5秒戻す"
                    className={`shrink-0 rounded-md border px-1.5 py-0.5 text-xs font-bold leading-tight cursor-pointer ${idleBtnClass}`}
                  >
                    -5秒
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(progressMap[track.subId]?.dur ?? 0, 0.1)}
                    step={0.1}
                    value={Math.min(progressMap[track.subId]?.cur ?? 0, Math.max(progressMap[track.subId]?.dur ?? 0, 0.1))}
                    onChange={(e) => seek(track.subId, Number(e.target.value), false)}
                    aria-label={`${track.label} の再生位置`}
                    className="h-2 min-w-0 flex-1 cursor-pointer accent-[#2B7A72]"
                  />
                  <span className={`shrink-0 tabular-nums text-xs font-bold ${subTextClass}`}>
                    {formatTime(progressMap[track.subId]?.cur ?? 0)}
                    {(progressMap[track.subId]?.dur ?? 0) > 0 ? ` / ${formatTime(progressMap[track.subId]?.dur ?? 0)}` : ''}
                  </span>
                </div>
              )}

              <ListeningAudioElement track={track} isReview={isReview} playback={playback} />
            </div>
          );
        })}
      </div>

      {/* ── 本番と同じ「2回続けて再生」（第1問・第2問は2回読み） ──
          compact（スマホの解答・解説）では出さない。
          復習の目的は「正誤の確認とスクリプト照合」であり、本番条件の
          2回読み再生は問題を解く画面（Quiz の inline プレーヤー）に
          残してある。ここでは 4問ぶん × 約36px の行を丸ごと省ける。 */}
      {!isCompact && readCount === 2 && list.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {list.map((track) => (
            <button
              key={`repeat-${track.subId}`}
              type="button"
              onClick={() => play(track.subId, true)}
              aria-label={`${track.label} を本番と同じように2回続けて再生`}
              className={`flex min-h-[2.25rem] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${idleBtnClass}`}
            >
              <Repeat2 size={13} />
              {track.label} を2回続けて
            </button>
          ))}
        </div>
      )}

      {/* ── スクリプト表示 ──
          ★alwaysOpenScript のときは開閉アニメーションを挟まず、
            list のすべての問のスクリプトを常に開いた状態で並べる★
            （ご要望「スクリプトを押さなくても直で下に出てるようにしたい」／
              「パソコン版の方も、スクリプトとかは絶対に出して欲しい」） */}
      {isReview && alwaysOpenScript && (
        <div className={isCompact ? 'mt-1.5 space-y-1.5' : 'mt-3 space-y-2'}>
          {list.map((track) => (
            <div
              key={`open-${track.subId}`}
              className={`rounded-xl border ${isCompact ? 'p-2' : 'p-3'} ${scriptBoxClass}`}
            >
              <p className={`mb-1 text-xs font-bold ${headingClass}`}>
                {track.label} スクリプト
              </p>
              <ListeningEvidenceScript track={track} />
            </div>
          ))}
        </div>
      )}

      {/* ── スクリプト表示（開閉式・従来の挙動） ── */}
      <AnimatePresence initial={false}>
        {isReview &&
          !alwaysOpenScript &&
          openScriptId &&
          (() => {
            const track = list.find((t) => t.subId === openScriptId);
            if (!track) return null;
            return (
              <motion.div
                key={openScriptId}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div
                  className={`rounded-xl border ${
                    isCompact ? 'mt-1.5 p-2' : 'mt-3 p-3'
                  } ${scriptBoxClass}`}
                >
                  <p className={`mb-1 text-xs font-bold ${headingClass}`}>
                    {track.label} スクリプト
                  </p>
                  <ListeningEvidenceScript track={track} />
                </div>
              </motion.div>
            );
          })()}
      </AnimatePresence>
    </section>
  );
}
