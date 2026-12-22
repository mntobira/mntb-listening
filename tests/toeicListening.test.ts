import { describe, expect, it } from 'vitest';
import { TOEIC_LISTENING_ROUNDS } from '../src/data/toeic/toeicListeningRounds';
import {
  buildToeicP2Round,
  buildToeicP3Round,
  buildToeicP4Round,
  p2AnswerPositions,
  talkAnswerPositions,
  TOEIC_LISTENING_CHAPTER_IDS,
  TOEIC_P2_MARKS,
  validateToeicListeningRound,
} from '../src/data/toeic/toeicListeningKit';
import {
  buildToeicP1Round,
  p1AnswerPositions,
  toeicP1AudioUrl,
  toeicP1PhotoUrl,
  validateToeicP1Round,
} from '../src/data/toeic/toeicPart1Kit';
import { TOEIC_P1_ROUNDS } from '../src/data/toeic/toeicPart1Rounds';
import { toeicListeningData } from '../src/data/toeic/toeicListeningData';
import { TOEIC_MARKS } from '../src/data/toeic/toeicPart5Kit';
import {
  isToeicListeningChapter,
  locateToeicListening,
  toeicListeningChoiceTexts,
  toeicListeningPhotoOf,
  toeicListeningPageAudioOf,
  toeicListeningStem,
} from '../src/data/toeic/toeicListeningPage';
import {
  isToeicPageChapter,
  isToeicPhotoChapter,
  perPageOf,
  resolveCues,
  splitToeicPages,
  toeicExplanationFor,
} from '../src/components/toeic/toeicPageModel';
import { buildToeicListeningPageBudgets } from '../src/components/toeic/toeicTimeBudget';
import {
  __resetToeicListeningAudio,
  hasToeicListeningMp3,
  loadToeicListeningAudioIndex,
  toeicListeningAudioUrl,
} from '../src/utils/toeicListeningAudio';
import { BANNED, MAX_WIDTH, textWidth } from './toeicPart5Notes.test';

const SPACING = /,[A-Za-z]|[a-z]\.[A-Z]|\s{2,}/;
const UK_SPELLING =
  /\b(colour|favour|honour|labour|neighbour|centre|theatre|metre|litre|catalogue|dialogue|programme|travelling|travelled|cancelled|cancelling|organisation|organise|realise|recognise|apologise|analyse|defence|licence|practise|offence|cheque|grey|enquire|enquiry|fulfil|skilful|instalment)\b/i;

const p2Problems = TOEIC_LISTENING_ROUNDS.map((round, i) => buildToeicP2Round(i + 1, round));
const p3Problems = TOEIC_LISTENING_ROUNDS.map((round, i) => buildToeicP3Round(i + 1, round));
const p4Problems = TOEIC_LISTENING_ROUNDS.map((round, i) => buildToeicP4Round(i + 1, round));
const p1Problems = TOEIC_P1_ROUNDS.map((items, i) => buildToeicP1Round(i + 1, items));

describe('TOEIC リスニング（Part 1〜4・全15回）', () => {
  it('Part 1〜4 が別々の単元になり、各 15回：Part 1 は6問、Part 2 は6問、Part 3・4 は3問', () => {
    expect(TOEIC_LISTENING_ROUNDS).toHaveLength(15);
    expect(TOEIC_P1_ROUNDS).toHaveLength(15);
    expect(toeicListeningData.parts.map((p) => p.id)).toEqual(['tp1', 'tp2', 'tp3', 'tp4']);
    expect(toeicListeningData.parts.map((p) => p.chapters[0].id)).toEqual(['tp1_1', 'tp2_1', 'tp3_1', 'tp4_1']);
    expect(toeicListeningData.parts.map((p) => p.chapters[0].realTitle)).toEqual(['Part 1', 'Part 2', 'Part 3', 'Part 4']);
    toeicListeningData.parts.forEach((p) => expect(p.chapters[0].practiceProblems).toHaveLength(15));
    p1Problems.forEach((p, i) => {
      expect(p.id).toBe(`q_tp1_1_r${String(i + 1).padStart(2, '0')}`);
      expect(p.subQuestions, `P1 第${i + 1}回`).toHaveLength(6);
      expect(p.audioTracks, `P1 第${i + 1}回`).toHaveLength(6);
      expect(p.subQuestions.every((sq) => sq.options.length === 4)).toBe(true);
    });
    p2Problems.forEach((p, i) => {
      expect(p.subQuestions, `P2 第${i + 1}回`).toHaveLength(6);
      expect(p.audioTracks, `P2 第${i + 1}回`).toHaveLength(6);
      expect(p.subQuestions.every((sq) => sq.options.length === 3)).toBe(true);
    });
    [...p3Problems, ...p4Problems].forEach((p, i) => {
      expect(p.subQuestions, `P3/P4 ${i}`).toHaveLength(3);
      expect(p.audioTracks, `P3/P4 ${i}`).toHaveLength(1);
      expect(p.subQuestions.every((sq) => sq.options.length === 4)).toBe(true);
    });
  });

  it('音声トラックは全部で210本（Part 1 が90・Part 2 が90・Part 3 が15・Part 4 が15）で重複なし', () => {
    const ids = [...p1Problems, ...p2Problems, ...p3Problems, ...p4Problems].flatMap((p) => p.audioTracks.map((t) => t.trackId));
    expect(ids).toHaveLength(210);
    expect(new Set(ids).size).toBe(210);
    expect(ids.filter((id) => /_p1_q[1-6]$/.test(id))).toHaveLength(90);
  });

  it('validateToeicListeningRound の整合チェック（重複なし・根拠文がスクリプト内に一致・和訳数一致）に全回通る', () => {
    const issues = TOEIC_LISTENING_ROUNDS.flatMap((round, r) =>
      validateToeicListeningRound(round).map((m) => `第${r + 1}回: ${m}`),
    );
    expect(issues).toEqual([]);
  });

  it('全90問（Part 2〜4）に 着眼点 h・ポイント r・TOEICでのコツ tip・和訳・理由 があり、Part 5〜7 と同じ全角62幅以内・禁止表現ゼロ', () => {
    const missing: string[] = [];
    const tooLong: string[] = [];
    const bannedHits: string[] = [];
    TOEIC_LISTENING_ROUNDS.forEach((round, r) => {
      round.p2.forEach((it, i) => {
        const id = `第${r + 1}回 Part2 問${i + 1}`;
        if (!it.h || !it.r || !it.tip || !it.why || !it.qtr || !it.ctr) missing.push(id);
        (['h', 'r', 'tip'] as const).forEach((k) => {
          if (textWidth(it[k]) > MAX_WIDTH) tooLong.push(`${id} ${k}: ${textWidth(it[k])}`);
        });
        [it.qtr, it.ctr, it.h, it.r, it.tip, it.why, it.w[0][2], it.w[1][2]].forEach((txt, ti) => {
          const m = txt.match(BANNED);
          if (m) bannedHits.push(`${id} [${ti}] (${m[0]}): ${txt}`);
        });
      });
      round.p3.turns.forEach((t, ti) => {
        const m = t.ja.match(BANNED);
        if (m) bannedHits.push(`第${r + 1}回 Part3 和訳${ti + 1} (${m[0]}): ${t.ja}`);
      });
      round.p4.tr.forEach((tr, ti) => {
        const m = tr.match(BANNED);
        if (m) bannedHits.push(`第${r + 1}回 Part4 和訳${ti + 1} (${m[0]}): ${tr}`);
      });
      [...round.p3.q, ...round.p4.q].forEach((q, qi) => {
        const id = `第${r + 1}回 問${7 + qi}`;
        if (!q.h || !q.r || !q.tip || !q.why || !q.qtr || !q.etr) missing.push(id);
        (['h', 'r', 'tip'] as const).forEach((k) => {
          if (textWidth(q[k]) > MAX_WIDTH) tooLong.push(`${id} ${k}: ${textWidth(q[k])}`);
        });
        [q.qtr, q.etr, q.h, q.r, q.tip, q.why, q.w[0][1], q.w[1][1], q.w[2][1]].forEach((txt, ti) => {
          const m = txt.match(BANNED);
          if (m) bannedHits.push(`${id} [${ti}] (${m[0]}): ${txt}`);
        });
      });
    });
    expect(missing).toEqual([]);
    expect(tooLong).toEqual([]);
    expect(bannedHits).toEqual([]);
  });

  it('全90問（Part 2〜4）の手がかり（cues）が1件以上あり、英文と正解の理由（why）の双方に完全対応する', () => {
    const bad: string[] = [];
    TOEIC_LISTENING_ROUNDS.forEach((round, r) => {
      round.p2.forEach((it, i) => {
        const cues = it.cues || [];
        const resolved = resolveCues(it.q, it.why, cues);
        if (!cues.length || resolved.length !== cues.length) {
          bad.push(`第${r + 1}回 Part2 問${i + 1}: ${resolved.length}/${cues.length}`);
        }
      });
      [...round.p3.q, ...round.p4.q].forEach((q, qi) => {
        const cues = q.cues || [];
        const resolved = resolveCues(q.e, q.why, cues);
        if (!cues.length || resolved.length !== cues.length) {
          bad.push(`第${r + 1}回 問${7 + qi}: ${resolved.length}/${cues.length}`);
        }
      });
    });
    expect(bad).toEqual([]);
  });

  it('全15回で設問文・解説ノート（h/r/tip）の使い回しゼロ・米国式綴り・句読点スペース不備ゼロ', () => {
    const seenP2Q = new Set<string>();
    const seenH = new Set<string>();
    const seenR = new Set<string>();
    const seenTip = new Set<string>();
    const dups: string[] = [];
    const formatIssues: string[] = [];

    TOEIC_LISTENING_ROUNDS.forEach((round, r) => {
      const rn = r + 1;
      round.p2.forEach((it, i) => {
        const id = `R${rn}-P2-${i + 1}`;
        if (seenP2Q.has(it.q)) dups.push(`${id} q`);
        seenP2Q.add(it.q);
        if (seenH.has(it.h)) dups.push(`${id} h`);
        seenH.add(it.h);
        if (seenR.has(it.r)) dups.push(`${id} r`);
        seenR.add(it.r);
        if (seenTip.has(it.tip)) dups.push(`${id} tip`);
        seenTip.add(it.tip);
        [it.q, it.c, it.w[0][0], it.w[1][0]].forEach((en) => {
          if (SPACING.test(en)) formatIssues.push(`${id} spacing: ${en}`);
          if (UK_SPELLING.test(en)) formatIssues.push(`${id} UK: ${en}`);
        });
      });
      round.p3.turns.forEach((t, ti) => {
        if (SPACING.test(t.en)) formatIssues.push(`R${rn}-P3-T${ti + 1} spacing: ${t.en}`);
        if (UK_SPELLING.test(t.en)) formatIssues.push(`R${rn}-P3-T${ti + 1} UK: ${t.en}`);
      });
      round.p4.p.forEach((p, pi) => {
        if (SPACING.test(p)) formatIssues.push(`R${rn}-P4-P${pi + 1} spacing: ${p}`);
        if (UK_SPELLING.test(p)) formatIssues.push(`R${rn}-P4-P${pi + 1} UK: ${p}`);
      });
      [...round.p3.q, ...round.p4.q].forEach((q, qi) => {
        const id = `R${rn}-Q${7 + qi}`;
        if (seenH.has(q.h)) dups.push(`${id} h`);
        seenH.add(q.h);
        if (seenR.has(q.r)) dups.push(`${id} r`);
        seenR.add(q.r);
        if (seenTip.has(q.tip)) dups.push(`${id} tip`);
        seenTip.add(q.tip);
        [q.q, q.c, q.w[0][0], q.w[1][0], q.w[2][0], q.e].forEach((en) => {
          if (SPACING.test(en)) formatIssues.push(`${id} spacing: ${en}`);
          if (UK_SPELLING.test(en)) formatIssues.push(`${id} UK: ${en}`);
        });
      });
    });
    expect(dups).toEqual([]);
    expect(formatIssues).toEqual([]);
  });

  it('正解位置：Part 1 は4択で偏りなし、Part 2 は (A)(B)(C) が各2回ずつで3連続なし、Part 3・4 は分割前と同じ並び', () => {
    p1Problems.forEach((p, r) => {
      const pos = p1AnswerPositions(r + 1);
      expect(p.subQuestions.map((q) => q.correctAnswer)).toEqual(pos.map((k) => TOEIC_MARKS[k]));
      for (let i = 2; i < pos.length; i += 1) expect(pos[i] === pos[i - 1] && pos[i] === pos[i - 2]).toBe(false);
    });
    const p1All = p1Problems.flatMap((p) => p.subQuestions.map((q) => q.correctAnswer));
    [0, 1, 2, 3].forEach((m) => {
      const n = p1All.filter((a) => a === TOEIC_MARKS[m]).length;
      expect(n).toBeGreaterThanOrEqual(15);
      expect(n).toBeLessThanOrEqual(30);
    });
    p2Problems.forEach((p, r) => {
      const p2Pos = p2AnswerPositions(r + 1);
      expect(p.subQuestions.map((q) => q.correctAnswer)).toEqual(p2Pos.map((k) => TOEIC_P2_MARKS[k]));
      [0, 1, 2].forEach((m) => expect(p2Pos.filter((v) => v === m)).toHaveLength(2));
    });
    p3Problems.forEach((p, r) => {
      const talkPos = talkAnswerPositions(r + 1);
      expect(p.subQuestions.map((q) => q.correctAnswer)).toEqual(talkPos.slice(0, 3).map((k) => TOEIC_MARKS[k]));
      expect(p4Problems[r].subQuestions.map((q) => q.correctAnswer)).toEqual(talkPos.slice(3, 6).map((k) => TOEIC_MARKS[k]));
    });
  });

  it('Part ごとにページ分割・解説引き当て・採点前マスクが正しく動く', () => {
    Object.values(TOEIC_LISTENING_CHAPTER_IDS).forEach((id) => {
      expect(isToeicListeningChapter(id)).toBe(true);
      // Part 1（写真描写）は第2問と同じ共通画面（1問ずつ）で解くので、ページ式ではない。Part 2〜4 はページ式
      const isP1 = id === TOEIC_LISTENING_CHAPTER_IDS[1];
      expect(isToeicPageChapter(id)).toBe(!isP1);
      expect(isToeicPhotoChapter(id)).toBe(isP1);
      if (!isP1) expect(perPageOf(id)).toBe(3);
    });
    // 旧単元 tpl_1 はもう単元ではない（保存済みの記録は新単元に引き継がれない）
    expect(isToeicListeningChapter('tpl_1')).toBe(false);
    expect(locateToeicListening('q_tp1_1_r01_1')).toEqual({ part: 1, round: 1, index: 0, pageGroup: 0, kind: 'p1' });
    expect(locateToeicListening('q_tp2_1_r03_6')).toEqual({ part: 2, round: 3, index: 5, pageGroup: 1, kind: 'p2' });
    expect(locateToeicListening('q_tp3_1_r15_3')).toEqual({ part: 3, round: 15, index: 2, pageGroup: 0, kind: 'p3' });
    expect(locateToeicListening('q_tp4_1_r15_3')).toEqual({ part: 4, round: 15, index: 2, pageGroup: 0, kind: 'p4' });
    expect(locateToeicListening('q_tp3_1_r01_4')).toBeNull();
    expect(locateToeicListening('q_tp1_1_r01_7')).toBeNull();

    const pages1 = splitToeicPages('tp1_1', p1Problems[0].subQuestions);
    const pages2 = splitToeicPages('tp2_1', p2Problems[0].subQuestions);
    const pages3 = splitToeicPages('tp3_1', p3Problems[0].subQuestions);
    const pages4 = splitToeicPages('tp4_1', p4Problems[0].subQuestions);
    expect(pages1.map((pg) => pg.length)).toEqual([3, 3]);
    expect(pages2.map((pg) => pg.length)).toEqual([3, 3]);
    expect(pages3.map((pg) => pg.length)).toEqual([3]);
    expect(pages4.map((pg) => pg.length)).toEqual([3]);

    // Part 2 は採点前は質問英文・選択肢英文を伏せ、採点後は出す
    const subs2 = p2Problems[0].subQuestions;
    expect(toeicListeningStem(subs2[0], false)).toContain('音声を聞いて');
    expect(toeicListeningStem(subs2[0], true)).toBe(TOEIC_LISTENING_ROUNDS[0].p2[0].q);
    expect(toeicListeningChoiceTexts(subs2[0], false)).toEqual(['音声を聞いて選ぶ', '音声を聞いて選ぶ', '音声を聞いて選ぶ']);
    expect(toeicListeningChoiceTexts(subs2[0], true)).toContain(TOEIC_LISTENING_ROUNDS[0].p2[0].c);

    // Part 1 は採点前は英文を伏せ、採点後は4つの描写を出す
    const subs1 = p1Problems[0].subQuestions;
    expect(toeicListeningStem(subs1[0], false)).toContain('写真を見て');
    expect(toeicListeningStem(subs1[0], true)).toContain(TOEIC_P1_ROUNDS[0][0].alt);
    // 画面には (A)〜(D) の記号だけ（本文は持たない）。第2問と同じ
    expect(subs1[0].optionTexts).toBeUndefined();
    expect(toeicListeningChoiceTexts(subs1[0], false)).toEqual([]);
    expect(toeicListeningChoiceTexts(subs1[0], true)).toHaveLength(4);
    expect(toeicListeningChoiceTexts(subs1[0], true)).toContain(TOEIC_P1_ROUNDS[0][0].c);
    expect(toeicListeningPhotoOf(subs1[0])).toEqual({
      url: '/toeic_listening_p1/tpl_r01_p1_q1.jpg',
      alt: TOEIC_P1_ROUNDS[0][0].alt,
      trackId: 'tpl_r01_p1_q1',
    });
    expect(toeicListeningPhotoOf(subs2[0])).toBeNull();
    expect(toeicP1PhotoUrl(15, 5)).toBe('/toeic_listening_p1/tpl_r15_p1_q6.jpg');

    // 音声バー情報
    expect(toeicListeningPageAudioOf(pages1[0])?.partBadge).toBe('Part 1');
    expect(toeicListeningPageAudioOf(pages1[0])?.tracks).toHaveLength(3);
    expect(toeicListeningPageAudioOf(pages1[1])?.title).toContain('4〜6');
    expect(toeicListeningPageAudioOf(pages2[0])?.tracks).toHaveLength(3);
    expect(toeicListeningPageAudioOf(pages3[0])?.tracks).toHaveLength(1);
    expect(toeicListeningPageAudioOf(pages4[0])?.tracks).toHaveLength(1);
    expect(toeicListeningPageAudioOf(pages3[0])?.partBadge).toBe('Part 3');
    expect(toeicListeningPageAudioOf(pages4[0])?.partBadge).toBe('Part 4');

    [...p1Problems, ...p2Problems, ...p3Problems, ...p4Problems].forEach((p) => {
      p.subQuestions.forEach((sq) => {
        const ex = toeicExplanationFor(sq);
        expect(ex, sq.id).not.toBeNull();
        expect(ex?.choices.find((c) => c.correct)?.mark).toBe(sq.correctAnswer);
      });
    });

    // 時間ガイド予算（Part 2：6問＝2ページ、1回の制限は 6問×45秒＝270秒）
    expect(p2Problems[0].timeLimitSec).toBe(270);
    expect(p1Problems[0].timeLimitSec).toBe(270);
    expect(p3Problems[0].timeLimitSec).toBe(135);
    const budgets = buildToeicListeningPageBudgets(pages2, 'standard', 270);
    expect(budgets).toHaveLength(2);
    expect(budgets[0].targetSec).toBe(105);
    expect(budgets[1].limitElapsedSec).toBe(270);

    // cues の検証用（resolveCues が例外を投げない）
    expect(Array.isArray(resolveCues('When does it start?', 'When ...', [{ p: 'When' }]))).toBe(true);
  });

  it('MP3 インデックス読み込みと URL 生成が正しく動く', async () => {
    __resetToeicListeningAudio();
    expect(toeicListeningAudioUrl('tpl_r01_p2_q1', 'v1')).toBe('/audio/toeic_listening/tpl_r01_p2_q1.mp3?v=v1');
    expect(toeicListeningAudioUrl('tpl_r15_p3')).toBe('/audio/toeic_listening/tpl_r15_p3.mp3');
    expect(toeicListeningAudioUrl('tpl_r07_p1_q6')).toBe('/audio/toeic_listening/tpl_r07_p1_q6.mp3');
    expect(toeicListeningAudioUrl('tpl_r07_p1_q7')).toBeNull();
    expect(toeicListeningAudioUrl('invalid_id')).toBeNull();

    await loadToeicListeningAudioIndex(async () => ({
      ok: true,
      json: async () => ({ rev: '20261112', ids: ['tpl_r01_p3'] }),
    }) as Response);
    expect(hasToeicListeningMp3('tpl_r01_p3')).toBe(true);
    expect(hasToeicListeningMp3('tpl_r01_p4')).toBe(false);
    __resetToeicListeningAudio();
  });
});

describe('TOEIC Part 1（写真描写・全15回・90問）の文章品質', () => {
  const all = TOEIC_P1_ROUNDS.flatMap((round, r) => round.map((it, i) => ({ it, id: `第${r + 1}回 P1 問${i + 1}` })));

  it('各回の整合チェック（4択が重複しない・空欄なし）に全回通る', () => {
    const issues = TOEIC_P1_ROUNDS.flatMap((round, r) => validateToeicP1Round(round).map((m) => `第${r + 1}回: ${m}`));
    expect(issues).toEqual([]);
    expect(all).toHaveLength(90);
  });

  it('全90問に h・r・tip・和訳・理由・画像生成用の説明があり、全角62幅以内・禁止表現ゼロ', () => {
    const missing: string[] = [];
    const tooLong: string[] = [];
    const bannedHits: string[] = [];
    all.forEach(({ it, id }) => {
      if (!it.h || !it.r || !it.tip || !it.why || !it.ctr || !it.alt || it.img.length < 60) missing.push(id);
      if (it.w.length !== 3 || it.kw.length < 2) missing.push(`${id} w/kw`);
      (['h', 'r', 'tip'] as const).forEach((k) => {
        if (textWidth(it[k]) > MAX_WIDTH) tooLong.push(`${id} ${k}: ${textWidth(it[k])}`);
      });
      [it.alt, it.ctr, it.h, it.r, it.tip, it.why, ...it.w.map((x) => x[1]), ...it.w.map((x) => x[2])].forEach((txt, ti) => {
        const m = txt.match(BANNED);
        if (m) bannedHits.push(`${id} [${ti}] (${m[0]}): ${txt}`);
      });
    });
    expect(missing).toEqual([]);
    expect(tooLong).toEqual([]);
    expect(bannedHits).toEqual([]);
  });

  it('全90問の手がかり（cues）が1件以上あり、正解の描写と理由（why）の双方に完全対応する', () => {
    const bad: string[] = [];
    all.forEach(({ it, id }) => {
      const cues = it.cues || [];
      const resolved = resolveCues(it.c, it.why, cues);
      if (!cues.length || resolved.length !== cues.length) bad.push(`${id}: ${resolved.length}/${cues.length}`);
    });
    expect(bad).toEqual([]);
  });

  it('h・r・tip・正解の描写・写真の説明の使い回しゼロ、米国式綴り・句読点スペース不備ゼロ、ナレーターは男女がほぼ半々', () => {
    const seen = { h: new Set<string>(), r: new Set<string>(), tip: new Set<string>(), c: new Set<string>(), img: new Set<string>(), alt: new Set<string>() };
    const dups: string[] = [];
    const formatIssues: string[] = [];
    all.forEach(({ it, id }) => {
      (['h', 'r', 'tip', 'c', 'img', 'alt'] as const).forEach((k) => {
        if (seen[k].has(it[k])) dups.push(`${id} ${k}`);
        seen[k].add(it[k]);
      });
      [it.c, ...it.w.map((x) => x[0])].forEach((en) => {
        if (SPACING.test(en)) formatIssues.push(`${id} spacing: ${en}`);
        if (UK_SPELLING.test(en)) formatIssues.push(`${id} UK: ${en}`);
      });
    });
    expect(dups).toEqual([]);
    expect(formatIssues).toEqual([]);
    const women = all.filter(({ it }) => it.sp === 'W').length;
    expect(women).toBeGreaterThanOrEqual(35);
    expect(women).toBeLessThanOrEqual(55);
  });

  it('人物・物と風景の両方が、各回に含まれる', () => {
    TOEIC_P1_ROUNDS.forEach((round, r) => {
      expect(round.filter((it) => it.k === '写真描写（人物）').length, `第${r + 1}回 人物`).toBeGreaterThanOrEqual(2);
      expect(round.filter((it) => it.k === '写真描写（物・風景）').length, `第${r + 1}回 物・風景`).toBeGreaterThanOrEqual(2);
    });
  });
});


describe('TOEIC Part 1：マナトビリスニング第2問と同じ画面で解く', () => {
  const p1 = toeicListeningData.parts.flatMap((pt) => pt.chapters).find((c) => c.id === TOEIC_LISTENING_CHAPTER_IDS[1])!.practiceProblems;
  const p2 = toeicListeningData.parts.flatMap((pt) => pt.chapters).find((c) => c.id === TOEIC_LISTENING_CHAPTER_IDS[2])!.practiceProblems;

  it('全90問が「1問ずつ・写真つき・音源は演習画面に残す」形になっている', () => {
    expect(p1).toHaveLength(15);
    p1.forEach((p, r) => {
      expect(p.stepwise).toBe(true);
      expect(p.readCount).toBe(1);
      expect(p.audioTracks).toHaveLength(6);
      p.subQuestions.forEach((sq, i) => {
        expect(sq.options).toEqual([...TOEIC_MARKS]);
        expect(sq.imageUrl).toBe(toeicP1PhotoUrl(r + 1, i));
        expect(sq.imageCaption).toBeTruthy();
        expect(sq.imageMissingLabel).toBe('写真は準備中です');
        // 小問と音源が1対1で結びつく（再生ボタンが問ごとに出る）
        expect(p.audioTracks?.find((t) => t.subId === sq.id)).toBeTruthy();
        // 設問文は短い一言（見出しの右に載る＝写真の高さを削らない）
        expect(sq.label).toMatch(/^問\d　写真に合う描写$/);
      });
    });
  });

  it('Part 2〜4 は従来どおり（演習画面には音源を持たず、解説用に explanationTracks へ移す）', () => {
    p2.forEach((p) => {
      expect(p.audioTracks).toBeUndefined();
      expect(p.explanationTracks?.length).toBe(6);
    });
  });

  it('収録済みMP3があるトラックだけ audioUrl が付く（無ければ読み上げで代用）', () => {
    expect(toeicP1AudioUrl('tpl_r01_p1_q1')).toMatch(/^\/audio\/toeic_listening\/tpl_r01_p1_q1\.mp3/);
    expect(toeicP1AudioUrl('tpl_r99_p1_q1')).toBeUndefined();
    expect(toeicP1AudioUrl('tpl_r01_p2_q1')).toMatch(/^\/audio\/toeic_listening\/tpl_r01_p2_q1\.mp3/);
    p1.flatMap((p) => p.audioTracks ?? []).forEach((t) => {
      expect(t.turns?.length).toBe(4);
    });
  });
});
