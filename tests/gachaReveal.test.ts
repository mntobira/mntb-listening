import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { RARITY_STARS, burstSfx, revealSteps, revealTotalMs } from '../src/components/gachaRevealSteps';

describe('ガチャの確定演出（青→金→虹→大当たり）', () => {
  it('引いたレア度の色で止まり、それより上の色は出さない', () => {
    expect(revealSteps('N').map(s => s.stage)).toEqual(['blue']);
    expect(revealSteps('R').map(s => s.stage)).toEqual(['blue', 'gold']);
    expect(revealSteps('SR').map(s => s.stage)).toEqual(['blue', 'gold', 'rainbow']);
    expect(revealSteps('UR').map(s => s.stage)).toEqual(['blue', 'gold', 'rainbow', 'ur']);
    expect(revealSteps('LR').map(s => s.stage)).toEqual(['blue', 'gold', 'rainbow', 'ur', 'lr']);
  });
  it('大当たりほど長く、どれも動画の安全装置（8秒）より短い', () => {
    const t = (['N', 'R', 'SR', 'UR', 'LR'] as const).map(revealTotalMs);
    expect(t).toEqual([...t].sort((a, b) => a - b));
    for (const ms of t) expect(ms).toBeLessThan(8000);
    // E1（2026-10-30）：短すぎたので長く。いちばん短い N でも2秒以上
    expect(t[0]).toBeGreaterThanOrEqual(2000);
  });
  it('星の数と弾けたときの音', () => {
    expect([RARITY_STARS.N, RARITY_STARS.R, RARITY_STARS.SR, RARITY_STARS.UR, RARITY_STARS.LR]).toEqual([2, 3, 4, 5, 6]);
    expect(burstSfx('LR')).toBe('jackpot'); expect(burstSfx('UR')).toBe('jackpot'); expect(burstSfx('SR')).toBe('jackpot'); expect(burstSfx('N')).toBe('gacha');
  });
  it('ガチャ画面が確定演出を使い、「結果を見る」で飛ばせる', () => {
    const room = readFileSync('src/components/GachaRoom.tsx', 'utf8');
    expect(room).toContain('<GachaReveal');
    expect(readFileSync('src/components/GachaReveal.tsx', 'utf8')).toContain('結果を見る');
  });
});

describe('E1：ゲージで結果が先に分からない（2026-10-30）', () => {
  it('ゲージは毎回5本並べる（引いたレア度の段数だけ並べない）', () => {
    const src = readFileSync('src/components/GachaReveal.tsx', 'utf8');
    expect(src).toContain('REVEAL_ORDER.map(');
    expect(src).not.toContain('steps.map((s, i) => <li');
  });
  it('LR 以外は最後に溜めがある', async () => {
    const { hasTease } = await import('../src/components/gachaRevealSteps');
    expect(hasTease('N')).toBe(true); expect(hasTease('UR')).toBe(true); expect(hasTease('LR')).toBe(false);
  });
});

describe('ガチャ演出の2段階（2026-12-15）：ボタンを押せ！ → 確定演出', () => {
  const src = readFileSync('src/components/GachaReveal.tsx', 'utf8');
  it('1段目はタップ待ち。押すまで2段目（動画・音・タイマー）を始めない', () => {
    expect(src).toContain('GachaRevealGate');
    expect(src).toContain('ボタンを押せ！');
    expect(src).toMatch(/const \[armed, setArmed\] = useState\(false\)/);
    expect(src).toMatch(/if \(armed\) return <GachaRevealRun/);
  });
  it('1段目にレア度を出さない・結果を見るで飛ばせる', () => {
    const gate = src.slice(src.indexOf('function GachaRevealGate'), src.indexOf('export function GachaReveal('));
    expect(gate).not.toContain('rarity');
    expect(gate).toContain('結果を見る');
    expect(gate).toContain('aria-modal="true"');
    expect(src).toContain('function useModalFocusTrap');
    expect(src).toContain("event.key !== 'Tab'");
    expect(src).toContain("event.key === 'Escape'");
    expect(src).toContain("sibling.setAttribute('inert', '')");
    expect(src).toContain('while (branch.parentElement)');
    expect(src).toContain('inerted.forEach(element => element.removeAttribute(\'inert\'))');
    expect(src).toContain('aria-label="ガチャの演出"');
  });
  it('2段目は今までの確定演出のまま（ゲージ5本・結果を見る）', () => {
    expect(src).toContain('REVEAL_ORDER.map(');
    expect(readFileSync('src/components/gacha-summon-theater.css', 'utf8')).toContain('.gacha-reveal-gate');
  });
});
