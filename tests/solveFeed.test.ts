import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  FEED_LIMIT, IN_CHUNK, MAX_GROUPS, buildPerfectEvent, chunkUids, mergeEvents, parseSolveEvent, roundLabelOf, solveEventId, timeAgoJa, type SolveEvent,
} from '../src/features/solvefeed/solveFeedCore';

const ev = (id: string, at: number): SolveEvent => ({ id, uid: id.split('_')[0], nickname: 'n', unit: '第3問', round: '第1回', correct: 6, total: 6, at });
const read = (f: string) => readFileSync(f, 'utf8');

describe('満点タイムライン：書くのは満点のときだけ', () => {
  it('全問正解なら書く中身を返す', () => {
    expect(buildPerfectEvent({ unit: '第3問', round: '第2回', correct: 6, total: 6 })).toEqual({ unit: '第3問', round: '第2回', correct: 6, total: 6 });
  });
  it('1問でも間違い・0問・非整数・多すぎる問数は書かない（Firebaseの書き込み節約）', () => {
    expect(buildPerfectEvent({ unit: '第3問', round: '第2回', correct: 5, total: 6 })).toBeNull();
    expect(buildPerfectEvent({ unit: '第3問', round: '第2回', correct: 0, total: 0 })).toBeNull();
    expect(buildPerfectEvent({ unit: '第3問', round: '第2回', correct: 2.5, total: 2.5 })).toBeNull();
    expect(buildPerfectEvent({ unit: '第3問', round: '第2回', correct: 201, total: 201 })).toBeNull();
  });
  it('回が無い（単元まるごと）ときは「全部の回」。連絡先の形・空の単元名は書かない', () => {
    expect(buildPerfectEvent({ unit: '第1問 A', round: null, correct: 4, total: 4 })?.round).toBe('全部の回');
    expect(buildPerfectEvent({ unit: 'http://x.example', round: '第1回', correct: 4, total: 4 })).toBeNull();
    expect(buildPerfectEvent({ unit: '  ', round: '第1回', correct: 4, total: 4 })).toBeNull();
  });
  it('回ラベル：「第N回」だけ取り出す（全角数字も）。取れなければ位置から', () => {
    expect(roundLabelOf('第3回 短い対話の内容一致（易しめ）', 0)).toBe('第3回');
    expect(roundLabelOf('第１２回 A: 語学講座', 0)).toBe('第12回');
    expect(roundLabelOf('短い対話', 4)).toBe('第5回');
    expect(roundLabelOf(undefined, 0)).toBe('第1回');
  });
  it('文書IDは自分のuid＋英小文字と数字（1〜20字）。同じ回なら同じID・別の回なら別ID', () => {
    const a = solveEventId('u1', 'el3', 'q_el3_set1');
    expect(a).toMatch(/^u1_[a-z0-9]{1,20}$/);
    expect(solveEventId('u1', 'el3', 'q_el3_set1')).toBe(a);
    expect(solveEventId('u1', 'el3', 'q_el3_set2')).not.toBe(a);
    expect(solveEventId('u2', 'el3', 'q_el3_set1')).not.toBe(a);
  });
});

describe('満点タイムライン：読んだものの整え方', () => {
  it('満点でない・形が違うものは読み捨てる', () => {
    const ok = { uid: 'a', nickname: 'ありす', unit: '第3問', round: '第1回', correct: 6, total: 6, at: { toMillis: () => 1000 } };
    expect(parseSolveEvent('a_x', ok)?.nickname).toBe('ありす');
    expect(parseSolveEvent('a_x', { ...ok, correct: 5 })).toBeNull();
    expect(parseSolveEvent('a_x', { ...ok, at: null })).toBeNull();
    expect(parseSolveEvent('a_x', { ...ok, unit: 3 })).toBeNull();
    expect(parseSolveEvent('a_x', null)).toBeNull();
  });
  it('新しい順に並べ、同じIDは1つにし、件数を切る', () => {
    const merged = mergeEvents([[ev('a_1', 10), ev('a_2', 30)], [ev('b_1', 20), ev('a_2', 30)]]);
    expect(merged.map((e) => e.id)).toEqual(['a_2', 'b_1', 'a_1']);
    const many = Array.from({ length: 50 }, (_, i) => ev(`a_${i}`, i));
    expect(mergeEvents([many])).toHaveLength(FEED_LIMIT);
    expect(mergeEvents([many])[0].id).toBe('a_49');
  });
  it('フレンドは30人ずつの組に分け、組は最大3つ（読み取りが際限なく増えない）', () => {
    const ids = Array.from({ length: 200 }, (_, i) => `u${i}`);
    const groups = chunkUids(ids);
    expect(groups).toHaveLength(MAX_GROUPS);
    expect(groups[0]).toHaveLength(IN_CHUNK);
    expect(chunkUids(['a', 'a', '', 'b'])).toEqual([['a', 'b']]);
    expect(chunkUids([])).toEqual([]);
  });
  it('何分前の表示', () => {
    const now = 1_000_000_000;
    expect(timeAgoJa(now - 5_000, now)).toBe('たった今');
    expect(timeAgoJa(now - 3 * 60_000, now)).toBe('3分前');
    expect(timeAgoJa(now - 2 * 3_600_000, now)).toBe('2時間前');
    expect(timeAgoJa(now - 30 * 3_600_000, now)).toBe('昨日');
    expect(timeAgoJa(now - 5 * 86_400_000, now)).toBe('5日前');
    expect(timeAgoJa(now + 9_000, now)).toBe('たった今');
  });
});

describe('満点タイムライン：つなぎ込み（ソース確認）', () => {
  it('設定の「クラス」タブはタイムラインに差し替わり、クラスの部品は消さずに残っている', () => {
    const modal = read('src/components/ProfileModal.tsx');
    expect(modal).toContain('SolveFeedPanel');
    expect(modal).toContain("tab === 'timeline'");
    expect(modal).not.toContain('<ClassPanel');
    for (const f of ['src/components/ClassPanel.tsx', 'src/components/TeacherDashboard.tsx', 'src/utils/classroom.ts', 'src/components/ComingSoon.tsx']) {
      expect(read(f).length).toBeGreaterThan(200);
    }
    expect(read('src/App.tsx')).toContain("'general' | 'friends' | 'timeline'");
  });
  it('共有の初期値はオフ・オフの間は赤いボタンで知らせる', () => {
    const client = read('src/features/solvefeed/solveFeedClient.ts');
    expect(client).toMatch(/getItem\(SHARE_KEY \+ uid\) === '1'/);
    expect(client).toContain("!isSharing(user.uid)) return 'off'");
    const panel = read('src/features/solvefeed/SolveFeedPanel.tsx');
    expect(panel).toContain('sf-share-off');
    expect(read('src/features/solvefeed/solve-feed.css')).toMatch(/\.sf-share-off \{[^}]*background: var\(--mt-danger\)/);
  });
  it('解き終わりで満点のときだけ・解き直しは除いて書く。購読は画面を開いている間だけ・裏に回ったら止める', () => {
    const nav = read('src/utils/quizNavigationActions.ts');
    expect(nav).toContain('feedInput.correct === feedInput.total');
    expect(nav).toContain('reviewFocus');
    expect(nav).toContain('!isGuest');
    const panel = read('src/features/solvefeed/SolveFeedPanel.tsx');
    expect(panel).toContain('visibilitychange');
    expect(panel).toContain('subscribeSolveFeed');
    expect(read('src/features/solvefeed/solveFeedClient.ts')).toContain('limit(FEED_LIMIT)');
  });
  it('アカウント削除で流した分も消す・運営の使用量メーターに名前が出る', () => {
    expect(read('src/features/account/accountDeletion.ts')).toContain('deleteMyFeed(uid)');
    expect(read('src/components/UsageMeterPanel.tsx')).toContain("solve_feed: '満点タイムライン'");
  });
  it('ルールとインデックスがある（満点だけ・フレンドだけ・60秒）', () => {
    const rules = read('firestore.rules');
    expect(rules).toContain('match /solve_feed/{eventId}');
    expect(rules).toContain('d.correct == d.total');
    expect(rules).toContain("duration.value(60, 's')");
    expect(rules).toMatch(/solve_feed\/\{eventId\} \{\s*allow get, list: if isAuthenticated\(\)\s*&& \(resource\.data\.uid == request\.auth\.uid \|\| isMyFriend\(resource\.data\.uid\)\)/);
    const idx = JSON.parse(read('firestore.indexes.json')).indexes.find((i: { collectionGroup: string }) => i.collectionGroup === 'solve_feed');
    expect(idx.fields.map((f: { fieldPath: string }) => f.fieldPath)).toEqual(['uid', 'at']);
  });
});
