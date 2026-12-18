/**
 * ===================================================================
 * 「前回の結果をすぐ見せて、裏で最新に差し替える」ための小さなキャッシュ
 * ===================================================================
 *
 * ■ なぜ作ったか
 * ランキングは Firestore から読むため、開くたびに通信が終わるまで
 * 「読み込み中…」の骨組みしか出なかった。順位表は数十秒前の値でも
 * 見た目の意味はほぼ変わらないので、前回の結果を先に出し、
 * 裏で読み直して差し替える（stale-while-revalidate）。
 *
 * ■ 作り
 *   ・メモリ（Map）＋ localStorage。アプリを開き直した直後も前回の表が出る。
 *   ・localStorage が使えない環境（プライベートブラウズ・テスト）ではメモリだけで動く。
 *   ・同じキーの読み込みが同時に走ったら 1 本にまとめる（dedupe）。
 *     先読み（対戦画面を開いたとき）と、ランキング画面を開いたときが重なっても通信は1回。
 *   ・このファイルは safeLocalStorage 以外を import しない（葉モジュール）。
 *
 * ■ 注意
 *   ・保存するのは JSON にできる値だけ（Firestore の Timestamp などは呼び出し側で落とす）。
 *   ・返した値は共有される。呼び出し側で書き換えないこと。
 */
import { safeLocalStorage } from './safeLocalStorage';

const PREFIX = 'swr_v1:';
/** これより古い保存は「無かったこと」にする（古すぎる順位表を見せない） */
const MAX_STALE_MS = 24 * 60 * 60 * 1000;

interface Entry { at: number; v: unknown }
const memory = new Map<string, Entry>();
const inflight = new Map<string, Promise<unknown>>();

function load(key: string, now: number): Entry | undefined {
  const hit = memory.get(key);
  if (hit) return now - hit.at <= MAX_STALE_MS ? hit : undefined;
  try {
    const raw = safeLocalStorage()?.getItem(PREFIX + key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<Entry> | null;
    if (!parsed || typeof parsed.at !== 'number' || now - parsed.at > MAX_STALE_MS) return undefined;
    const entry: Entry = { at: parsed.at, v: parsed.v };
    memory.set(key, entry);
    return entry;
  } catch {
    // 壊れた保存は無いものとして扱う（次の取得で上書きされる）
    return undefined;
  }
}

/** 前回の結果。無ければ undefined */
export function peekCache<T>(key: string, now = Date.now()): T | undefined {
  return load(key, now)?.v as T | undefined;
}

/** 前回の結果が何ミリ秒前のものか。無ければ Infinity */
export function cacheAgeMs(key: string, now = Date.now()): number {
  const entry = load(key, now);
  return entry ? Math.max(0, now - entry.at) : Infinity;
}

export function putCache(key: string, value: unknown, now = Date.now()): void {
  memory.set(key, { at: now, v: value });
  try {
    safeLocalStorage()?.setItem(PREFIX + key, JSON.stringify({ at: now, v: value }));
  } catch {
    // 容量超過などで保存できなくても、メモリには残るので表示は続けられる
  }
}

export function dropCache(key: string): void {
  memory.delete(key);
  try {
    safeLocalStorage()?.removeItem(PREFIX + key);
  } catch {
    // 消せなくても、次の取得で上書きされる
  }
}

/** キーが prefix で始まる結果をまとめて消す（順位表のように、条件違いで複数あるもの用） */
export function dropCacheByPrefix(prefix: string): void {
  for (const k of [...memory.keys()]) if (k.startsWith(prefix)) memory.delete(k);
  try {
    const ls = safeLocalStorage();
    if (!ls) return;
    const mine: string[] = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && k.startsWith(PREFIX + prefix)) mine.push(k);
    }
    mine.forEach((k) => ls.removeItem(k));
  } catch {
    // 消せなくても、メモリ側は消えている。次の取得で上書きされる
  }
}

/**
 * 保存してある結果を全部消す。ログアウト・アカウント切り替えで呼ぶ
 * （フレンドの順位表などを、次にその端末を使う人に残さないため）。
 */
export function clearSwrCache(): void {
  dropCacheByPrefix('');
}

/** 同じキーの読み込みが同時に来たら、1本の Promise を共有する */
export function dedupe<T>(key: string, run: () => Promise<T>): Promise<T> {
  const running = inflight.get(key) as Promise<T> | undefined;
  if (running) return running;
  const promise = run().finally(() => { inflight.delete(key); });
  inflight.set(key, promise);
  return promise;
}

/** テスト用：メモリを空にする（localStorage は呼び出し側で扱う） */
export function resetSwrCacheForTest(): void {
  memory.clear();
  inflight.clear();
}
