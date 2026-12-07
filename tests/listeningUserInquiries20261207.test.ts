import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { EL1_B_PROBLEMS } from '../src/data/englishListeningQ1BProblems';

const ROOT = path.resolve(__dirname, '..');

describe('利用者お問い合わせの回帰テスト（2026-12-07）', () => {
  const set8 = EL1_B_PROBLEMS.find((p) => p.id === 'q_el1_B_set8')!;

  it('第1問B 第8回 問1：正解は④のまま、音声は変更されていない', () => {
    const q1 = set8.subQuestions.find((sq) => sq.id === 'q_el1_B_set8_1')!;
    const track = set8.audioTracks.find((t) => t.subId === 'q_el1_B_set8_1')!;
    expect(q1.correctAnswer).toBe('④');
    expect(track.script).toContain('The girl playing the guitar is my sister. The one at the piano is her friend.');
  });

  it('第1問B 第8回 問1：解説の①は「ピアノなし」で④と同じ内容になっておらず、旧記述（①に妹がピアノ）が残っていない', () => {
    expect(set8.explanation).not.toContain('① ピアノを弾く女の子（話者の妹）');
    expect(set8.explanation).toContain('① ギターの女の子とフルートの女の子（ピアノなし）');
    expect(set8.explanation).toContain('④ ギターの女の子とピアノの女の子');
    expect(set8.explanation).toContain('絵からは見分けられない');
  });

  it('第1問B 第8回 問1：差し替えた画像のハッシュが EXPORT_MANIFEST と一致する', () => {
    const rel = 'public/listening_q1b/el1B_set8_q1.jpg';
    const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'EXPORT_MANIFEST.json'), 'utf8'));
    const files = manifest.files ?? manifest;
    const hit = JSON.stringify(files).includes(`"${rel}":"${sha}"`);
    expect(hit).toBe(true);
  });
});
