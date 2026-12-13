/**
 * ガチャ確定演出の「落ちにくさ」ヘルパー（2026-12-13）
 *
 * 症状：ガチャを引くと、アプリが突然落ちる（端末側のメモリ不足でページごと再読み込みされる型）。
 * 実機でしか起きず、開発環境では再現していない。そのため「落ちる原因になりうるもの」を順に減らす。
 *   1) 全画面 Canvas を高解像度（dpr 2〜3）で持ち続ける → 画素数に上限を付け、低スペックでは dpr 1
 *   2) 2本目の動画（オーブ）が始まっても、1本目（デュオ）をデコードし続ける → 第2幕で止めて解放
 *   3) 画面を閉じても動画・Canvas のメモリが残る（iOS Safari は Canvas を自動で手放さない）→ 明示的に解放
 *   4) 演出中にアプリが裏に回ると、止まった動画・音が残る → 裏に回ったら演出を終えて結果へ
 *   5) 演出の途中で例外が出ると画面が真っ白 → 例外時は演出を捨てて結果画面へ（GachaRevealGuard）
 *
 * ここは DOM を持たない純粋関数だけにして、単体テストできるようにしてある。
 */

export interface CanvasPlanInput {
  /** getPerfTier() === 'lite' */
  lite: boolean;
  /** window.devicePixelRatio */
  dpr: number;
  /** CSS ピクセルでの幅・高さ */
  width: number;
  height: number;
  /** navigator.deviceMemory（GB・無ければ undefined） */
  deviceMemory?: number;
}

export interface CanvasPlan {
  dpr: number;
  /** 実ピクセルの幅・高さ */
  pixelWidth: number;
  pixelHeight: number;
  /** 粒の数にかける倍率 */
  particleScale: number;
  /** 粒の総数の上限 */
  particleCap: number;
  /** 稲妻アークを描くか */
  arcs: boolean;
}

/** Canvas の実ピクセル数の上限（約 1.6 メガピクセル＝1080×1500 相当。メモリ約 6.4MB） */
export const CANVAS_MAX_PIXELS = 1_600_000;

export function planRevealCanvas(i: CanvasPlanInput): CanvasPlan {
  const lowMem = typeof i.deviceMemory === 'number' && i.deviceMemory > 0 && i.deviceMemory <= 4;
  const cheap = i.lite || lowMem;
  const w = Math.max(320, i.width);
  const h = Math.max(480, i.height);
  let dpr = Math.max(1, Math.min(cheap ? 1 : 1.5, i.dpr || 1));
  // 画素数の上限を超えるなら dpr を下げる（最低でも 1）
  const over = (w * dpr) * (h * dpr) / CANVAS_MAX_PIXELS;
  if (over > 1) dpr = Math.max(1, dpr / Math.sqrt(over));
  return {
    dpr,
    pixelWidth: Math.round(w * dpr),
    pixelHeight: Math.round(h * dpr),
    particleScale: cheap ? 0.6 : 1,
    particleCap: cheap ? 90 : 160,
    arcs: !cheap,
  };
}

/** 動画の入れ物から取り出した <video> を止めて、デコーダとバッファを手放す */
export interface ReleasableMedia {
  pause(): void;
  removeAttribute(name: string): void;
  load(): void;
}

export function releaseVideo(v: ReleasableMedia | null | undefined): void {
  if (!v) return;
  try { v.pause(); } catch { /* すでに外れている */ }
  try { v.removeAttribute('src'); } catch { /* 同上 */ }
  try { v.load(); } catch { /* jsdom など load 未実装の環境 */ }
}

/** Canvas のバッファを 0×0 にして手放す（iOS Safari は破棄しても Canvas のメモリを持ち続けることがある） */
export interface ReleasableCanvas {
  width: number;
  height: number;
}
export function releaseCanvas(c: ReleasableCanvas | null | undefined): void {
  if (!c) return;
  try { c.width = 0; c.height = 0; } catch { /* 無視 */ }
}

/** 演出全体の保険：どんなことがあっても、この時間を過ぎたら結果画面へ進む */
export const REVEAL_HARD_LIMIT_PAD_MS = 4000;
export function revealHardLimitMs(plannedMs: number): number {
  return Math.max(0, plannedMs) + REVEAL_HARD_LIMIT_PAD_MS;
}
