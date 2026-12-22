/**
 * TOEIC リスニング Part 1（写真描写）90問ぶんの「画像生成プロンプト」と「ElevenLabs v4 台本」を JSON に書き出す。
 * 出力: docs/toeic_listening_part1/manifest_part1.json
 * 続けて scripts/toeic-listening-audio/build_part1_pdfs.py を実行すると、2つの PDF ができる。
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { toeicListeningTrackId } from '../../src/data/toeic/toeicListeningKit';
import { buildP1ElevenLabsText, p1AnswerPositions, placeP1Choices } from '../../src/data/toeic/toeicPart1Kit';
import { TOEIC_P1_ROUNDS } from '../../src/data/toeic/toeicPart1Rounds';

const OUT_DIR = join(process.cwd(), 'docs/toeic_listening_part1');
mkdirSync(OUT_DIR, { recursive: true });

interface P1Entry {
  round: number;
  q: number;
  trackId: string;
  photoFile: string;
  audioFile: string;
  titleJa: string;
  altJa: string;
  imagePrompt: string;
  correctEn: string;
  correctLabel: string;
  speaker: '女1' | '男1' | '女2' | '男2';
  audioText: string;
  choices: { label: string; en: string; ja: string; correct: boolean }[];
}

/** 全90枚で共通の画風指定（写真のテイストを揃える）。各問の img の前後にそのままつなぐ */
export const IMAGE_STYLE_PREFIX = 'Realistic documentary-style color photograph, natural lighting, sharp focus, ordinary everyday scene, landscape 4:3 composition. ';
export const IMAGE_STYLE_SUFFIX = ' No text, no letters, no numbers, no logos, no signs with writing, no watermark. Generic anonymous people, no celebrities, no real landmarks.';

const entries: P1Entry[] = [];
TOEIC_P1_ROUNDS.forEach((items, rIdx) => {
  const round = rIdx + 1;
  items.forEach((item, qIdx) => {
    const trackId = toeicListeningTrackId(round, 'p1', qIdx);
    const pos = p1AnswerPositions(round)[qIdx] ?? 0;
    const placed = placeP1Choices(item, pos);
    entries.push({
      round, q: qIdx + 1, trackId,
      photoFile: `${trackId}.jpg`,
      audioFile: `${trackId}.mp3`,
      titleJa: `第${round}回 問${qIdx + 1}（${item.t}）`,
      altJa: item.alt,
      imagePrompt: `${IMAGE_STYLE_PREFIX}${item.img} Important: ${item.guard} The key action or object is large, in focus and unobstructed.${IMAGE_STYLE_SUFFIX}`,
      correctEn: item.c,
      correctLabel: 'ABCD'[pos],
      // 本番と同じ4か国の発音。回ごとに入れ替えて偏りを防ぐ（女1=米 女2=英 男1=加 男2=豪）
      speaker: `${item.sp === 'W' ? '女' : '男'}${((round + qIdx) % 4) < 2 ? 1 : 2}` as P1Entry['speaker'],
      audioText: buildP1ElevenLabsText(round, qIdx, item),
      choices: placed.texts.map((en, i) => ({ label: 'ABCD'[i], en, ja: placed.translations[i], correct: i === pos })),
    });
  });
});

writeFileSync(join(OUT_DIR, 'manifest_part1.json'), JSON.stringify({ totalTracks: entries.length, entries }, null, 2), 'utf8');
console.log(`[export-part1] ${entries.length}問 -> docs/toeic_listening_part1/manifest_part1.json`);
