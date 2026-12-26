import { Fragment } from 'react';
import { Pause, Play, Repeat2 } from 'lucide-react';
import { ListeningAudioElement, ListeningSpeedControls, type ListeningPlayerViewProps } from './ListeningPlayerControls';

/** The audio strip beside or above a practice question. */
export function ListeningPlayerInline({ list, readCount, isReview, className, playback, theme, isRow }: ListeningPlayerViewProps & { isRow: boolean }) {
  const { playingId, lockOnce, isLocked, speechBlocked, play, toggle } = playback;
  const { idleBtnClass, activeBtnClass, subTextClass } = theme;
  // 横帯は高さ36pxを維持し、選択肢と図版の表示領域を確保する。
  return (
    <div
      className={`flex ${
        isRow
          ? 'lap-row w-full flex-row flex-wrap items-center gap-1.5'
          : 'shrink-0 flex-col gap-1.5'
      } ${className}`}
      aria-label={`${list[0]?.label ?? ''}の音源`}
    >
      {list.map((track) => {
        const isPlaying = playingId === track.subId;
        const locked = isLocked(track.subId);
        return (
          <Fragment key={track.subId}>
            {/* 主ボタン：この問だけを再生／停止する */}
            <button
              type="button"
              onClick={() => toggle(track.subId)}
              disabled={speechBlocked || locked}
              aria-label={
                locked
                  ? `${track.label} は再生済み（本番は1回読みのため、もう一度は聞けません）`
                  : `${track.label}（${track.hint}）の音源を${isPlaying ? '停止' : '再生'}`
              }
              className={`flex items-center justify-center rounded-xl border-2 font-bold shadow-sm transition-all ${
                isRow
                  ? 'min-h-[2.25rem] min-w-[4.25rem] flex-1 flex-row gap-1 px-2 py-1'
                  : 'min-h-[3rem] w-[4.5rem] flex-col gap-0.5 px-1 py-1.5 sm:w-20'
              } ${
                speechBlocked || locked
                  ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                  : `cursor-pointer ${isPlaying ? activeBtnClass : idleBtnClass}`
              }`}
            >
              {isPlaying
                ? <Pause size={isRow ? 15 : 18} />
                : <Play size={isRow ? 15 : 18} />}
              <span className={isRow ? 'text-[13px] leading-none' : 'text-xs leading-none'}>
                {isPlaying ? '停止' : locked ? '再生済み（1回読み）' : lockOnce ? '再生（1回のみ）' : '再生'}
              </span>
            </button>

            {/* 本番同様の2回読み。1問ずつ本番条件を再現できるようにする。 */}
            {readCount === 2 && (
              <button
                type="button"
                onClick={() => play(track.subId, true)}
                disabled={speechBlocked}
                aria-label={`${track.label} を本番と同じように2回続けて再生`}
                className={`flex items-center justify-center gap-0.5 rounded-lg border font-bold transition-colors ${
                  isRow
                    ? 'min-h-[2.25rem] min-w-[3rem] px-1.5 py-0.5 text-xs'
                    : 'min-h-[2rem] w-[4.5rem] px-1 py-1 text-xs sm:w-20'
                } ${
                  speechBlocked
                    ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                    : `cursor-pointer ${idleBtnClass}`
                }`}
              >
                <Repeat2 size={10} />2回
              </button>
            )}

            {/* 読み上げ非対応端末では「なぜ押せないか」を必ず伝える。
                上部パネルを廃止したので、この注記もインライン側に持つ。 */}
            {speechBlocked && (
              <p
                className={`text-xs font-bold leading-tight ${
                  isRow ? 'w-full' : 'w-[4.5rem] sm:w-20'
                } ${subTextClass}`}
              >
                この端末は読み上げ非対応
              </p>
            )}

            <ListeningSpeedControls layout={isRow ? 'row' : 'column'} playback={playback} theme={theme} />
            <ListeningAudioElement track={track} isReview={isReview} playback={playback} />
          </Fragment>
        );
      })}
    </div>
  );
}
