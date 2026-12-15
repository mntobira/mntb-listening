import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  FEED_LIMIT, IN_CHUNK, MAX_GROUPS, buildPerfectEvent, buildTitleEvent, chunkUids, dayKeyOf, isFeedEventShown, mergeEvents, minutesLabelJa, parseSolveEvent, roundLabelOf,
  solveEventId, studyEventId, studyMilestone, timeAgoJa, titleEventId, type SolveEvent,
} from '../src/features/solvefeed/solveFeedCore';

const ev = (id: string, at: number): SolveEvent => ({ id, uid: id.split('_')[0], nickname: 'n', kind: 'perfect', unit: '第3問', round: '第1回', correct: 6, total: 6, at });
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
  it('フレンドはルール参照上限内の4人ずつに分け、90人＋自分まで購読する', () => {
    const ids = Array.from({ length: 200 }, (_, i) => `u${i}`);
    const groups = chunkUids(ids);
    expect(groups).toHaveLength(MAX_GROUPS);
    expect(IN_CHUNK).toBe(4);
    expect(groups[0]).toHaveLength(IN_CHUNK);
    expect(groups[groups.length - 1]).toHaveLength(IN_CHUNK);
    expect(groups.flat()).toHaveLength(92);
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
  it('流すかどうかはマイページの「プロフィールを公開」に連動・専用の共有ボタンは無い', () => {
    const client = read('src/features/solvefeed/solveFeedClient.ts');
    expect(client).toContain('profileKey(uid)');
    expect(client).toMatch(/profilePublic\?: unknown/);
    expect(client).not.toContain('SHARE_KEY');
    expect(client).not.toContain('setSharing');
    expect(client).toContain("!isSharing(user.uid)) return 'off'");
    const panel = read('src/features/solvefeed/SolveFeedPanel.tsx');
    expect(panel).not.toContain('sf-share');
    expect(panel).not.toContain('role="switch"');
    expect(read('src/features/solvefeed/solve-feed.css')).not.toContain('.sf-share');
    // 公開→非公開にしたら流した分を消す
    const profile = read('src/components/MyProfileCard.tsx');
    expect(profile).toContain('await disableMyFeedAndDelete(uid)');
    expect(profile).toContain('feedCleanupFailed');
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
    expect(rules).toContain('function hasPublicStudyProfile(uid)');
    expect(rules).toContain('allow create: if isAuthenticated() && hasPublicStudyProfile(request.auth.uid)');
    expect(rules).toContain('hasPublicStudyProfile(resource.data.uid) && isMyFriend(resource.data.uid)');
    expect(rules).toMatch(/solve_feed\/\{eventId\} \{\s*allow get, list: if isAuthenticated\(\)\s*&& \(resource\.data\.uid == request\.auth\.uid\s*\|\| \(hasPublicStudyProfile\(resource\.data\.uid\) && isMyFriend\(resource\.data\.uid\)\)\)/);
    const idx = JSON.parse(read('firestore.indexes.json')).indexes.find((i: { collectionGroup: string }) => i.collectionGroup === 'solve_feed');
    expect(idx.fields.map((f: { fieldPath: string }) => f.fieldPath)).toEqual(['uid', 'at']);
  });

  it('質の改善：一覧の中だけスクロール・読み込み失敗は「もう一度」・フレンド0人は追加へ案内', () => {
    const panel = read('src/features/solvefeed/SolveFeedPanel.tsx');
    expect(panel).not.toMatch(/scrollIntoView/);
    expect(panel).toMatch(/el\.scrollTop = el\.scrollHeight/);
    expect(panel).toMatch(/data-sf-retry/);
    expect(panel).toMatch(/retryNo/);
    expect(panel).toMatch(/data-sf-to-friends/);
    expect(read('src/components/ProfileModal.tsx')).toMatch(/<SolveFeedPanel onOpenFriends=\{\(\) => setTab\('friends'\)\}/);
    const css = read('src/features/solvefeed/solve-feed.css');
    expect(css).toMatch(/\.sf-btn \{[^}]*min-height: 44px/);
  });
});

describe('タイムライン：称号・勉強時間（2026-12-13）', () => {
  const ts = { toMillis: () => 5000 };
  it('勉強時間は15分の区切りごとに1回だけ（流した分より増えたときだけ）', () => {
    expect(studyMilestone(14 * 60 + 59, 0)).toBeNull();
    expect(studyMilestone(15 * 60, 0)).toBe(15);
    expect(studyMilestone(29 * 60, 15)).toBeNull();
    expect(studyMilestone(31 * 60, 15)).toBe(30);
    expect(studyMilestone(31 * 60, 30)).toBeNull();
    expect(studyMilestone(99 * 3600, 0)).toBe(720);
    expect(studyMilestone(-5, 0)).toBeNull();
    expect(studyMilestone(Number.NaN, 0)).toBeNull();
  });
  it('「〜が勉強を何分しました」の分の言い方', () => {
    expect(minutesLabelJa(15)).toBe('15分');
    expect(minutesLabelJa(60)).toBe('1時間');
    expect(minutesLabelJa(75)).toBe('1時間15分');
  });
  it('文書IDはルールの形に合う。日付が変われば別ID＝毎日リセット', () => {
    expect(titleEventId('u1', 'b_first_win')).toMatch(/^u1_t[a-z0-9]{1,19}$/);
    expect(titleEventId('u1', 'b_first_win')).toBe(titleEventId('u1', 'b_first_win'));
    expect(titleEventId('u1', 'b_first_win')).not.toBe(titleEventId('u1', 'b_perfect'));
    expect(studyEventId('u1', '20261213')).toBe('u1_s20261213');
    expect(studyEventId('u1', '20261214')).not.toBe(studyEventId('u1', '20261213'));
    expect(dayKeyOf(new Date(2026, 11, 3, 9).getTime())).toBe('20261203');
  });
  it('勉強時間は今日の分だけ出す。満点・称号は日をまたいでも出る', () => {
    const base = { id: 'a_s1', uid: 'a', nickname: 'n', unit: '', round: '', correct: 0, total: 0, at: 1 };
    expect(isFeedEventShown({ ...base, kind: 'study', day: '20261213', minutes: 30 }, '20261213')).toBe(true);
    expect(isFeedEventShown({ ...base, kind: 'study', day: '20261212', minutes: 30 }, '20261213')).toBe(false);
    expect(isFeedEventShown({ ...base, kind: 'title', label: 'x' }, '20261213')).toBe(true);
    expect(isFeedEventShown({ ...base, kind: 'perfect' }, '20261213')).toBe(true);
  });
  it('称号の中身と読み取り', () => {
    expect(buildTitleEvent('  初勝利 ')).toEqual({ label: '初勝利' });
    expect(buildTitleEvent('')).toBeNull();
    expect(buildTitleEvent('https://x.example')).toBeNull();
    const t = { uid: 'a', nickname: 'ありす', kind: 'title', label: '初勝利', at: ts };
    expect(parseSolveEvent('a_t1', t)).toMatchObject({ kind: 'title', label: '初勝利' });
    expect(parseSolveEvent('a_t1', { ...t, label: '' })).toBeNull();
    const s = { uid: 'a', nickname: 'ありす', kind: 'study', day: '20261213', minutes: 45, at: ts };
    expect(parseSolveEvent('a_s1', s)).toMatchObject({ kind: 'study', minutes: 45, day: '20261213' });
    expect(parseSolveEvent('a_s1', { ...s, minutes: 10 })).toBeNull();
    expect(parseSolveEvent('a_s1', { ...s, minutes: 721 })).toBeNull();
    expect(parseSolveEvent('a_s1', { ...s, day: '2026-12-13' })).toBeNull();
    expect(parseSolveEvent('a_x', { ...s, kind: 'unknown' })).toBeNull();
    expect(parseSolveEvent('a_x', { uid: 'a', nickname: 'n', unit: '第3問', round: '第1回', correct: 6, total: 6, at: ts })?.kind).toBe('perfect');
  });
  it('つなぎ込み（ソース確認）', () => {
    expect(read('src/App.tsx')).toContain('useTitleFeed();');
    expect(read('src/battle/data/growthStore.ts')).toMatch(/announceNewBadges\(current\.progress, result\.next\)/);
    expect(read('src/features/solvefeed/useTitleFeed.ts')).toContain('publishTitle');
    const tracker = read('src/hooks/useStudyTimeTracker.ts');
    expect(tracker).toContain('publishStudyTime');
    expect(tracker).toContain('STUDY_STEP_MIN * 60');
    const client = read('src/features/solvefeed/solveFeedClient.ts');
    expect(client).toMatch(/publishStudyTime[\s\S]*!isSharing\(user\.uid\)\) return 'off'/);
    expect(client).toMatch(/publishTitle[\s\S]*!isSharing\(user\.uid\)\) return 'off'/);
    const rules = read('firestore.rules');
    expect(rules).toContain('function validTitleEvent');
    expect(rules).toContain('function validStudyEvent');
    expect(rules).toContain('d.minutes % 15 == 0');
    expect(rules).toContain("duration.value(10, 'm')");
    const panel = read('src/features/solvefeed/SolveFeedPanel.tsx');
    expect(panel).toContain('の称号を手に入れました');
    expect(panel).toContain('勉強しました！');
    expect(panel).toContain('isFeedEventShown');
  });
});
