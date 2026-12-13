import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { CANVAS_MAX_PIXELS, planRevealCanvas, releaseCanvas, releaseVideo, revealHardLimitMs } from '../src/components/gachaRevealSafety';

describe('ガチャ演出の落ちにくさ（2026-12-13）', () => {
  it('低スペックでは dpr 1・粒を減らし・稲妻を描かない', () => {
    const p = planRevealCanvas({ lite: true, dpr: 3, width: 390, height: 844 });
    expect(p.dpr).toBe(1);
    expect(p.pixelWidth).toBe(390);
    expect(p.particleScale).toBeLessThan(1);
    expect(p.arcs).toBe(false);
  });
  it('メモリ4GB以下の端末も低スペック扱い', () => {
    const p = planRevealCanvas({ lite: false, dpr: 3, width: 390, height: 844, deviceMemory: 4 });
    expect(p.dpr).toBe(1);
    expect(p.arcs).toBe(false);
  });
  it('通常端末でも dpr は 1.5 まで・Canvas の実画素数は上限以内', () => {
    const p = planRevealCanvas({ lite: false, dpr: 3, width: 430, height: 932, deviceMemory: 8 });
    expect(p.dpr).toBeLessThanOrEqual(1.5);
    expect(p.pixelWidth * p.pixelHeight).toBeLessThanOrEqual(CANVAS_MAX_PIXELS);
    expect(p.arcs).toBe(true);
  });
  it('巨大な画面（タブレット・PC）でも画素数の上限を超えない', () => {
    const p = planRevealCanvas({ lite: false, dpr: 2, width: 2560, height: 1440, deviceMemory: 8 });
    expect(p.dpr).toBeGreaterThanOrEqual(1);
    // dpr 1 でも超える大画面は、それ以上は下げない（1 が下限）
    expect(p.dpr).toBe(1);
  });
  it('極端に小さい画面でも 320×480 を下限にする', () => {
    const p = planRevealCanvas({ lite: true, dpr: 1, width: 100, height: 100 });
    expect([p.pixelWidth, p.pixelHeight]).toEqual([320, 480]);
  });
  it('releaseVideo は pause → src を外す → load の順で呼び、例外を外に出さない', () => {
    const calls: string[] = [];
    releaseVideo({ pause: () => calls.push('pause'), removeAttribute: (n) => calls.push(`rm:${n}`), load: () => calls.push('load') });
    expect(calls).toEqual(['pause', 'rm:src', 'load']);
    const boom = () => { throw new Error('x'); };
    expect(() => releaseVideo({ pause: boom, removeAttribute: boom, load: boom })).not.toThrow();
    expect(() => releaseVideo(null)).not.toThrow();
  });
  it('releaseCanvas は 0×0 にする', () => {
    const c = { width: 800, height: 1200 };
    releaseCanvas(c);
    expect(c).toEqual({ width: 0, height: 0 });
    expect(() => releaseCanvas(undefined)).not.toThrow();
  });
  it('保険の時間は予定より長い', () => {
    expect(revealHardLimitMs(5000)).toBeGreaterThan(5000);
    expect(revealHardLimitMs(-1)).toBeGreaterThan(0);
  });
});

describe('ガチャ演出：対策が外れていない（ソース確認）', () => {
  const reveal = readFileSync('src/components/GachaReveal.tsx', 'utf8');
  const fx = readFileSync('src/components/gachaSummonFx.tsx', 'utf8');
  const css = readFileSync('src/components/gacha-summon-theater.css', 'utf8');
  const room = readFileSync('src/components/GachaRoom.tsx', 'utf8');

  it('閉じるとき動画のデコーダを手放す／裏に回ったら結果へ／第2幕でデュオ動画を止める', () => {
    expect(reveal).toContain('releaseVideo(v)');
    expect(reveal).toContain("document.addEventListener('visibilitychange', onHidden)");
    expect(reveal).toContain("if (act === 'orb') bgVideoRef.current?.pause()");
    expect(reveal).toContain('revealHardLimitMs(');
  });
  it('Canvas は画素数の上限つき・裏で止まる・閉じるとき解放する', () => {
    expect(fx).toContain('planRevealCanvas(');
    expect(fx).not.toMatch(/Math\.min\(2,\s*window\.devicePixelRatio/);
    expect(fx).toContain('releaseCanvas(canvas)');
    expect(fx).toContain("document.addEventListener('visibilitychange', onVisibility)");
  });
  it('全画面の filter アニメ（invert/contrast）を使わず、板の opacity で表現する', () => {
    const neg = css.slice(css.indexOf('@keyframes gacha-reversal-negative'), css.indexOf('@keyframes gacha-reversal-blackout'));
    const imp = css.slice(css.indexOf('@keyframes gacha-impact-contrast'), css.indexOf('@keyframes gacha-impact-banner-flash'));
    for (const k of [neg, imp]) {
      expect(k).not.toMatch(/filter\s*:/);
      expect(k).toContain('opacity');
    }
    expect(css).not.toMatch(/\.gacha-reveal-duo-backdrop\s*\{[^}]*blur\(8px\)\s+saturate/);
  });
  it('演出が例外を出しても結果画面へ進める（GachaRevealGuard）', () => {
    expect(room).toContain('<GachaRevealGuard');
    expect(room).toContain('onFail={() => setRevealing(false)}');
    expect(readFileSync('src/components/GachaRevealGuard.tsx', 'utf8')).toContain('getDerivedStateFromError');
  });
  it('「結果を見る」ボタンと reduced-motion の経路は残っている', () => {
    expect(reveal).toContain('結果を見る');
    expect(reveal).toContain('prefers-reduced-motion: reduce');
  });
});
