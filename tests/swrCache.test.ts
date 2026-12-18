import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cacheAgeMs, dedupe, dropCache, peekCache, putCache, resetSwrCacheForTest } from '../src/utils/swrCache';

describe('swrCache（前回の結果をすぐ出すキャッシュ）', () => {
  beforeEach(() => { resetSwrCacheForTest(); });

  it('入れた値をそのまま取り出せる。無いキーは undefined / 年齢は Infinity', () => {
    expect(peekCache('a')).toBeUndefined();
    expect(cacheAgeMs('a')).toBe(Infinity);
    putCache('a', [1, 2], 1000);
    expect(peekCache('a', 1500)).toEqual([1, 2]);
    expect(cacheAgeMs('a', 1500)).toBe(500);
  });

  it('24時間より古い値は無かったことにする', () => {
    putCache('old', 'x', 0);
    expect(peekCache('old', 24 * 3600_000)).toBe('x');
    expect(peekCache('old', 24 * 3600_000 + 1)).toBeUndefined();
  });

  it('dropCache で消える', () => {
    putCache('k', 1);
    dropCache('k');
    expect(peekCache('k')).toBeUndefined();
  });

  it('同じキーの読み込みが同時に来ても、実際の読み込みは1回（終わったら次はまた走る）', async () => {
    const run = vi.fn(async () => 'ok');
    const [a, b] = await Promise.all([dedupe('d', run), dedupe('d', run)]);
    expect([a, b]).toEqual(['ok', 'ok']);
    expect(run).toHaveBeenCalledTimes(1);
    await dedupe('d', run);
    expect(run).toHaveBeenCalledTimes(2);
  });

  it('失敗した読み込みも後に残らない（次に呼べば再実行される）', async () => {
    const run = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce('ok');
    await expect(dedupe('e', run)).rejects.toThrow('x');
    await expect(dedupe('e', run)).resolves.toBe('ok');
  });

  it('localStorage があれば、メモリを空にしても前回の値が戻る（アプリを開き直した直後を想定）', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } });
    try {
      putCache('persist', { n: 3 }, 5000);
      resetSwrCacheForTest();
      expect(peekCache('persist', 6000)).toEqual({ n: 3 });
      store.set('swr_v1:broken', '{not json');
      expect(peekCache('broken')).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

import { clearSwrCache, dropCacheByPrefix } from '../src/utils/swrCache';

describe('swrCache：まとめて消す（ログアウト・レート更新用）', () => {
  beforeEach(() => { resetSwrCacheForTest(); });

  it('dropCacheByPrefix は前方一致するものだけ消す（メモリと localStorage の両方）', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      get length() { return store.size; },
      key: (i: number) => [...store.keys()][i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    });
    try {
      putCache('battle_board:national::-', [1]);
      putCache('battle_board:friend:u1:-', [2]);
      putCache('battle_my_row:u1', { r: 1 });
      dropCacheByPrefix('battle_board:');
      resetSwrCacheForTest(); // メモリを空にしても localStorage から戻らないこと
      expect(peekCache('battle_board:national::-')).toBeUndefined();
      expect(peekCache('battle_board:friend:u1:-')).toBeUndefined();
      expect(peekCache('battle_my_row:u1')).toEqual({ r: 1 });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('clearSwrCache は全部消す。他のキー（swr_v1: 以外）には触らない', () => {
    const store = new Map<string, string>([['other_key', 'keep']]);
    vi.stubGlobal('localStorage', {
      get length() { return store.size; },
      key: (i: number) => [...store.keys()][i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    });
    try {
      putCache('a', 1); putCache('b', 2);
      clearSwrCache();
      resetSwrCacheForTest();
      expect(peekCache('a')).toBeUndefined();
      expect(peekCache('b')).toBeUndefined();
      expect(store.get('other_key')).toBe('keep');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
