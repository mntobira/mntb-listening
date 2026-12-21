/**
 * TOEIC® L&R リスニング音源再生（2026-11-12）
 *
 * ■ しくみ
 *   1. ElevenLabs で収録した MP3 を `public/audio/toeic_listening/<trackId>.mp3` に置き、
 *      `public/audio/toeic_listening/index.json` に収録済み trackId 一覧（`{ rev, ids }`）を記録する。
 *   2. 収録済み MP3 があるトラックは HTMLAudioElement で再生し、
 *      まだ MP3 が無いトラック（または再生エラー時）はブラウザの Web Speech API（speakDialogue / speak）に
 *      自動フォールバックして対話・説明文・応答選択肢を読み上げる。
 *   3. これにより、ElevenLabs 録音前の段階でも全15回（120トラック・180問）がそのまま演習でき、
 *      録音ファイルを置けばコード変更なしで順次ネイティブ音源へ切り替わる。
 */
import { pauseAllAudio } from './audioElements';
import { isSpeechSupported, speak, speakDialogue, stopSpeech, type SpeechTurn } from './listeningSpeech';

export const TOEIC_LISTENING_AUDIO_BASE = '/audio/toeic_listening';

interface ToeicAudioIndex {
  rev: string;
  ids: Set<string>;
}

const EMPTY_INDEX: ToeicAudioIndex = { rev: '', ids: new Set() };

let loadedIndex: ToeicAudioIndex | null = null;
let loadingIndex: Promise<ToeicAudioIndex> | null = null;
let currentAudio: HTMLAudioElement | null = null;
let currentTrackKey: string | null = null;
let currentEndCallback: (() => void) | null = null;
/** 再生のたび／停止のたびに進める。古い再生の遅れて届いた終了イベントを無視するための世代番号 */
let playSeq = 0;

export function toeicListeningAudioUrl(trackId: string, rev = ''): string | null {
  if (!/^tpl_r\d{2}_(?:p[12]_q[1-6]|p3|p4)$/.test(trackId)) return null;
  return `${TOEIC_LISTENING_AUDIO_BASE}/${trackId}.mp3${rev ? `?v=${encodeURIComponent(rev)}` : ''}`;
}

export function loadToeicListeningAudioIndex(fetcher: typeof fetch = fetch): Promise<ToeicAudioIndex> {
  if (loadedIndex) return Promise.resolve(loadedIndex);
  if (!loadingIndex) {
    loadingIndex = fetcher(`${TOEIC_LISTENING_AUDIO_BASE}/index.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((v: { rev?: unknown; ids?: unknown } | null) => {
        const ids = new Set(Array.isArray(v?.ids) ? v.ids.filter((x): x is string => typeof x === 'string') : []);
        const next = { rev: typeof v?.rev === 'string' ? v.rev : '', ids };
        loadedIndex = next;
        return next;
      })
      .catch(() => EMPTY_INDEX)
      .finally(() => {
        loadingIndex = null;
      });
  }
  return loadingIndex;
}

export function prefetchToeicListeningAudioIndex(): void {
  if (typeof window !== 'undefined') void loadToeicListeningAudioIndex();
}

export function hasToeicListeningMp3(trackId: string): boolean {
  return Boolean(loadedIndex?.ids.has(trackId));
}

export function getPlayingToeicTrack(): string | null {
  return currentTrackKey;
}

export function stopToeicListeningAudio(): void {
  playSeq += 1;
  const cb = currentEndCallback;
  currentEndCallback = null;
  currentTrackKey = null;
  if (currentAudio) {
    const el = currentAudio;
    currentAudio = null;
    try {
      el.pause();
      el.removeAttribute('src');
      el.load();
    } catch {
      /* 再生停止できない環境は無視する */
    }
  }
  stopSpeech();
  cb?.();
}

export interface PlayToeicTrackInput {
  trackId: string;
  turns?: readonly SpeechTurn[];
  fallbackScript: string;
  rate?: number;
  onEnd?: () => void;
  /**
   * 音を出せなかったときに1回だけ呼ばれる（端末が読み上げに非対応／鳴り始めなかった）。
   * 呼ばれた時点で再生状態は既に解除済み。無反応に見えないよう、UI が理由を表示するために使う。
   */
  onFail?: () => void;
}

/** 読み上げを依頼してから、この時間内に鳴り始めなければ「鳴らない端末」とみなす */
export const TOEIC_TTS_START_TIMEOUT_MS = 4000;

/**
 * トラックを再生する（収録済み MP3 優先 → 失敗または未収録時は Web Speech API）。
 * @returns 再生を開始できたら 'mp3' | 'tts'、どちらも使えない環境なら null
 */
export function playToeicListeningTrack(input: PlayToeicTrackInput): 'mp3' | 'tts' | null {
  const rate = input.rate && Number.isFinite(input.rate) ? input.rate : 1.0;
  stopToeicListeningAudio();
  pauseAllAudio();
  const mySeq = playSeq;

  const finish = () => {
    if (currentTrackKey !== input.trackId) return;
    currentTrackKey = null;
    const cb = currentEndCallback;
    currentEndCallback = null;
    cb?.();
  };

  const startSpeechFallback = (): 'tts' | null => {
    if (!isSpeechSupported()) {
      currentTrackKey = null;
      currentEndCallback = null;
      return null;
    }
    currentTrackKey = input.trackId;
    currentEndCallback = input.onEnd ?? null;
    let started = false;
    const watchdog = setTimeout(() => {
      // 依頼したのに鳴り始めない（Android の WebView などで黙って捨てられる）→ 無反応にせず失敗を知らせる
      if (started || mySeq !== playSeq) return;
      stopToeicListeningAudio();
      input.onFail?.();
    }, TOEIC_TTS_START_TIMEOUT_MS);
    const opts = {
      rate,
      onStart: () => {
        started = true;
        clearTimeout(watchdog);
      },
      onEnd: () => {
        clearTimeout(watchdog);
        if (mySeq !== playSeq) return; // 停止・再生し直し済みの古い通知は無視
        // 鳴らずに終わった（onerror が即時に来た）場合も失敗として知らせる
        const failedSilently = !started;
        finish();
        if (failedSilently) input.onFail?.();
      },
    };
    const ok = input.turns && input.turns.length > 0
      ? speakDialogue(`toeic_${input.trackId}`, [...input.turns], 1, opts)
      : speak(`toeic_${input.trackId}`, input.fallbackScript, 1, opts);
    if (!ok) {
      clearTimeout(watchdog);
      currentTrackKey = null;
      currentEndCallback = null;
      return null;
    }
    return 'tts';
  };

  // インデックス取得前の最初のタップでも、既知のURLを同期的に試す。
  // Audio.play() を fetch の await 後に呼ぶと、iOS WebView ではタップ由来の再生許可を失うことがある。
  const shouldTryMp3 = loadedIndex ? loadedIndex.ids.has(input.trackId) : true;
  if (typeof Audio !== 'undefined' && shouldTryMp3) {
    const url = toeicListeningAudioUrl(input.trackId, loadedIndex?.rev);
    if (url) {
      const el = new Audio(url);
      el.preload = 'auto';
      el.playbackRate = rate;
      currentAudio = el;
      currentTrackKey = input.trackId;
      currentEndCallback = input.onEnd ?? null;
      let switched = false;
      const fallback = () => {
        if (switched || currentAudio !== el) return;
        switched = true;
        currentAudio = null;
        if (!startSpeechFallback()) {
          const cb = currentEndCallback;
          currentEndCallback = null;
          currentTrackKey = null;
          cb?.();
          input.onFail?.();
        }
      };
      el.onended = () => {
        if (currentAudio === el) currentAudio = null;
        finish();
      };
      el.onerror = fallback;
      try {
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(fallback);
        return 'mp3';
      } catch {
        fallback();
        return currentTrackKey ? 'tts' : null;
      }
    }
  }

  return startSpeechFallback();
}

/** テスト用リセット */
export function __resetToeicListeningAudio(value: ToeicAudioIndex | null = null): void {
  stopToeicListeningAudio();
  loadedIndex = value;
  loadingIndex = null;
}
