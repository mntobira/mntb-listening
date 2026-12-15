import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  user: { uid: 'u1', isAnonymous: false },
  sharing: true,
  getDocs: vi.fn(),
  setDoc: vi.fn(),
  makeBatch: vi.fn(),
  batches: [] as Array<{ refs: unknown[]; commit: ReturnType<typeof vi.fn> }>,
}));

vi.mock('../src/firebase', () => ({ auth: { currentUser: state.user }, db: {} }));
vi.mock('../src/utils/firestoreMetered', () => ({
  collection: vi.fn((_db: unknown, name: string) => name),
  deleteDoc: vi.fn(),
  doc: vi.fn((_db: unknown, collectionName: string, id: string) => ({ collectionName, id })),
  getDocs: state.getDocs,
  limit: vi.fn((count: number) => count),
  onSnapshot: vi.fn(),
  orderBy: vi.fn((...args: unknown[]) => args),
  query: vi.fn((...args: unknown[]) => args),
  serverTimestamp: vi.fn(() => 'server-time'),
  setDoc: state.setDoc,
  where: vi.fn((...args: unknown[]) => args),
  writeBatch: state.makeBatch,
}));
vi.mock('../src/utils/safeLocalStorage', () => ({
  safeLocalStorage: () => ({ getItem: () => state.sharing ? '{"profilePublic":true}' : null }),
}));
vi.mock('../src/utils/leaderboard', () => ({ resolveNickname: () => 'テストユーザー' }));
vi.mock('../src/utils/friends', () => ({ fetchFriends: vi.fn() }));

import {
  allowMyFeedWrites, deleteMyFeed, disableMyFeedAndDelete, publishPerfect, publishTitle,
} from '../src/features/solvefeed/solveFeedClient';

beforeEach(() => {
  allowMyFeedWrites('u1');
  state.sharing = true;
  state.getDocs.mockReset().mockResolvedValue({ docs: [], empty: true });
  state.setDoc.mockReset().mockResolvedValue(undefined);
  state.batches.length = 0;
  state.makeBatch.mockReset().mockImplementation(() => {
    const refs: unknown[] = [];
    const commit = vi.fn().mockResolvedValue(undefined);
    state.batches.push({ refs, commit });
    return { delete: (ref: unknown) => refs.push(ref), commit };
  });
});

describe('フィードを非公開にしたときの安全な停止と削除', () => {
  it('新規投稿を止め、進行中の投稿が完了してから削除を始める', async () => {
    let finishWrite!: () => void;
    const write = new Promise<void>((resolve) => { finishWrite = resolve; });
    state.setDoc.mockReturnValue(write);

    const posting = publishPerfect({ chapterId: 'race', roundKey: 'one', unit: '第1問', round: '第1回', correct: 5, total: 5 }, 100_000);
    await vi.waitFor(() => expect(state.setDoc).toHaveBeenCalledOnce());

    const cleanup = disableMyFeedAndDelete('u1');
    await Promise.resolve();
    expect(state.getDocs).not.toHaveBeenCalled();
    finishWrite();

    await expect(posting).resolves.toBe('posted');
    await expect(cleanup).resolves.toBeUndefined();
    expect(state.getDocs).toHaveBeenCalledOnce();
    await expect(publishTitle('badge_after_private', '称号')).resolves.toBe('off');
  });

  it('500件を超えていても複数バッチですべて消し切る', async () => {
    const remaining = Array.from({ length: 1_001 }, (_, i) => ({ ref: { id: `doc-${i}` } }));
    state.getDocs.mockImplementation(async () => {
      const docs = remaining.splice(0, 500);
      return { docs, empty: docs.length === 0 };
    });

    await deleteMyFeed('u1');

    expect(state.getDocs).toHaveBeenCalledTimes(4);
    expect(state.batches.map((batch) => batch.refs.length)).toEqual([500, 500, 1]);
    expect(remaining).toHaveLength(0);
  });

  it('削除失敗を呼び出し元へ返し、ロックを解除しない', async () => {
    state.getDocs.mockResolvedValue({ docs: [{ ref: { id: 'doc-1' } }], empty: false });
    state.makeBatch.mockImplementation(() => ({
      delete: vi.fn(),
      commit: vi.fn().mockRejectedValue(new Error('permission denied')),
    }));

    await expect(disableMyFeedAndDelete('u1')).rejects.toThrow('permission denied');
    await expect(publishTitle('badge_after_failed_delete', '称号')).resolves.toBe('off');
  });
});
