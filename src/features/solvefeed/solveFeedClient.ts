/**
 * 満点タイムラインの Firestore とのやり取り（書く・流れを購読する・消す）。計算は solveFeedCore.ts。
 *
 * ■ Firebase の読み書きを増やさないための決まり
 *   書く … 「回を満点で解き終えたとき」の1回だけ。共有をオンにした人だけ。同じ回は上書き（履歴を溜めない）。
 *          60秒以内の同じ回の再書き込みは端末で止める（ルールでも止める）。
 *   読む … 画面を開いている間だけ、新しい順の20件を購読する（最初に20件・あとは変わった件数だけ）。
 *          アプリが裏に回ったら購読を切る。フレンドが31人以上のときだけ組に分ける（最大3組＝90人）。
 */
import { auth, db } from '../../firebase';
import {
  collection, deleteDoc, doc, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, where, writeBatch,
} from '../../utils/firestoreMetered';
import { toFriendlyFirestoreError } from '../../utils/firestoreErrors';
import { fetchFriends } from '../../utils/friends';
import { resolveNickname } from '../../utils/leaderboard';
import { safeLocalStorage } from '../../utils/safeLocalStorage';
import {
  FEED_LIMIT, SOLVE_FEED, buildPerfectEvent, chunkUids, mergeEvents, parseSolveEvent, solveEventId, type SolveEvent,
} from './solveFeedCore';

const SHARE_KEY = 'solve_feed_share_v1_';
/** 同じ回の書き込みの最短間隔（ミリ秒）。firestore.rules の 60 秒と同じ */
export const WRITE_GAP_MS = 60_000;

const ERRORS = {
  'permission-denied': 'タイムラインを読み込めません（フレンドだけが見られます・サーバーの設定が更新前の可能性もあります）。',
  unavailable: '通信できませんでした。電波のよい所でもう一度お試しください。',
  'failed-precondition': 'サーバーの準備中です。少し時間をおいてお試しください。',
} as const;
const friendly = (e: unknown, fallback: string) => toFriendlyFirestoreError(e, fallback, ERRORS);

/** 共有のオン・オフ（この端末。初期はオフ） */
export function isSharing(uid: string | null | undefined): boolean {
  if (!uid) return false;
  try { return safeLocalStorage()?.getItem(SHARE_KEY + uid) === '1'; } catch { return false; }
}
export function setSharing(uid: string, on: boolean): void {
  try { safeLocalStorage()?.setItem(SHARE_KEY + uid, on ? '1' : '0'); } catch { /* 保存できなくても動作は続ける */ }
}

const lastWrite = new Map<string, number>();

export interface PublishInput { chapterId: string; roundKey: string; unit: string; round: string | null; correct: number; total: number }

/** 満点のときだけ書く。書かなかった・書けなかったときは理由を返す（学習は止めない） */
export async function publishPerfect(i: PublishInput, now = Date.now()): Promise<'posted' | 'off' | 'not-perfect' | 'throttled' | 'failed'> {
  const user = auth.currentUser;
  if (!user || user.isAnonymous || !isSharing(user.uid)) return 'off';
  const ev = buildPerfectEvent({ unit: i.unit, round: i.round, correct: i.correct, total: i.total });
  if (!ev) return 'not-perfect';
  const id = solveEventId(user.uid, i.chapterId, i.roundKey);
  const prev = lastWrite.get(id) ?? 0;
  if (now - prev < WRITE_GAP_MS) return 'throttled';
  lastWrite.set(id, now);
  try {
    await setDoc(doc(db, SOLVE_FEED, id), { uid: user.uid, nickname: resolveNickname(), ...ev, at: serverTimestamp() });
    return 'posted';
  } catch {
    lastWrite.delete(id); // 失敗したら次回はすぐ試せる。ルール更新前の permission-denied でも学習は止めない
    return 'failed';
  }
}

export interface FeedFriend { uid: string; nickname: string; photoURL?: string }

/** 自分のフレンド一覧（1人1回の読み取り）。タイムラインを開いたときに1回だけ呼ぶ */
export async function loadFeedFriends(): Promise<FeedFriend[]> { return fetchFriends(); }

/**
 * 流れを購読する。uids には自分も入れる。解除関数を返す。
 * 書いた直後の自分の分は、サーバーの時刻が付く前でも見えるよう estimate で読む。
 */
export function subscribeSolveFeed(uids: readonly string[], onChange: (events: SolveEvent[]) => void, onError: (e: Error) => void): () => void {
  const groups = chunkUids(uids);
  if (groups.length === 0) { onChange([]); return () => {}; }
  const latest: SolveEvent[][] = groups.map(() => []);
  const unsubs = groups.map((g, idx) => onSnapshot(
    query(collection(db, SOLVE_FEED), where('uid', 'in', g), orderBy('at', 'desc'), limit(FEED_LIMIT)),
    (snap) => {
      latest[idx] = snap.docs.map((d) => parseSolveEvent(d.id, d.data({ serverTimestamps: 'estimate' }))).filter((e): e is SolveEvent => !!e);
      onChange(mergeEvents(latest));
    },
    (err) => onError(friendly(err, 'タイムラインを読み込めませんでした。')),
  ));
  return () => unsubs.forEach((u) => u());
}

/** 自分が流した分をすべて消す（共有をオフにしたとき・アカウント削除のとき） */
export async function deleteMyFeed(uid: string): Promise<void> {
  const snap = await getDocs(query(collection(db, SOLVE_FEED), where('uid', '==', uid), limit(500)));
  if (snap.empty) return;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

/** 1件だけ消す（使っていないが、将来「この投稿を消す」を付けるとき用に deleteDoc を通す口を残す） */
export async function deleteFeedEvent(id: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !id.startsWith(`${uid}_`)) return;
  await deleteDoc(doc(db, SOLVE_FEED, id));
}
