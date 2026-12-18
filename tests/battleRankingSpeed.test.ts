import { beforeEach, describe, expect, it, vi } from 'vitest';

// Firestore を差し替えて、「問い合わせが同時に出ているか」「キャッシュで通信が減るか」を確かめる
const calls: { chunk: string[]; release: () => void }[] = [];
let autoRelease = false;
const getDocsMock = vi.fn((q: { chunk?: string[] }) => new Promise((resolve) => {
  const docs = (q.chunk ?? []).map((id, i) => ({ id, data: () => ({ nickname: id, rating: 1500 + i, wins: 0, losses: 0, draws: 0, updatedAt: { toMillis: () => 1 } }) }));
  const release = () => resolve({ docs });
  calls.push({ chunk: q.chunk ?? [], release });
  if (autoRelease) release();
}));
const getDocMock = vi.fn(async () => ({ exists: () => true, data: () => ({ nickname: 'me', rating: 1600, wins: 1, losses: 0, draws: 0 }) }));

vi.mock('../src/utils/firestoreMetered', () => ({
  collection: (_db: unknown, name: string) => ({ name }),
  doc: (_db: unknown, ...path: string[]) => ({ path: path.join('/') }),
  getDoc: (...a: unknown[]) => getDocMock(...(a as [])),
  getDocs: (q: { chunk?: string[] }) => getDocsMock(q),
  limit: (n: number) => ({ limit: n }),
  orderBy: (f: string) => ({ orderBy: f }),
  query: (_c: unknown, ...cons: { chunk?: string[] }[]) => ({ chunk: cons.find((c) => c.chunk)?.chunk }),
  runTransaction: vi.fn(),
  serverTimestamp: () => 'ts',
  where: (_f: string, op: string, v: unknown) => (op === 'in' ? { chunk: v as string[] } : {}),
}));
vi.mock('../src/firebase', () => ({ auth: { currentUser: { uid: 'me', photoURL: null } }, db: {} }));
vi.mock('../src/utils/leaderboard', () => ({ resolveNickname: () => 'me' }));

import { fetchFriendBattleRanking, fetchMyRankingRow, invalidateBattleRankingCache, loadBattleBoard, peekBattleBoard, peekMyRankingRow } from '../src/battle/data/battleRanking';
import { resetSwrCacheForTest } from '../src/utils/swrCache';

beforeEach(() => { calls.length = 0; autoRelease = false; getDocsMock.mockClear(); getDocMock.mockClear(); resetSwrCacheForTest(); });

describe('フレンド順位：10人ずつの問い合わせを同時に出す', () => {
  it('25人（自分＋24人）→ 3組が、どれも終わるのを待たずに出る', async () => {
    const friends = Array.from({ length: 24 }, (_, i) => `f${i}`);
    const p = fetchFriendBattleRanking(friends);
    await Promise.resolve(); await Promise.resolve();
    expect(calls.length).toBe(3); // 以前は1組ずつ順番で、ここは1になっていた
    calls.forEach((c) => c.release());
    const rows = await p;
    expect(rows).toHaveLength(25);
    for (let i = 1; i < rows.length; i++) expect(rows[i - 1].rating).toBeGreaterThanOrEqual(rows[i].rating);
    expect(rows.every((r) => !('updatedAt' in r))).toBe(true); // JSON に保存できない値は持たない
  });

  it('1組が失敗しても、読めた組だけで表を作る', async () => {
    getDocsMock.mockImplementationOnce(() => Promise.reject(new Error('boom')));
    autoRelease = true;
    const rows = await fetchFriendBattleRanking(Array.from({ length: 14 }, (_, i) => `g${i}`));
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThan(15);
  });
});

describe('順位表のキャッシュ', () => {
  it('一度読んだ表は peek で即座に取れ、15秒以内の再読み込みは通信しない。force なら読み直す', async () => {
    autoRelease = true;
    expect(peekBattleBoard('friend')).toBeUndefined();
    await loadBattleBoard('friend', undefined, ['me', 'a']);
    expect(peekBattleBoard('friend')?.length).toBe(2);
    expect(getDocsMock).toHaveBeenCalledTimes(1);
    await loadBattleBoard('friend', undefined, ['me', 'a']);
    expect(getDocsMock).toHaveBeenCalledTimes(1);
    await loadBattleBoard('friend', undefined, ['me', 'a'], true);
    expect(getDocsMock).toHaveBeenCalledTimes(2);
  });

  it('自分の戦績：同時に呼んでも読み取りは1回。読んだ後は peek で出る', async () => {
    expect(peekMyRankingRow()).toBeNull();
    const [a, b] = await Promise.all([fetchMyRankingRow(), fetchMyRankingRow()]);
    expect(a?.rating).toBe(1600);
    expect(b?.rating).toBe(1600);
    expect(getDocMock).toHaveBeenCalledTimes(1);
    expect(peekMyRankingRow()?.rating).toBe(1600);
  });

  it('レートが動いたあと（invalidate）は、前回の表・戦績を出さず、15秒以内でも読み直す', async () => {
    autoRelease = true;
    await loadBattleBoard('national');
    await fetchMyRankingRow();
    expect(peekBattleBoard('national')).toBeDefined();
    expect(peekMyRankingRow()).not.toBeNull();
    invalidateBattleRankingCache();
    expect(peekBattleBoard('national')).toBeUndefined();
    expect(peekMyRankingRow()).toBeNull();
    const before = getDocsMock.mock.calls.length;
    await loadBattleBoard('national');
    expect(getDocsMock.mock.calls.length).toBe(before + 1);
  });
});

// 「前回の結果」が古い・他人のまま残らないための配線（読み込みが重いので、ソースの形で確かめる）
import { readFileSync } from 'node:fs';
describe('キャッシュを捨てるタイミングの配線', () => {
  it('ログアウトで swrCache を全消去する（別アカウントにフレンド順位が見えない）', () => {
    const src = readFileSync('src/utils/googleAuth.ts', 'utf8');
    const body = src.slice(src.indexOf('export async function signOutGoogle'), src.indexOf('export async function switchGoogleAccount'));
    expect(body).toContain('clearSwrCache()');
  });
  it('レートが動く2経路（対人の applyRatingResult／ボット戦の applyGhostRating）で invalidate する', () => {
    expect(readFileSync('src/battle/data/battleRanking.ts', 'utf8')).toMatch(/runTransaction[\s\S]*invalidateBattleRankingCache\(\)/);
    expect(readFileSync('src/battle/data/ghostRating.ts', 'utf8')).toContain('invalidateBattleRankingCache()');
  });
});
