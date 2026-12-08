import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';

const css = (p: string) => readFileSync(p, 'utf8');

describe('2026-12-07 広告帯のすきま・タイトルのトビラ君の足', () => {
  it('ガチャはセリフ・候補・案内を残し、抽選ボタンを広告帯直上に固定する', () => {
    const gacha = css('src/components/gacha.css');
    expect(gacha).toContain('container-name: gacha-room');
    expect(gacha).toMatch(/@container gacha-room \(max-height: 600px\)[\s\S]*?\.gacha-banner-buddy \{ display: flex; \}/);
    expect(gacha).toMatch(/\.compact-gacha \.gacha-room \{[^}]*overflow-y:auto/s);
    expect(gacha).toMatch(/\.compact-gacha \.gacha-pulls \{[^}]*position:sticky; bottom:0/s);
    expect(gacha).toContain('padding-bottom:calc(var(--app-nav-h,72px) + 6px)');
    // 抽選ボタン（.gacha-pulls / [data-video-gacha]）は畳む対象に入れない
    const block = gacha.slice(gacha.indexOf('container-name: gacha-room'));
    expect(block).not.toMatch(/gacha-pulls\s*\{\s*display:\s*none/);
    expect(block).not.toMatch(/gacha-banner-buddy\s*\{\s*display:\s*none/);
    expect(block).not.toMatch(/gacha-banner-links\s*\{\s*display:\s*none/);
    expect(block).not.toMatch(/gacha-banner-picks\s*\{\s*display:\s*none/);
    expect(block).not.toContain('data-video-gacha');
  });

  it('ミッション・マナラッシュも下ナビ＋広告帯ぶんを除いた高さにする', () => {
    expect(css('src/components/growth-hub.css')).toMatch(
      /\.mana-hub-missions, \.mana-hub-rush \{ height: calc\(100% - var\(--app-nav-h, 0px\)\); min-height: 0; \}/,
    );
  });

  it('タイトルのトビラ君は足まで写る（着地・ポスターとも下端が534pxより下）', () => {
    const W = 420;
    const H = 736;
    if (spawnSync('ffmpeg', ['-version']).status !== 0) return; // ffmpeg が無い環境では確認しない（alphaCinematics と同じ扱い）
    for (const name of ['title_tobira-landed', 'title_tobira-poster']) {
      const run = spawnSync('ffmpeg', ['-v', 'error', '-i', `public/cinematics/${name}.webp`, '-pix_fmt', 'rgba', '-f', 'rawvideo', '-'], { maxBuffer: 64 * 1024 * 1024 });
      const data = run.stdout;
      expect(data.length, name).toBe(W * H * 4);
      let bottom = -1;
      for (let y = H - 1; y >= 0 && bottom < 0; y--) {
        for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 128) { bottom = y; break; }
      }
      expect(bottom, name).toBeGreaterThan(534);
      expect(bottom, name).toBeLessThan(H - 20);
    }
  });
});
