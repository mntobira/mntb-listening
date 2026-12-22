import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(__dirname, '..');
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('利用者お問い合わせ・フィードバックの回帰テスト（2026-12-21）', () => {
  it('再生速度に 0.75 / 標準 / 1.25 / 1.5 倍がある（もっと速く聞きたい要望）', () => {
    const src = read('src/components/ListeningAudioPlayer.tsx');
    expect(src).toContain('[0.75, 1, 1.25, 1.5]');
  });

  it('色を問う第1問B 第11回 問1・問2の図が彩色済みで、EXPORT_MANIFEST のハッシュと一致する', () => {
    const manifest = JSON.stringify(JSON.parse(read('EXPORT_MANIFEST.json')));
    for (const f of ['el1B_set11_q1.jpg', 'el1B_set11_q2.jpg']) {
      const rel = `public/listening_q1b/${f}`;
      const buf = fs.readFileSync(path.join(ROOT, rel));
      const sha = crypto.createHash('sha256').update(buf).digest('hex');
      expect(manifest.includes(`"${rel}":"${sha}"`)).toBe(true);
    }
  });

  it('共通テスト2027 Reading予想：絵の選択肢は線画（drawn）で、表紙は簡素版である', () => {
    expect(read('scripts/gacha-prints/kyotsu_mock/set6_r1.py')).toContain("('drawn', 'owl'");
    expect(read('scripts/gacha-prints/kyotsu_mock/build_2027.py')).toContain('simple=True');
  });

  it('共通テスト2027 PDF が存在し、一覧データのページ数と同期している', () => {
    const r = path.join(ROOT, 'public/prints/print_kyotsu2027_r.pdf');
    const l = path.join(ROOT, 'public/prints/print_kyotsu2027_l.pdf');
    expect(fs.statSync(r).size).toBeGreaterThan(100_000);
    expect(fs.statSync(l).size).toBeGreaterThan(100_000);
    // ページ数の固定値ではなく、一覧データの値が .tmpwork の最新ビルド結果と同じ形（数値）で入っていることだけを見る。
    // 実物のページ数との照合は tests/kyotsu2027Prints.test.ts が行う。
    expect(read('src/data/kyotsu2027Prints.ts')).toMatch(/pages: \d+,/);
  });
});

describe('選択肢の和訳（2026-12-21 ご要望「解説に選択肢の日本語訳も書いて欲しい」）', async () => {
  const dict = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/listeningChoiceTranslations.json'), 'utf8')) as Record<string, string>;
  const { buildListeningOptionTexts } = await import('../src/utils/listeningOptions');
  const { lookupChoiceJa } = await import('../src/features/listeningTranslation/choiceJa');
  const sets = await Promise.all([
    import('../src/data/englishListeningQ1AProblems').then((m) => m.EL1_A_PROBLEMS),
    import('../src/data/englishListeningQ1BProblems').then((m) => m.EL1_B_PROBLEMS),
    import('../src/data/englishListeningQ2Problems').then((m) => m.EL2_PROBLEMS),
    import('../src/data/englishListeningQ3Problems').then((m) => m.EL3_PROBLEMS),
    import('../src/data/englishListeningQ4to6Problems').then((m) => [...m.EL4_A_PROBLEMS, ...m.EL4_B_PROBLEMS, ...m.EL5_PROBLEMS, ...m.EL6_A_PROBLEMS, ...m.EL6_B_PROBLEMS]),
  ]);
  const problems = sets.flat();

  it('英語の選択肢はすべて和訳辞書にあり、空の訳がない', () => {
    const missing = new Set<string>();
    let total = 0;
    for (const p of problems) {
      for (const texts of buildListeningOptionTexts(p as never).values()) {
        for (const t of texts) {
          const s = String(t).replace(/\s+/g, ' ').trim();
          if (!s || /[\u3040-\u30ff\u4e00-\u9fff]/.test(s) || s === '音声を聞いて選ぶ') continue;
          if (!/[A-Za-z]{2,}/.test(s)) continue; // 数字・時刻だけの選択肢は訳さない
          total++;
          if (!lookupChoiceJa(dict, s)) missing.add(s);
        }
      }
    }
    expect(total).toBeGreaterThan(1000);
    expect([...missing].slice(0, 10)).toEqual([]);
    expect(Object.values(dict).every((v) => v.trim().length > 0)).toBe(true);
  });

  it('解説画面（答え合わせ・解答カード）が ChoiceJa を使っている', () => {
    expect(read('src/components/explanation/SubQuestionCard.tsx')).toContain('<ChoiceJa text={userOptionText}');
    expect(read('src/components/explanation/SubQuestionCard.tsx')).toContain('<ChoiceJa text={correctOptionText}');
    expect(read('src/components/explanation/ListeningCompactAnswers.tsx')).toContain('<ChoiceJa text={body}');
  });
});
