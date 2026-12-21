/** Safari on iOS ignores HTMLMediaElement.volume. Control the title through
 * Web Audio like battle music, without changing the licensed source file.
 * Retain one media source per element (also across StrictMode effects).
 */
// AudioContext.resume() はユーザー操作の前にブラウザが拒むことが通常。次の操作・再生で再び resume するので、
// このファイルの `.resume().catch(() => {})` は意図して捨てている。
import { resumeSharedAudioReady, sharedAudioContext } from './sharedAudioContext';
import { isAndroidAudio } from './audioPlatform';

type Route = { context: AudioContext; gain: GainNode; source: MediaElementAudioSourceNode };
const routes = new WeakMap<HTMLMediaElement, Route>();
const activeFades = new WeakMap<HTMLMediaElement, number>();

function clampedVolume(volume: number): number {
  return Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0;
}

function cancelFade(audio: HTMLMediaElement): void {
  const frame = activeFades.get(audio);
  if (frame !== undefined && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(frame);
  }
  activeFades.delete(audio);
}

function currentTitleBgmVolume(audio: HTMLMediaElement): number {
  return routes.get(audio)?.gain.gain.value ?? audio.volume;
}

function applyTitleBgmVolume(audio: HTMLMediaElement, value: number, smooth = true): void {
  let route = routes.get(audio);
  // Android は volume が効くので Web Audio に通さない（通すと音割れしやすい。audioPlatform.ts）
  if (!route && isAndroidAudio()) { audio.volume = value; return; }
  if (!route) {
    const context = sharedAudioContext();
    if (context) {
      try {
        const gain = context.createGain();
        const source = context.createMediaElementSource(audio);
        gain.gain.value = value; // Set BEFORE connecting: never leak a full-volume frame.
        source.connect(gain);
        gain.connect(context.destination);
        route = { context, gain, source };
        routes.set(audio, route);
      } catch {
        /* つなげない環境では audio.volume で代用（共有コンテキストは閉じない） */
      }
    }
  }
  if (route) {
    audio.volume = 1; // Only the gain node attenuates (no accidental double correction).
    const t = route.context.currentTime;
    try {
      route.gain.gain.cancelScheduledValues(t);
      if (smooth && route.context.state === 'running') route.gain.gain.setTargetAtTime(value, t, 0.02);
      else route.gain.gain.setValueAtTime(value, t);
    } catch { route.gain.gain.value = value; }
  } else {
    audio.volume = value; // Older browsers without Web Audio.
  }
}

export function setTitleBgmVolume(audio: HTMLMediaElement, volume: number): void {
  cancelFade(audio);
  applyTitleBgmVolume(audio, clampedVolume(volume));
}

/**
 * Smoothly transition the title track gain. On Web Audio platforms schedule one
 * continuous AudioParam ramp (rather than repeatedly cancelling/restarting a
 * short target ramp per animation frame); Android WebView uses media-element
 * volume and updates it on animation frames.
 */
export function fadeTitleBgmVolume(audio: HTMLMediaElement, volume: number, durationMs = 360): void {
  cancelFade(audio);
  const target = clampedVolume(volume);
  if (!Number.isFinite(durationMs) || durationMs <= 0 || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
    applyTitleBgmVolume(audio, target, false);
    return;
  }
  const start = clampedVolume(currentTitleBgmVolume(audio));
  if (Math.abs(start - target) < 0.001) {
    applyTitleBgmVolume(audio, target, false);
    return;
  }
  let route = routes.get(audio);
  if (!route && !isAndroidAudio()) {
    applyTitleBgmVolume(audio, start, false);
    route = routes.get(audio);
  }
  if (route) {
    const param = route.gain.gain;
    const at = route.context.currentTime;
    try {
      if (typeof param.cancelAndHoldAtTime === 'function') {
        param.cancelAndHoldAtTime(at);
      } else {
        param.cancelScheduledValues(at);
        param.setValueAtTime(start, at);
      }
      param.linearRampToValueAtTime(target, at + durationMs / 1000);
      return;
    } catch {
      /* Older AudioParam implementations use the frame-based fallback below. */
    }
  }
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const tick = (now: number) => {
    const progress = Math.max(0, Math.min(1, (now - startedAt) / durationMs));
    const eased = progress * progress * (3 - 2 * progress);
    applyTitleBgmVolume(audio, start + (target - start) * eased, progress < 1);
    if (progress >= 1) {
      activeFades.delete(audio);
      return;
    }
    activeFades.set(audio, window.requestAnimationFrame(tick));
  };
  activeFades.set(audio, window.requestAnimationFrame(tick));
}

/** Call during a gesture as well as playback effects to recover interruptions. */
export function unlockTitleBgm(audio: HTMLMediaElement, volume: number): void {
  setTitleBgmVolume(audio, volume);
  const context = routes.get(audio)?.context;
  if (context && context.state !== 'running' && context.state !== 'closed') void context.resume().catch(() => {});
}

/**
 * Ensure the AudioContext routing a media element is actually running before
 * calling audio.play(), avoiding WebKit/Chromium ring-buffer stutter ("broken CD").
 * Android native bypasses Web Audio, so it returns true immediately.
 */
export async function ensureTitleBgmContextRunning(audio: HTMLMediaElement, timeoutMs = 300): Promise<boolean> {
  if (isAndroidAudio()) return true;
  const existing = routes.get(audio)?.context ?? sharedAudioContext();
  if (!existing) return true;
  if (existing.state === 'running') return true;
  if (existing.state === 'closed') return false;
  return (await resumeSharedAudioReady(timeoutMs)) !== null;
}

