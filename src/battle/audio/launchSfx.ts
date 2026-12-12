/**
 * 起動エンブレムの効果音。タイトルOPの開始・終了時はBGMと重ならないよう独立効果音を鳴らさない。
 *
 *   open_shimmer … エンブレムが出たときの「きらきら」
 *
 * 音源は public/sfx/launch/*.mp3。store-assets/_tools/promo_sfx.py が numpy の数式だけで作った音
 * （素材・AI なし → 商用可・表記不要。public/sfx/launch/LICENSE_SFX.md）。
 *
 * ★勝手に大きな音を出さない★
 *   - タイトル画面の「BGM ON/OFF」が OFF なら鳴らさない（呼び出し側で判定）。
 *   - 音量は設定の音量（BGM と同じスライダー）に合わせる。
 *   - ブラウザが自動再生を止めている（AudioContext が running でない）ときは、その音は飛ばす。
 *     あとからまとめて鳴らす（＝タップした瞬間に3つが重なる）ことはしない。
 *     アプリ（Capacitor）はユーザー操作なしで鳴らせる設定なので、起動と同時に鳴る。
 */
import { sharedAudioContext, sharedAudioContextResumed } from './sharedAudioContext';

export const LAUNCH_SFX = ['open_shimmer'] as const;
export type LaunchSfx = (typeof LAUNCH_SFX)[number];

/**
 * エンブレム開始時のみ「きらきら」を鳴らす。タイトル遷移時の効果音はBGMに重ねない。
 * @param titleAtMs エンブレムが出てからタイトル画面に切り替わるまで（ms）
 *   - きらきら：エンブレムと同時
 */
export function launchCueSchedule(_titleAtMs: number): { name: LaunchSfx; at: number }[] {
  return [{ name: 'open_shimmer', at: 0 }];
}

const buffers = new Map<LaunchSfx, AudioBuffer>();
let loading: Promise<void> | null = null;
const LAUNCH_SFX_LOAD_TIMEOUT_MS = 1200;

/** 3つの音を読み込む（何度呼んでも1回だけ）。失敗しても投げない */
export function preloadLaunchSfx(): Promise<void> {
  if (loading) return loading;
  // Context を作る前に resume しても何も起きない。作成と再開を同時に行う。
  const ctx = sharedAudioContextResumed();
  if (!ctx || typeof fetch !== 'function') return Promise.resolve();
  loading = Promise.all(LAUNCH_SFX.map(async name => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LAUNCH_SFX_LOAD_TIMEOUT_MS);
    try {
      const response = await fetch(`/sfx/launch/${name}.mp3`, { signal: controller.signal });
      if (!response.ok) throw new Error(String(response.status));
      const buffer = await response.arrayBuffer();
      buffers.set(name, await ctx.decodeAudioData(buffer));
    } catch {
      /* 読めない音は鳴らさないだけ。ほかの起動音の読み込みは続ける */
    } finally {
      clearTimeout(timeout);
    }
  })).then(() => {
      // 1つでも読めなかったら、次に呼ばれたとき読み直せるようにする
      if (buffers.size < LAUNCH_SFX.length) loading = null;
    });
  return loading;
}

const live = new Set<{ src: AudioBufferSourceNode; gain: GainNode }>();

/**
 * 1つ鳴らす。読み込み済み・AudioContext が running のときだけ鳴って true。
 * @param volume 0〜1（設定の音量）
 */
export function playLaunchSfx(name: LaunchSfx, volume: number): boolean {
  const ctx = sharedAudioContext();
  const buf = buffers.get(name);
  if (!ctx || !buf || ctx.state !== 'running') return false;
  const v = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0;
  if (v <= 0) return false;
  try {
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buf;
    gain.gain.value = v;
    src.connect(gain).connect(ctx.destination);
    const node = { src, gain };
    live.add(node);
    src.onended = () => { live.delete(node); try { gain.disconnect(); } catch { /* 切断済み */ } };
    src.start();
    return true;
  } catch {
    return false;
  }
}

/** 鳴っている起動音をすっと消す（「はじめる」で次の画面へ進んだときなど。「誕生」と重ねない） */
export function fadeOutLaunchSfx(ms = 400): void {
  const ctx = sharedAudioContext();
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const { src, gain } of live) {
    try {
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + ms / 1000);
      src.stop(t + ms / 1000 + 0.02);
    } catch { /* すでに止まっている */ }
  }
}
