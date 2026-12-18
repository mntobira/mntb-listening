/**
 * TOEIC リスニング 全15回（120トラック）の「ElevenLabs Eleven v4 用」台本データを JSON に書き出す。
 * 出力: docs/elevenlabs_toeic_listening/manifest_v4.json
 *
 * v4 は SSML の <break> を読まないので、間は [pause] / [long pause] のオーディオタグで入れる。
 * 話者は男女＋番号（男1・女1・男2・女2）で指定する：
 *   Part 2：質問者 = 問題データの sp（W→女1 / M→男1）、応答者(A〜C) = その反対の性別
 *   Part 3：2人の会話。W→女1 / M→男1（データ上、話者は常に女性1人・男性1人）
 *   Part 4：ひとりの説明文。ナレーターは Part 3 と別の声にするため W→女2 / M→男2
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { p2AnswerPositions, placeP2Choices, TOEIC_P2_MARKS, toeicListeningTrackId } from '../../src/data/toeic/toeicListeningKit';
import { TOEIC_LISTENING_ROUNDS } from '../../src/data/toeic/toeicListeningRounds';

const OUT_DIR = join(process.cwd(), 'docs/elevenlabs_toeic_listening');
mkdirSync(OUT_DIR, { recursive: true });

type Spk = '男1' | '女1' | '男2' | '女2';
interface Turn { speaker: Spk; text: string }
interface TrackV4 {
  round: number;
  part: 'Part 2' | 'Part 3' | 'Part 4';
  trackId: string;
  fileName: string;
  titleJa: string;
  mode: 'dialogue' | 'speech';
  turns: Turn[];
  referenceJa: string[];
}

const p3Spk = (sp: 'W' | 'M'): Spk => (sp === 'W' ? '女1' : '男1');
const p4Spk = (sp: 'W' | 'M'): Spk => (sp === 'W' ? '女2' : '男2');
const tracks: TrackV4[] = [];

TOEIC_LISTENING_ROUNDS.forEach((rd, rIdx) => {
  const round = rIdx + 1;
  rd.p2.forEach((item, qIdx) => {
    const pos = p2AnswerPositions(round)[qIdx] ?? 0;
    const placed = placeP2Choices(item, pos);
    const asker = p3Spk(item.sp);
    const answerer = p3Spk(item.sp === 'W' ? 'M' : 'W');
    tracks.push({
      round, part: 'Part 2', trackId: toeicListeningTrackId(round, 'p2', qIdx),
      fileName: `${toeicListeningTrackId(round, 'p2', qIdx)}.mp3`,
      titleJa: `第${round}回 問${qIdx + 1}（${item.t}）`,
      mode: 'dialogue',
      turns: [
        { speaker: asker, text: `Number ${qIdx + 1}. ${item.q} [long pause]` },
        { speaker: answerer, text: `A. ${placed.texts[0]} [pause] B. ${placed.texts[1]} [pause] C. ${placed.texts[2]}` },
      ],
      referenceJa: [`質問：${item.qtr}`, ...placed.translations.map((tr, i) => `${TOEIC_P2_MARKS[i]} ${tr}${i === pos ? ' ★正解' : ''}`)],
    });
  });
  const id3 = toeicListeningTrackId(round, 'p3');
  tracks.push({
    round, part: 'Part 3', trackId: id3, fileName: `${id3}.mp3`,
    titleJa: `第${round}回 問7〜9（${rd.p3.situation}）`,
    mode: 'dialogue',
    turns: rd.p3.turns.map((t) => ({ speaker: p3Spk(t.sp), text: t.en })),
    referenceJa: rd.p3.turns.map((t) => `${p3Spk(t.sp)}：${t.ja}`),
  });
  const id4 = toeicListeningTrackId(round, 'p4');
  tracks.push({
    round, part: 'Part 4', trackId: id4, fileName: `${id4}.mp3`,
    titleJa: `第${round}回 問10〜12（${rd.p4.genre}）`,
    mode: 'speech',
    turns: [{ speaker: p4Spk(rd.p4.sp), text: rd.p4.p.join('\n[pause]\n') }],
    referenceJa: [...rd.p4.tr],
  });
});

writeFileSync(join(OUT_DIR, 'manifest_v4.json'), JSON.stringify({ model: 'eleven_v4', totalTracks: tracks.length, tracks }, null, 2), 'utf8');
const maxLen = (m: TrackV4['mode']) => Math.max(...tracks.filter((t) => t.mode === m).map((t) => t.turns.reduce((s, x) => s + x.text.length, 0)));
console.log(`[export-manifest-v4] ${tracks.length}トラック / dialogue最長=${maxLen('dialogue')}字 / speech最長=${maxLen('speech')}字`);
