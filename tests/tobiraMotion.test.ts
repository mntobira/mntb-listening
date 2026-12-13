import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { TOBIRA_MOTIONS, motionSrc, videoPhase, type TobiraMotionName } from '../src/components/TobiraMotion';

describe('とびら君の背景なしモーション', () => {
  it('ready のものは webm / webp / png がそろい、動画は 1MB 未満', () => {
    for (const [name, def] of Object.entries(TOBIRA_MOTIONS)) {
      if (!def.ready) continue;
      for (const ext of ['webm', 'webp', 'png'] as const) {
        const f = resolve('public', '.' + motionSrc(name as TobiraMotionName, ext));
        expect(existsSync(f), `${name}.${ext}`).toBe(true);
        if (ext !== 'png') expect(statSync(f).size, `${name}.${ext}`).toBeLessThan(1_000_000);
      }
    }
  });
  it('長さは 1〜4 秒（静止画の位置で短く動くだけ）', () => {
    for (const [name, def] of Object.entries(TOBIRA_MOTIONS)) {
      expect(def.ms, name).toBeGreaterThanOrEqual(1000);
      expect(def.ms, name).toBeLessThanOrEqual(4000);
    }
  });
  it('台帳とプロンプト集に全部載っている', () => {
    const ledger = readFileSync('docs/TOBIRA_MOTION.md', 'utf8');
    const prompts = readFileSync('docs/TOBIRA_MOTION_PROMPTS.md', 'utf8');
    for (const name of Object.keys(TOBIRA_MOTIONS)) {
      expect(ledger, name).toContain(`| ${name} |`);
      expect(prompts, name).toContain(`import.sh ${name}.mp4 ${name}`);
    }
  });

  it('WebP の1周の長さ（webpMs）は、ファイルのコマの長さの合計と一致する（飾りが1周ごとにずれない）', () => {
    for (const [name, def] of Object.entries(TOBIRA_MOTIONS)) {
      if (!def.ready) continue;
      const d = readFileSync(resolve('public', '.' + motionSrc(name as TobiraMotionName, 'webp')));
      let i = 12, sum = 0;
      while (i + 8 <= d.length) {
        const tag = d.toString('ascii', i, i + 4); const n = d.readUInt32LE(i + 4);
        if (tag === 'ANMF') sum += d.readUIntLE(i + 8 + 12, 3);
        i += 8 + n + (n & 1);
      }
      expect(sum, name).toBeGreaterThan(0);
      expect(Math.abs((def.webpMs ?? def.ms) - sum), `${name}: webpMs=${def.webpMs ?? def.ms} / file=${sum}`).toBeLessThanOrEqual(2);
    }
  });
  it('飾りの時計：画面に出したコマの時刻を使い、知らせが止まったら currentTime に戻る', () => {
    const base = { sampledAt: 1000, duration: 2, paused: false };
    // 画面に出したコマ 0.5s／currentTime は先走って 0.56s → 0.25 を返す
    expect(videoPhase({ ...base, mediaTime: 0.5, now: 1016, currentTime: 0.56 })).toBeCloseTo(0.25, 5);
    // 150ms 以上知らせが無い → currentTime
    expect(videoPhase({ ...base, mediaTime: 0.5, now: 1400, currentTime: 0.9 })).toBeCloseTo(0.45, 5);
    // 非対応（null）・一時停止中 → currentTime
    expect(videoPhase({ ...base, mediaTime: null, now: 1010, currentTime: 1 })).toBeCloseTo(0.5, 5);
    expect(videoPhase({ ...base, paused: true, mediaTime: 0.1, now: 1010, currentTime: 1 })).toBeCloseTo(0.5, 5);
    // 長さ不明・端の値
    expect(videoPhase({ ...base, duration: 0, mediaTime: 0, now: 1, currentTime: 0 })).toBe(0);
    expect(videoPhase({ ...base, mediaTime: 2, now: 1010, currentTime: 2 })).toBe(0);
  });
});
