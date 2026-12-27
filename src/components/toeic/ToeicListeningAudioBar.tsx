/**
 * TOEIC リスニング（Part 1〜4）の音声再生バー＋採点後スクリプト表示（2026-11-12）
 *
 * ・Part 2 のページでは「問1を再生 / 問2を再生 / 問3を再生」または「連続再生」を選べる
 * ・Part 3・Part 4 のページでは対話／説明文の再生ボタン＋速度切替（0.85x / 1.0x / 1.15x）を出す
 * ・採点後はこのバーの下から全文スクリプト＆日本語訳を開閉して確認できる
 */
import { useEffect, useState, useRef } from 'react';
import { recordListen } from '../../utils/solveStats';
import { reportError } from '../../utils/reportError';
import { ChevronDown, FileText, Headphones, Square, Volume2 } from 'lucide-react';
import { formatText } from '../../utils/textFormatter';
import type { ToeicListeningAudioCardItem, ToeicListeningPageAudioInfo } from '../../data/toeic/toeicListeningPage';
import {
  playToeicListeningTrack,
  prefetchToeicListeningAudioIndex,
  stopToeicListeningAudio,
} from '../../utils/toeicListeningAudio';

const SPEEDS = [
  { rate: 0.85, label: '0.85x' },
  { rate: 1.0, label: '1.0x' },
  { rate: 1.15, label: '1.15x' },
] as const;

export interface ToeicListeningAudioBarProps {
  info: ToeicListeningPageAudioInfo;
  scored: boolean;
  pageKey: string;
}

export function ToeicListeningAudioBar({ info, scored, pageKey }: ToeicListeningAudioBarProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [rate, setRate] = useState<number>(1.0);
  const [scriptOpen, setScriptOpen] = useState(false);
  /** 音が出せなかったときの理由表示（無反応に見えないようにする） */
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    prefetchToeicListeningAudioIndex();
    return () => {
      stopToeicListeningAudio();
    };
  }, []);

  useEffect(() => {
    stopToeicListeningAudio();
    setPlayingId(null);
    setScriptOpen(false);
    setFailed(false);
  }, [pageKey]);

  // PC（1024px以上）は左に音声カードが固定で出て余白があるので、採点したらスクリプト・全訳を最初から開く（2026-12-18）
  useEffect(() => {
    if (scored && typeof window.matchMedia === 'function' && window.matchMedia('(min-width: 1024px)').matches) setScriptOpen(true);
  }, [scored, pageKey]);

  /** この画面で一度でも鳴らした音源（2回目以降は「聞き返し」として数える） */
  const playedRef = useRef(new Set<string>());

  const showFailure = () => {
    setFailed(true);
    reportError('toeic.audio', { name: 'PlayFailed' });
  };

  const toggleTrack = (track: ToeicListeningAudioCardItem) => {
    if (playingId === track.trackId) {
      stopToeicListeningAudio();
      setPlayingId(null);
      return;
    }
    setFailed(false);
    const mode = playToeicListeningTrack({
      trackId: track.trackId,
      turns: track.turns,
      fallbackScript: track.fallbackScript,
      rate,
      onEnd: () => setPlayingId((cur) => (cur === track.trackId ? null : cur)),
      onFail: () => {
        setPlayingId((cur) => (cur === track.trackId ? null : cur));
        showFailure();
      },
    });
    setPlayingId(mode ? track.trackId : null);
    if (mode) {
      recordListen(playedRef.current.has(track.trackId) ? 'replay' : 'play', Boolean(scored));
      playedRef.current.add(track.trackId);
    }
    if (!mode) showFailure();
  };

  return (
    <section className="tpl-audio-card" aria-label={`${info.partBadge} 音声プレーヤー`} data-toeic-listening-bar>
      <div className="tpl-audio-top">
        <div className="tpl-audio-heading">
          <span className="tpl-part-badge">{info.partBadge}</span>
          <h3 className="tpl-audio-title">{info.title}</h3>
        </div>
        <div className="tpl-speed-group" role="group" aria-label="再生速度">
          {SPEEDS.map((s) => (
            <button
              key={s.label}
              type="button"
              className="tpl-speed-btn"
              aria-pressed={rate === s.rate}
              onClick={() => setRate(s.rate)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <p className="tpl-audio-guide">{info.guide}</p>

      <div className={`tpl-track-grid${info.isSetAudio ? ' is-single' : ''}`}>
        {info.tracks.map((track) => {
          const active = playingId === track.trackId;
          return (
            <button
              key={track.trackId}
              type="button"
              className="tpl-play-btn"
              data-playing={active || undefined}
              data-toeic-play={track.trackId}
              aria-pressed={active}
              onClick={() => toggleTrack(track)}
            >
              {active ? <Square size={16} aria-hidden="true" /> : info.isSetAudio ? <Headphones size={18} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
              <span>{active ? '停止する' : track.buttonLabel}</span>
            </button>
          );
        })}
      </div>

      {failed && (
        <p className="tpl-audio-fail" role="alert" data-toeic-audio-fail>
          この端末では音声を再生できませんでした。ブラウザ版（Chrome・Safari）か、端末の音声合成が使える環境でお試しください。
          {scored ? '下の「音声スクリプト」で英文を確認できます。' : '解答後は「音声スクリプト」で英文を確認できます。'}
        </p>
      )}

      {scored && (
        <details
          className="tpl-script"
          open={scriptOpen || undefined}
          onToggle={(e) => setScriptOpen((e.currentTarget as HTMLDetailsElement).open)}
          data-toeic-listening-script
        >
          <summary onClick={() => { if (!scriptOpen) recordListen('script', Boolean(scored)); }}>
            <FileText size={15} aria-hidden="true" />
            <span>{scriptOpen ? '音声スクリプト・全訳を閉じる' : '音声スクリプト・全訳を見る'}</span>
            <ChevronDown size={17} className="tpl-script-chev" aria-hidden="true" />
          </summary>
          <div className="tpl-script-body">
            {info.tracks.map((track) => (
              <div key={track.trackId} className="tpl-script-block">
                {!info.isSetAudio && <h4 className="tpl-script-sub">{track.buttonLabel.replace('を再生', '')}</h4>}
                <ul className="tpl-script-lines">
                  {track.scriptLines.map((line, idx) => (
                    <li key={`${track.trackId}_${idx}`}>
                      {line.speaker && <span className="tpl-script-who">{line.speaker}</span>}
                      <p lang="en" className="tpl-script-en">{formatText(line.en, [], { prose: true, noMath: true })}</p>
                      <p className="tpl-script-ja">{line.ja}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
