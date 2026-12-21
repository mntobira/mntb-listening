/**
 * solve_sessions（解き方の記録）の Firestore ルールテスト。
 * 実行: export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64; export PATH=$JAVA_HOME/bin:$PATH
 *       npx firebase emulators:exec --only firestore --project demo-manatobi-listening "npx vitest run tests/solveSessions.rules.test.ts"
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { addDoc, collection, getDocs, serverTimestamp, doc, deleteDoc, updateDoc } from 'firebase/firestore';

let env: RulesTestEnvironment;
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'mntb-solve-sessions-test', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } });
});
afterAll(async () => { await env?.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const anon = () => env.unauthenticatedContext().firestore();
const admin = () => env.authenticatedContext('admin1', { email: 'mntobira@gmail.com', email_verified: true }).firestore();
const other = () => env.authenticatedContext('u2', { email: 'x@example.com', email_verified: true }).firestore();
const body = (over: Record<string, unknown> = {}) => ({
  day: '2026-12-19', platform: 'ios', appVersion: '1.0.0', install: 'abcdef0123456789', signedIn: false,
  m: { 'a:grammar': 4, 'c:grammar': 3 }, qn: { q1: 4 }, qok: { q1: 3 }, qt: { q1: 30 }, qw: { 'q1__s1__2': 1 },
  createdAt: serverTimestamp(), ...over,
});
const col = (db: ReturnType<typeof anon>) => collection(db, 'solve_sessions');

describe('solve_sessions', () => {
  it('誰でも（ログイン前でも）正しい形なら1件書ける', async () => {
    await assertSucceeds(addDoc(col(anon()), body()));
    await assertSucceeds(addDoc(col(other()), body()));
  });
  it('uid・メールなど知らない欄、形の違い、サーバー時刻以外は拒否', async () => {
    await assertFails(addDoc(col(anon()), body({ uid: 'u1' })));
    await assertFails(addDoc(col(anon()), body({ email: 'a@b.c' })));
    await assertFails(addDoc(col(anon()), body({ platform: 'ps5' })));
    await assertFails(addDoc(col(anon()), body({ install: 'short' })));
    await assertFails(addDoc(col(anon()), body({ day: '2026/12/19' })));
    await assertFails(addDoc(col(anon()), body({ m: 'x' })));
    await assertFails(addDoc(col(anon()), body({ createdAt: new Date() })));
  });
  it('件数の上限を超えると拒否', async () => {
    const big = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`k${i}`, 1]));
    await assertSucceeds(addDoc(col(anon()), body({ m: big(150), qn: big(40) })));
    await assertFails(addDoc(col(anon()), body({ m: big(151) })));
    await assertFails(addDoc(col(anon()), body({ qn: big(41) })));
    await assertFails(addDoc(col(anon()), body({ qw: big(41) })));
  });
  it('読めるのは運営だけ。書き換え・削除は運営でも不可', async () => {
    let id = '';
    await env.withSecurityRulesDisabled(async (ctx) => {
      const r = await addDoc(collection(ctx.firestore(), 'solve_sessions'), { ...body(), createdAt: new Date() });
      id = r.id;
    });
    await assertSucceeds(getDocs(col(admin())));
    await assertFails(getDocs(col(other())));
    await assertFails(getDocs(col(anon())));
    await assertFails(updateDoc(doc(admin(), 'solve_sessions', id), { signedIn: true }));
    await assertFails(deleteDoc(doc(admin(), 'solve_sessions', id)));
  });
});
