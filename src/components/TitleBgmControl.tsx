import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isAndroidAudio } from '../battle/audio/audioPlatform';
import { resumeSharedAudioReady, sharedAudioContext, sharedAudioContextResumed } from '../battle/audio/sharedAudioContext';
import { ensureTitleBgmContextRunning, setTitleBgmVolume, unlockTitleBgm } from '../battle/audio/titleMediaAudio';
import { readAudioPreferences, writeAudioPreferences } from '../battle/audio/audioPreferences';
import { safeGetItem, safeLocalStorage } from '../utils/safeLocalStorage';

export const TITLE_SCREEN_BGM_SRC = '/bgm/title_intro_bgm.mp3';
/**
 * タイトル画面専用BGM（動画④から抽出した15.0秒の1回完結フル尺音源: 実測 -20.5 LUFS / Peak -3.0 dBFS）。
 * ループは行わず（1回のみ再生して自然終止）、OPムービー先頭（0.00s）と同時に再生を開始する。
 *
 * ■ 非 Android では Web Audio の AudioBufferSourceNode で直接鳴らす理由
 *   <audio> を MediaElementAudioSourceNode 経由で共有 AudioContext につなぐと、
 *   AudioContext が suspended / interrupted から復帰する直後や OP 動画のデコード開始と重なったときに、
 *   二重クロックのリングバッファが崩れて「壊れたCD」のように途切れ・連打することがある。
 *   15秒（約241KB）の1回完結音源をエンブレム表示中にデコードして AudioBufferSourceNode で鳴らせば、
 *   0.00s から最後まで単一クロックで再生され、再生中のシーク／復帰の破綻が起きない。
 *   ネイティブ Android（Capacitor）は従来どおり <audio>.volume で鳴らす（audioPlatform.ts）。
 */
export const TITLE_SCREEN_BGM_SUBTLE_GAIN = 0.35;
const TITLE_MUTE_STORAGE_KEY = 'title_screen_bgm_muted';
const BUFFER_FETCH_TIMEOUT_MS = 5000;
const BUFFER_WAIT_TIMEOUT_MS = 2500;
const ELEMENT_READY_TIMEOUT_MS = 1500;
const CONTEXT_RESUME_TIMEOUT_MS = 300;

function readInitialMuted(): boolean {
  try {
    const saved = safeGetItem(TITLE_MUTE_STORAGE_KEY);
    if (saved === '1') return true;
    if (saved === '0') return false;
    return !readAudioPreferences().bgm;
  } catch {
    return false;
  }
}

function decodeAudioBuffer(ctx: AudioContext, raw: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise<AudioBuffer>((resolve, reject) => {
    const copy = raw.slice(0);
    let settled = false;
    const ok = (ab: AudioBuffer) => { if (!settled) { settled = true; resolve(ab); } };
    const fail = (err: unknown) => { if (!settled) { settled = true; reject(err); } };
    try {
      const res = ctx.decodeAudioData(copy, ok, fail);
      if (res && typeof res.then === 'function') {
        void res.then(ok, fail);
      }
    } catch (err) {
      fail(err);
    }
  });
}

function waitWithTimeout<T>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      resolve(fallback);
    }, Math.max(0, timeoutMs));
    void promise.then(
      (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(fallback);
      },
    );
  });
}

function waitForElementReady(audio: HTMLMediaElement, timeoutMs: number): Promise<void> {
  if (audio.readyState >= 2) return Promise.resolve();
  try {
    if (audio.readyState === 0 && typeof audio.load === 'function') audio.load();
  } catch { /* ignore load errors; play() will report them */ }
  return new Promise<void>((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      audio.removeEventListener('loadeddata', done);
      audio.removeEventListener('canplay', done);
      audio.removeEventListener('error', done);
      resolve();
    };
    const timer = setTimeout(done, Math.max(0, timeoutMs));
    audio.addEventListener('loadeddata', done, { once: true });
    audio.addEventListener('canplay', done, { once: true });
    audio.addEventListener('error', done, { once: true });
  });
}

export type TitleBgmStartStatus = 'started' | 'muted' | 'ended' | 'blocked';

export function useLaunchTitleBgm(active: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [muted, setMuted] = useState<boolean>(readInitialMuted);
  const [needsSoundGesture, setNeedsSoundGesture] = useState(false);

  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const activeRef = useRef(active);
  activeRef.current = active;

  /** 1回完結再生のライフサイクル管理（一度最後まで鳴り終えたら二度と繰り返さない） */
  const startedFromZeroRef = useRef(false);
  const endedOnceRef = useRef(false);
  const primedRef = useRef(false);
  const sessionGenRef = useRef(0);
  const startInFlightRef = useRef<Promise<TitleBgmStartStatus> | null>(null);

  /** Web Audio 直接再生（非 Android 優先）の状態 */
  const modeRef = useRef<'webaudio' | 'element' | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const bufferPromiseRef = useRef<Promise<AudioBuffer | null> | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const startedAtCtxTimeRef = useRef(0);
  const offsetSecRef = useRef(0);
  const playingRef = useRef(false);

  const targetVolume = useCallback(() => {
    if (mutedRef.current) return 0;
    const pref = readAudioPreferences();
    if (!pref.bgm) return 0;
    return Math.max(0, Math.min(1, pref.volume * TITLE_SCREEN_BGM_SUBTLE_GAIN));
  }, []);

  const stopWebAudioNode = useCallback((fadeMs: number, saveOffset: boolean) => {
    const src = sourceRef.current;
    const gain = gainRef.current;
    if (!src) return;
    const ctx = sharedAudioContext();
    const buf = bufferRef.current;
    if (saveOffset && ctx && buf) {
      offsetSecRef.current = Math.min(
        buf.duration,
        offsetSecRef.current + Math.max(0, ctx.currentTime - startedAtCtxTimeRef.current),
      );
    }
    // onended で markEnded() が誤って走らないよう、stop より先に参照を外す。
    sourceRef.current = null;
    gainRef.current = null;
    playingRef.current = false;
    src.onended = () => {
      try { src.disconnect(); } catch { /* already disconnected */ }
      try { gain?.disconnect(); } catch { /* already disconnected */ }
    };
    try {
      if (ctx && gain && fadeMs > 0 && ctx.state === 'running') {
        const now = ctx.currentTime;
        const end = now + fadeMs / 1000;
        const current = Number.isFinite(gain.gain.value) ? Math.max(0, gain.gain.value) : 0;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(current, now);
        gain.gain.linearRampToValueAtTime(0, end);
        src.stop(end + 0.015);
      } else {
        src.stop();
      }
    } catch {
      try { src.disconnect(); } catch { /* already disconnected */ }
      try { gain?.disconnect(); } catch { /* already disconnected */ }
    }
  }, []);

  const markEnded = useCallback(() => {
    endedOnceRef.current = true;
    setNeedsSoundGesture(false);
    stopWebAudioNode(0, false);
    const audio = audioRef.current;
    if (audio) {
      audio.loop = false;
      audio.pause();
    }
  }, [stopWebAudioNode]);

  const preloadBuffer = useCallback((): Promise<AudioBuffer | null> => {
    if (isAndroidAudio() || typeof fetch !== 'function') return Promise.resolve(null);
    if (bufferRef.current) return Promise.resolve(bufferRef.current);
    if (bufferPromiseRef.current) return bufferPromiseRef.current;
    const ctx = sharedAudioContext();
    if (!ctx || ctx.state === 'closed') return Promise.resolve(null);
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = setTimeout(() => controller?.abort(), BUFFER_FETCH_TIMEOUT_MS);
    const task = fetch(TITLE_SCREEN_BGM_SRC, controller ? { signal: controller.signal } : undefined)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.arrayBuffer();
      })
      .then((raw) => decodeAudioBuffer(ctx, raw))
      .then((buf) => {
        if (!endedOnceRef.current) {
          bufferRef.current = buf;
        }
        return buf;
      })
      .catch(() => {
        // 一時的な失敗なら次回リトライ／<audio> フォールバックへ回す
        if (bufferPromiseRef.current === task) bufferPromiseRef.current = null;
        return null;
      })
      .finally(() => {
        clearTimeout(timer);
      });
    bufferPromiseRef.current = task;
    return task;
  }, []);

  const startWebAudioAt = useCallback((ctx: AudioContext, buffer: AudioBuffer, offsetSec: number, volume: number): boolean => {
    const safeOffset = Math.max(0, Math.min(offsetSec, Math.max(0, buffer.duration - 0.01)));
    if (safeOffset >= buffer.duration - 0.05) {
      markEnded();
      return false;
    }
    stopWebAudioNode(0, false);
    try {
      const gain = ctx.createGain();
      gain.gain.value = volume;
      gain.connect(ctx.destination);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = false;
      src.connect(gain);
      src.onended = () => {
        if (sourceRef.current !== src) return;
        sourceRef.current = null;
        gainRef.current = null;
        playingRef.current = false;
        try { src.disconnect(); } catch { /* already disconnected */ }
        try { gain.disconnect(); } catch { /* already disconnected */ }
        markEnded();
      };
      sourceRef.current = src;
      gainRef.current = gain;
      startedAtCtxTimeRef.current = ctx.currentTime;
      offsetSecRef.current = safeOffset;
      playingRef.current = true;
      modeRef.current = 'webaudio';
      src.start(0, safeOffset);
      return true;
    } catch {
      sourceRef.current = null;
      gainRef.current = null;
      playingRef.current = false;
      return false;
    }
  }, [markEnded, stopWebAudioNode]);

  const resumeWebAudioFromOffset = useCallback(async (volume: number): Promise<boolean> => {
    const gen = sessionGenRef.current;
    const buffer = bufferRef.current;
    if (!buffer || endedOnceRef.current || mutedRef.current || !activeRef.current) return false;
    if (offsetSecRef.current >= buffer.duration - 0.05) {
      markEnded();
      return false;
    }
    const ctx = await resumeSharedAudioReady(CONTEXT_RESUME_TIMEOUT_MS);
    if (!ctx || gen !== sessionGenRef.current || endedOnceRef.current || mutedRef.current || !activeRef.current) {
      return false;
    }
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return false;
    if (playingRef.current) return true;
    return startWebAudioAt(ctx, buffer, offsetSecRef.current, volume);
  }, [markEnded, startWebAudioAt]);

  // エンブレム表示中に 15 秒音源を先読み・デコードしておく（非 Android のみ）。
  useEffect(() => {
    if (!isAndroidAudio() && !endedOnceRef.current) {
      void preloadBuffer();
    }
  }, [preloadBuffer]);

  /**
   * エンブレム画面タップ等のユーザージェスチャ内で呼び出し、ブラウザの音声再生ロックを事前解除する。
   * 非 Android では AudioContext の解錠と先読みだけを行い、<audio>.play()/pause() の競合を起こさない。
   */
  const primeFromGesture = useCallback(() => {
    if (endedOnceRef.current || startedFromZeroRef.current) return;
    if (!isAndroidAudio()) {
      sharedAudioContextResumed();
      void preloadBuffer();
      return;
    }
    const audio = audioRef.current;
    if (!audio || primedRef.current || activeRef.current) return;
    primedRef.current = true;
    const gen = sessionGenRef.current;
    try {
      audio.loop = false;
      unlockTitleBgm(audio, 0);
      if (audio.currentTime !== 0) audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        void p.then(() => {
          if (gen === sessionGenRef.current && !activeRef.current && !startedFromZeroRef.current) {
            audio.pause();
            try { audio.currentTime = 0; } catch { /* ignore */ }
          }
        }).catch(() => {
          if (gen === sessionGenRef.current) primedRef.current = false;
        });
      }
    } catch {
      primedRef.current = false;
    }
  }, [preloadBuffer]);

  /**
   * OP 開始時（または自動再生ブロック後の最初のタップ時）に必ず 0.00s から 1 回だけ再生を開始する。
   * - 一度鳴り始めたら二度と巻き戻さない（OP のスキップ → タイトル画面でも、途切れず・繰り返さず、そのまま最後まで鳴る）。
   * - ミュート中／設定でBGMオフのときは音声を鳴らさず即 `muted` を返す（映像のみ再生）。
   * - ブラウザの自動再生ポリシーでブロックされた場合は `blocked` を返し、呼び出し側で映像も 0.00s で待機させる。
   */
  const startBgmFromBeginning = useCallback((volumeOverride?: number): Promise<TitleBgmStartStatus> => {
    const audio = audioRef.current;
    if (endedOnceRef.current) return Promise.resolve('ended');
    const vol = volumeOverride ?? targetVolume();
    if (vol <= 0 || mutedRef.current) {
      setNeedsSoundGesture(false);
      return Promise.resolve('muted');
    }
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      return Promise.resolve('blocked');
    }
    if (audio) audio.loop = false;
    // すでに 0.00s から鳴り始めている（OPの途中でスキップした／OP → タイトルへ移った等）ときは、
    // 巻き戻さずそのまま続ける。ここで頭に戻すと、スキップした瞬間にBGMが最初から鳴り直してしまう。
    if (startedFromZeroRef.current) {
      setNeedsSoundGesture(false);
      if (modeRef.current === 'webaudio') {
        if (!playingRef.current) {
          void resumeWebAudioFromOffset(vol);
        } else if (gainRef.current) {
          const ctx = sharedAudioContext();
          if (ctx) {
            try {
              gainRef.current.gain.cancelScheduledValues(ctx.currentTime);
              gainRef.current.gain.setValueAtTime(vol, ctx.currentTime);
            } catch {
              gainRef.current.gain.value = vol;
            }
          }
        }
        return Promise.resolve('started');
      }
      if (audio) {
        unlockTitleBgm(audio, vol);
        if (audio.paused && !audio.ended) void audio.play().catch(() => undefined); // 自動再生制限・中断時の拒否は次の操作／復帰時に再試行する
      }
      return Promise.resolve('started');
    }
    if (startInFlightRef.current) return startInFlightRef.current;

    const gen = sessionGenRef.current;
    const task = (async (): Promise<TitleBgmStartStatus> => {
      if (!isAndroidAudio()) {
        const existingCtx = sharedAudioContext();
        if (existingCtx) {
          const ctx = await resumeSharedAudioReady(CONTEXT_RESUME_TIMEOUT_MS);
          if (gen !== sessionGenRef.current || endedOnceRef.current) return 'ended';
          if (mutedRef.current || (volumeOverride ?? targetVolume()) <= 0) {
            setNeedsSoundGesture(false);
            return 'muted';
          }
          if (!ctx) {
            setNeedsSoundGesture(true);
            return 'blocked';
          }
          const buffer = bufferRef.current ?? await waitWithTimeout(preloadBuffer(), BUFFER_WAIT_TIMEOUT_MS, null);
          if (gen !== sessionGenRef.current || endedOnceRef.current) return 'ended';
          if (mutedRef.current || (volumeOverride ?? targetVolume()) <= 0) {
            setNeedsSoundGesture(false);
            return 'muted';
          }
          const state = ctx.state as AudioContextState | 'interrupted';
          if (state !== 'running') {
            setNeedsSoundGesture(true);
            return 'blocked';
          }
          if (buffer && startWebAudioAt(ctx, buffer, 0, volumeOverride ?? targetVolume())) {
            startedFromZeroRef.current = true;
            setNeedsSoundGesture(false);
            return 'started';
          }
        }
      }

      if (!audio) {
        setNeedsSoundGesture(false);
        return 'muted';
      }
      if (!isAndroidAudio()) {
        const ctxReady = await ensureTitleBgmContextRunning(audio, CONTEXT_RESUME_TIMEOUT_MS);
        if (gen !== sessionGenRef.current || endedOnceRef.current) return 'ended';
        if (!ctxReady) {
          setNeedsSoundGesture(true);
          return 'blocked';
        }
        await waitForElementReady(audio, ELEMENT_READY_TIMEOUT_MS);
      }
      if (gen !== sessionGenRef.current || endedOnceRef.current) return 'ended';
      if (mutedRef.current || (volumeOverride ?? targetVolume()) <= 0) {
        setNeedsSoundGesture(false);
        return 'muted';
      }
      try { audio.currentTime = 0; } catch { /* ignore before metadata */ }
      modeRef.current = 'element';
      unlockTitleBgm(audio, volumeOverride ?? targetVolume());
      try {
        await audio.play();
        if (gen !== sessionGenRef.current || endedOnceRef.current) {
          audio.pause();
          return 'ended';
        }
        startedFromZeroRef.current = true;
        setNeedsSoundGesture(false);
        return 'started';
      } catch {
        if (gen === sessionGenRef.current && !startedFromZeroRef.current && !endedOnceRef.current) {
          try { audio.pause(); audio.currentTime = 0; } catch { /* ignore */ }
          setNeedsSoundGesture(true);
        }
        return 'blocked';
      }
    })().finally(() => {
      if (startInFlightRef.current === task) startInFlightRef.current = null;
    });
    startInFlightRef.current = task;
    return task;
  }, [preloadBuffer, resumeWebAudioFromOffset, startWebAudioAt, targetVolume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = false;
    const onEnded = () => {
      if (modeRef.current !== 'webaudio') markEnded();
    };
    audio.addEventListener('ended', onEnded);
    return () => audio.removeEventListener('ended', onEnded);
  }, [markEnded]);

  // 非 Android のフォールバック（<audio>）でも、AudioContext が停止したら即 pause して壊れたCD化を防ぐ
  useEffect(() => {
    if (isAndroidAudio()) return;
    const ctx = sharedAudioContext();
    if (!ctx || typeof ctx.addEventListener !== 'function') return;
    const onStateChange = () => {
      if (modeRef.current !== 'element') return;
      const audio = audioRef.current;
      if (!audio) return;
      const state = ctx.state as AudioContextState | 'interrupted';
      if (state !== 'running') {
        if (!audio.paused) audio.pause();
        return;
      }
      if (
        activeRef.current &&
        startedFromZeroRef.current &&
        !endedOnceRef.current &&
        !mutedRef.current &&
        targetVolume() > 0 &&
        audio.paused &&
        !audio.ended &&
        document.visibilityState !== 'hidden'
      ) {
        unlockTitleBgm(audio, targetVolume());
        void audio.play().catch(() => undefined); // 自動再生制限・中断時の拒否は次の操作／復帰時に再試行する
      }
    };
    ctx.addEventListener('statechange', onStateChange);
    return () => ctx.removeEventListener('statechange', onStateChange);
  }, [targetVolume]);

  // active が false になったらフェード停止、true かつ既に開始済み（OP → タイトル画面引き継ぎ中）なら継続再生を維持
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.loop = false;
    if (!active) {
      if (modeRef.current === 'webaudio' && playingRef.current) {
        stopWebAudioNode(140, true);
        return;
      }
      if (audio && !audio.paused) {
        setTitleBgmVolume(audio, 0);
        const t = window.setTimeout(() => audio.pause(), 180);
        return () => window.clearTimeout(t);
      }
      return;
    }
    if (endedOnceRef.current) return;
    if (muted || targetVolume() <= 0) {
      if (modeRef.current === 'webaudio' && playingRef.current) {
        stopWebAudioNode(25, true);
      } else if (audio && !audio.paused) {
        setTitleBgmVolume(audio, 0);
        audio.pause();
      }
      return;
    }
    if (startedFromZeroRef.current && document.visibilityState !== 'hidden') {
      if (modeRef.current === 'webaudio') {
        if (!playingRef.current) void resumeWebAudioFromOffset(targetVolume());
      } else if (audio && audio.paused && !audio.ended) {
        void (async () => {
          if (!isAndroidAudio()) {
            const ok = await ensureTitleBgmContextRunning(audio, CONTEXT_RESUME_TIMEOUT_MS);
            if (!ok || !activeRef.current || endedOnceRef.current || mutedRef.current) return;
          }
          unlockTitleBgm(audio, targetVolume());
          void audio.play().catch(() => undefined); // 自動再生制限・中断時の拒否は次の操作／復帰時に再試行する
        })();
      }
    }
  }, [active, muted, resumeWebAudioFromOffset, stopWebAudioNode, targetVolume]);

  useEffect(() => {
    const onVis = () => {
      const audio = audioRef.current;
      if (document.visibilityState === 'hidden') {
        if (modeRef.current === 'webaudio') {
          stopWebAudioNode(0, true);
        } else if (audio) {
          audio.pause();
        }
        return;
      }
      if (
        activeRef.current &&
        startedFromZeroRef.current &&
        !endedOnceRef.current &&
        !mutedRef.current &&
        targetVolume() > 0
      ) {
        if (modeRef.current === 'webaudio') {
          if (!playingRef.current) void resumeWebAudioFromOffset(targetVolume());
        } else if (audio && !audio.ended) {
          void (async () => {
            if (!isAndroidAudio()) {
              const ok = await ensureTitleBgmContextRunning(audio, CONTEXT_RESUME_TIMEOUT_MS);
              if (!ok || !activeRef.current || endedOnceRef.current || mutedRef.current) return;
            }
            unlockTitleBgm(audio, targetVolume());
            void audio.play().catch(() => undefined); // 自動再生制限・中断時の拒否は次の操作／復帰時に再試行する
          })();
        }
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [resumeWebAudioFromOffset, stopWebAudioNode, targetVolume]);

  useEffect(() => () => {
    sessionGenRef.current += 1;
    stopWebAudioNode(60, false);
    if (endedOnceRef.current) {
      bufferRef.current = null;
      bufferPromiseRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [stopWebAudioNode]);

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    try {
      safeLocalStorage()?.setItem(TITLE_MUTE_STORAGE_KEY, next ? '1' : '0');
    } catch { /* ignore storage restrictions */ }
    writeAudioPreferences({ bgm: !next });
    const audio = audioRef.current;
    if (audio) audio.loop = false;
    if (next) {
      setNeedsSoundGesture(false);
      if (modeRef.current === 'webaudio') {
        stopWebAudioNode(25, true);
      } else if (audio) {
        setTitleBgmVolume(audio, 0);
        audio.pause();
      }
    } else if (activeRef.current && !endedOnceRef.current) {
      const vol = Math.max(0.08, readAudioPreferences().volume * TITLE_SCREEN_BGM_SUBTLE_GAIN);
      if (!isAndroidAudio() && sharedAudioContext()) {
        // ユーザー操作の同期スタック内で AudioContext の解除だけは必ず試みる
        sharedAudioContextResumed();
        if (!startedFromZeroRef.current) {
          void startBgmFromBeginning(vol);
        } else if (modeRef.current === 'webaudio') {
          void resumeWebAudioFromOffset(vol);
        } else if (audio) {
          void (async () => {
            const ok = await ensureTitleBgmContextRunning(audio, CONTEXT_RESUME_TIMEOUT_MS);
            if (!ok || !activeRef.current || endedOnceRef.current || mutedRef.current) return;
            unlockTitleBgm(audio, vol);
            void audio.play().catch(() => undefined); // 自動再生制限・中断時の拒否は次の操作／復帰時に再試行する
          })();
        }
        return;
      }
      if (!audio) return;
      if (!startedFromZeroRef.current) {
        try { audio.currentTime = 0; } catch { /* ignore */ }
      }
      unlockTitleBgm(audio, vol);
      const gen = sessionGenRef.current;
      const playTask: Promise<TitleBgmStartStatus> = audio.play().then(
        (): TitleBgmStartStatus => {
          if (gen !== sessionGenRef.current || endedOnceRef.current) {
            audio.pause();
            return 'ended';
          }
          modeRef.current = 'element';
          startedFromZeroRef.current = true;
          setNeedsSoundGesture(false);
          return 'started';
        },
        (): TitleBgmStartStatus => 'blocked',
      ).finally(() => {
        if (startInFlightRef.current === playTask) startInFlightRef.current = null;
      });
      if (!startedFromZeroRef.current) startInFlightRef.current = playTask;
    }
  }, [resumeWebAudioFromOffset, startBgmFromBeginning, stopWebAudioNode]);

  const stopTitleBgm = useCallback(() => {
    activeRef.current = false;
    endedOnceRef.current = true;
    sessionGenRef.current += 1;
    startInFlightRef.current = null;
    setNeedsSoundGesture(false);
    stopWebAudioNode(80, false);
    bufferRef.current = null;
    bufferPromiseRef.current = null;
    const audio = audioRef.current;
    if (!audio) return;
    setTitleBgmVolume(audio, 0);
    audio.pause();
    try {
      audio.currentTime = 0;
    } catch { /* ignore seek before metadata */ }
  }, [stopWebAudioNode]);

  return {
    audioRef,
    muted,
    needsSoundGesture,
    primeFromGesture,
    startBgmFromBeginning,
    markEnded,
    toggleMute,
    stopTitleBgm,
  };
}

export function TitleBgmMuteButton({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className="launch-bgm-toggle"
      onClick={onToggle}
      aria-pressed={!muted}
      aria-label={muted ? 'タイトルBGMをオンにする' : 'タイトルBGMをミュートする'}
      data-title-bgm-toggle
    >
      {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
      <span>{muted ? 'BGM OFF' : 'BGM ON'}</span>
    </button>
  );
}
