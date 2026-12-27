import type { ListeningAudioTrack } from '../../data/englishListeningQ1AProblems';
import { hasRealAudio } from '../../utils/listeningSpeech';
import { reportAudioFailure } from '../../utils/reportError';
import type { useListeningPlayback } from '../useListeningPlayback';

export type ListeningPlayback = ReturnType<typeof useListeningPlayback>;

export function listeningPlayerTheme(isDark: boolean) {
  return {
    panelClass: isDark ? 'border-[#5BC0BE]/45 bg-[#0B132B]/70' : 'border-[#5BC0BE]/55 bg-[#F2FBF9]',
    headingClass: isDark ? 'text-[#A9E0D8]' : 'text-[#2F7C74]',
    subTextClass: isDark ? 'text-[#E0E1DD]/70' : 'text-slate-500',
    idleBtnClass: isDark
      ? 'border-[#5BC0BE]/45 bg-[#1C2541] text-[#E0E1DD] hover:bg-[#243056]'
      : 'lap-btn-idle border-[#5BC0BE]/60 bg-white text-[#2C3E50] hover:bg-[#EAF8F6]',
    // 白文字（12px）の AA コントラストを保つ。
    activeBtnClass: 'lap-btn-active border-[#2B7A72] bg-[#2B7A72] text-white',
    scriptBoxClass: isDark ? 'border-[#3A506B]/70 bg-[#0B132B]/60 text-[#E0E1DD]' : 'border-[#5BC0BE]/30 bg-white text-slate-700',
  };
}

export interface ListeningPlayerViewProps {
  list: ListeningAudioTrack[];
  readCount: 1 | 2;
  isReview: boolean;
  className: string;
  playback: ListeningPlayback;
  theme: ReturnType<typeof listeningPlayerTheme>;
}

type SpeedLayout = 'row' | 'column' | 'compact' | 'panel';

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5] as const;
const speedLayout: Record<SpeedLayout, { group: string; button: string }> = {
  row: { group: 'flex flex-row gap-1', button: 'min-h-[2.25rem] min-w-[2.75rem] rounded-lg px-1 py-0.5' },
  column: { group: 'flex w-[4.5rem] flex-col gap-1 sm:w-20', button: 'min-h-[1.75rem] rounded-lg px-1 py-0.5' },
  compact: { group: 'flex items-center gap-1', button: 'min-h-[1.75rem] rounded-md px-2 py-0.5' },
  panel: { group: 'flex items-center gap-1', button: 'min-h-[2rem] rounded-lg px-2.5 py-1' },
};

export function ListeningSpeedControls({ layout, playback, theme }: Pick<ListeningPlayerViewProps, 'playback' | 'theme'> & { layout: SpeedLayout }) {
  const { rate, setRate } = playback;
  const { activeBtnClass, idleBtnClass } = theme;
  const classes = speedLayout[layout];
  return (
    <div className={classes.group} role="group" aria-label="再生速度">
      {PLAYBACK_RATES.map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => setRate(value)}
          aria-pressed={rate === value}
          className={`${classes.button} border text-xs font-bold transition-colors cursor-pointer ${rate === value ? activeBtnClass : idleBtnClass}`}
        >
          {value === 1 ? '標準' : `${value}倍`}
        </button>
      ))}
    </div>
  );
}

/** Both views use the same media-event wiring and omit <audio> when using speech synthesis. */
export function ListeningAudioElement({ track, isReview, playback }: Pick<ListeningPlayerViewProps, 'isReview' | 'playback'> & { track: ListeningAudioTrack }) {
  if (!hasRealAudio(track)) return null;
  const { subId, audioUrl } = track;
  const { audioRefs, updateProgress, setPlayingId, handleEnded, playingId } = playback;
  return (
    <audio
      ref={(el) => { audioRefs.current[subId] = el; }}
      src={audioUrl}
      preload={isReview ? 'metadata' : 'none'}
      onLoadedMetadata={(e) => updateProgress(subId, e.currentTarget)}
      onTimeUpdate={(e) => updateProgress(subId, e.currentTarget)}
      onPlay={() => setPlayingId(subId)}
      onEnded={() => handleEnded(subId)}
      onError={(e) => reportAudioFailure('listening.audio', e.currentTarget.error)}
      onPause={(e) => {
        updateProgress(subId, e.currentTarget);
        if (playingId === subId) setPlayingId(null);
      }}
      playsInline
    />
  );
}
