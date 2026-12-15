/**
 * 満点タイムライン（solve_feed）のルールテスト（2026-12-11）。
 *   読めるのは本人とフレンドだけ・満点（correct==total）だけ書ける・60秒以内の上書きは拒否。
 * 実行: npm run test:rules
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, Timestamp, where } from 'firebase/firestore';

let env: RulesTestEnvironment;
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'mntb-solve-feed-test', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } });
});
afterAll(async () => { await env?.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const f = ctx.firestore();
    await setDoc(doc(f, 'friends', 'alice', 'items', 'bob'), { uid: 'bob', nickname: 'ぼぶ', photoURL: '', addedAt: new Date() });
    await setDoc(doc(f, 'friends', 'bob', 'items', 'alice'), { uid: 'alice', nickname: 'ありす', photoURL: '', addedAt: new Date() });
    await setDoc(doc(f, 'public_study_profiles', 'alice'), { public: true });
  });
});

const as = (uid: string) => env.authenticatedContext(uid).firestore();
const ev = (uid = 'alice', over: Record<string, unknown> = {}) => ({
  uid, nickname: 'ありす', unit: '短い対話', round: '第3問 第2回', correct: 5, total: 5, at: serverTimestamp(), ...over,
});
const ref = (me: string, id = 'alice_el1a3') => doc(as(me), 'solve_feed', id);
const seed = async (ageMs = 5 * 60_000, id = 'alice_el1a3') => env.withSecurityRulesDisabled(async (ctx) => {
  await setDoc(doc(ctx.firestore(), 'solve_feed', id), { ...ev('alice'), at: Timestamp.fromMillis(Date.now() - ageMs) });
});

describe('solve_feed（満点タイムライン）', () => {
  it('本人は満点だけ書ける・消せる', async () => {
    await assertSucceeds(setDoc(ref('alice'), ev()));
    await assertSucceeds(deleteDoc(ref('alice')));
  });

  it('満点でないもの・範囲外は拒否', async () => {
    await assertFails(setDoc(ref('alice'), ev('alice', { correct: 4 })));
    await assertFails(setDoc(ref('alice'), ev('alice', { correct: 0, total: 0 })));
    await assertFails(setDoc(ref('alice'), ev('alice', { correct: 201, total: 201 })));
    await assertFails(setDoc(ref('alice'), ev('alice', { correct: '5', total: '5' })));
  });

  it('なりすまし・ID形式違い・知らない欄は拒否', async () => {
    await assertFails(setDoc(ref('bob', 'alice_el1a3'), ev('alice')));
    await assertFails(setDoc(ref('bob', 'bob_el1a3'), ev('alice')));
    await assertFails(setDoc(ref('alice', 'alice_EL1A3'), ev()));
    await assertFails(setDoc(ref('alice', 'alice_x_y'), ev()));
    await assertFails(setDoc(ref('alice'), ev('alice', { email: 'a@b' })));
    await assertFails(setDoc(ref('alice'), ev('alice', { at: Timestamp.fromMillis(Date.now() - 1000) })));
  });

  it('連絡先っぽい文字・長すぎる文字は拒否', async () => {
    await assertFails(setDoc(ref('alice'), ev('alice', { unit: 'https://example.com' })));
    await assertFails(setDoc(ref('alice'), ev('alice', { round: 'LINE @abc' })));
    await assertFails(setDoc(ref('alice'), ev('alice', { unit: 'あ'.repeat(41) })));
    await assertFails(setDoc(ref('alice'), ev('alice', { nickname: '' })));
  });

  it('フレンドと本人は読める・他人とログインなしは読めない', async () => {
    await seed();
    await assertSucceeds(getDoc(ref('bob')));
    await assertSucceeds(getDoc(ref('alice')));
    await assertFails(getDoc(ref('carol')));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'solve_feed', 'alice_el1a3')));
  });

  it('フィードのクエリ：フレンドだけなら通る・他人が混ざると拒否', async () => {
    await seed();
    const q = (uids: string[]) => query(collection(as('bob'), 'solve_feed'), where('uid', 'in', uids), orderBy('at', 'desc'));
    await assertSucceeds(getDocs(q(['alice', 'bob'])));
    await assertFails(getDocs(q(['alice', 'carol'])));
  });

  it('異なる友人投稿者4人のクエリはプロフィール・友人文書の検査上限内で読める', async () => {
    const authors = ['friend1', 'friend2', 'friend3', 'friend4'];
    await env.withSecurityRulesDisabled(async (ctx) => {
      const f = ctx.firestore();
      for (const uid of authors) {
        await setDoc(doc(f, 'friends', 'bob', 'items', uid), { uid, nickname: uid, photoURL: '', addedAt: new Date() });
        await setDoc(doc(f, 'public_study_profiles', uid), { public: true });
        await setDoc(doc(f, 'solve_feed', `${uid}_event`), { ...ev(uid), at: Timestamp.fromMillis(Date.now() - 5 * 60_000) });
      }
    });
    const q = query(collection(as('bob'), 'solve_feed'), where('uid', 'in', authors), orderBy('at', 'desc'));
    await assertSucceeds(getDocs(q));
  });

  it('公開プロフィールを削除したら、別端末からの投稿と友人による既存記録の閲覧を拒否する', async () => {
    await seed();
    await env.withSecurityRulesDisabled(async (ctx) => {
      await deleteDoc(doc(ctx.firestore(), 'public_study_profiles', 'alice'));
    });
    await assertFails(setDoc(ref('alice', 'alice_newevent'), ev('alice')));
    await assertFails(getDoc(ref('bob')));
    await assertSucceeds(getDoc(ref('alice')));
  });

  it('同じ回の上書きは60秒あける', async () => {
    await seed(10_000);
    await assertFails(setDoc(ref('alice'), ev()));
    await seed(5 * 60_000);
    await assertSucceeds(setDoc(ref('alice'), ev()));
  });

  it('他人のものは消せない', async () => {
    await seed();
    await assertFails(deleteDoc(ref('bob')));
    await assertFails(deleteDoc(ref('carol')));
  });

  // ── 2026-12-13：称号・勉強時間 ──
  const title = (uid = 'alice', over: Record<string, unknown> = {}) => ({ uid, nickname: 'ありす', kind: 'title', label: '初勝利', at: serverTimestamp(), ...over });
  const study = (uid = 'alice', min = 15, over: Record<string, unknown> = {}) => ({ uid, nickname: 'ありす', kind: 'study', day: '20261213', minutes: min, at: serverTimestamp(), ...over });
  const seedStudy = async (min: number, ageMs: number) => env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'solve_feed', 'alice_s20261213'), { ...study('alice', min), at: Timestamp.fromMillis(Date.now() - ageMs) });
  });

  it('称号：本人が1件作れる・上書きと他人のなりすまし・連絡先は拒否', async () => {
    await assertSucceeds(setDoc(ref('alice', 'alice_tabc123'), title()));
    await assertFails(setDoc(ref('alice', 'alice_tabc123'), title()));
    await assertFails(setDoc(ref('bob', 'alice_tabc999'), title('alice')));
    await assertFails(setDoc(ref('alice', 'alice_xabc123'), title()));
    await assertFails(setDoc(ref('alice', 'alice_tabc124'), title('alice', { label: 'https://x.example' })));
    await assertFails(setDoc(ref('alice', 'alice_tabc125'), title('alice', { label: '' })));
    await assertFails(setDoc(ref('alice', 'alice_tabc126'), title('alice', { label: 'あ'.repeat(31) })));
    await assertFails(setDoc(ref('alice', 'alice_tabc127'), title('alice', { extra: 1 })));
  });

  it('勉強時間：15分きざみ・1日1件（IDに日付）。範囲外・日付違いは拒否', async () => {
    await assertSucceeds(setDoc(ref('alice', 'alice_s20261213'), study('alice', 15)));
    await assertFails(setDoc(ref('alice', 'alice_s20261214'), study('alice', 15)));
    await assertFails(setDoc(ref('alice', 'alice_s20261213x'), study('alice', 15)));
    for (const bad of [0, 10, 20, 735]) await assertFails(setDoc(ref('alice', 'alice_s20261215'), study('alice', bad, { day: '20261215' })));
    await assertSucceeds(setDoc(ref('alice', 'alice_s20261215'), study('alice', 720, { day: '20261215' })));
    await assertFails(setDoc(ref('bob', 'alice_s20261216'), study('alice', 15, { day: '20261216' })));
  });

  it('勉強時間：同じ日の更新は増えたときかつ10分あけたときだけ。翌日は新しい件（毎日リセット）', async () => {
    await seedStudy(15, 2 * 60_000);
    await assertFails(setDoc(ref('alice', 'alice_s20261213'), study('alice', 30)));
    await seedStudy(15, 11 * 60_000);
    await assertSucceeds(setDoc(ref('alice', 'alice_s20261213'), study('alice', 30)));
    await seedStudy(30, 11 * 60_000);
    await assertFails(setDoc(ref('alice', 'alice_s20261213'), study('alice', 30)));
    await assertFails(setDoc(ref('alice', 'alice_s20261213'), study('alice', 15)));
    await assertSucceeds(setDoc(ref('alice', 'alice_s20261214'), study('alice', 15, { day: '20261214' })));
  });

  it('称号もフレンドと本人だけが読める・種類をまたいだ書き換えは不可', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'solve_feed', 'alice_tabc123'), { ...title(), at: Timestamp.fromMillis(Date.now() - 20 * 60_000) });
    });
    await assertSucceeds(getDoc(ref('bob', 'alice_tabc123')));
    await assertFails(getDoc(ref('carol', 'alice_tabc123')));
    await assertFails(setDoc(ref('alice', 'alice_tabc123'), ev()));
    await assertFails(setDoc(ref('alice', 'alice_tabc123'), study()));
    await assertSucceeds(deleteDoc(ref('alice', 'alice_tabc123')));
  });
});
