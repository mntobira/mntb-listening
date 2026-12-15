/**
 * 満点タイムラインの Firestore とのやり取り（書く・流れを購読する・消す）。計算は solveFeedCore.ts。
 *
 * ■ Firebase の読み書きを増やさないための決まり
 *   書く … 「回を満点で解き終えたとき」の1回だけ。プロフィールを公開している人だけ。同じ回は上書き（履歴を溜めない）。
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
import { profileKey } from '../../utils/userStorageKeys';
import {
  FEED_LIMIT, SOLVE_FEED, buildPerfectEvent, buildTitleEvent, chunkUids, dayKeyOf, mergeEvents, parseSolveEvent, solveEventId, studyEventId,
  studyMilestone, titleEventId, type SolveEvent,
} from './solveFeedCore';

/** 同じ回の書き込みの最短間隔（ミリ秒）。firestore.rules の 60 秒と同じ */
export const WRITE_GAP_MS = 60_000;

const ERRORS = {
  'permission-denied': 'タイムラインを読み込めません（フレンドだけが見られます・サーバーの設定が更新前の可能性もあります）。',
  unavailable: '通信できませんでした。電波のよい所でもう一度お試しください。',
  'failed-precondition': 'サーバーの準備中です。少し時間をおいてお試しください。',
} as const;
const friendly = (e: unknown, fallback: string) => toFriendlyFirestoreError(e, fallback, ERRORS);

/**
 * 流すかどうか＝マイページの「プロフィールを公開」がオンか（2026-12-15）。
 * 以前はタイムライン専用の「共有」ボタンがあったが、オン・オフが分かりにくいので廃止し、プロフィール公開に一本化した。
 * 公開の値は MyProfileCard が profileKey(uid) の JSON（profilePublic）に保存している。
 */
export function isSharing(uid: string | null | undefined): boolean {
  if (!uid) return false;
  try {
    const raw = safeLocalStorage()?.getItem(profileKey(uid));
    return !!raw && (JSON.parse(raw) as { profilePublic?: unknown } | null)?.profilePublic === true;
  } catch { return false; }
}

const lastWrite = new Map<string, number>();
const blockedFeedWriters = new Set<string>();
const activeFeedWrites = new Map<string, Set<Promise<unknown>>>();

function runFeedWrite<T>(uid: string, write: () => Promise<T>): Promise<T | null> {
  if (blockedFeedWriters.has(uid) || !isSharing(uid)) return Promise.resolve(null);
  const pending = Promise.resolve().then(() => {
    if (blockedFeedWriters.has(uid) || !isSharing(uid)) return null;
    return write();
  });
  const writes = activeFeedWrites.get(uid) ?? new Set<Promise<unknown>>();
  writes.add(pending);
  activeFeedWrites.set(uid, writes);
  const remove = () => {
    writes.delete(pending);
    if (writes.size === 0) activeFeedWrites.delete(uid);
  };
  void pending.then(remove, remove);
  return pending;
}

/** 公開を再開したときだけ呼び、非公開中の投稿ロックを解除する。 */
export function allowMyFeedWrites(uid: string): void { blockedFeedWriters.delete(uid); }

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
    const written = await runFeedWrite(user.uid, () => setDoc(doc(db, SOLVE_FEED, id), { uid: user.uid, nickname: resolveNickname(), ...ev, at: serverTimestamp() }));
    if (written === null) { lastWrite.delete(id); return 'off'; }
    return 'posted';
  } catch {
    lastWrite.delete(id); // 失敗したら次回はすぐ試せる。ルール更新前の permission-denied でも学習は止めない
    return 'failed';
  }
}

/**
 * 称号を手に入れたとき1件だけ書く（プロフィール公開の人だけ。同じ称号は二度書かない＝文書が既にあれば create が拒否される）。
 * ゲスト・プロフィール非公開なら何もしない。失敗しても学習は止めない。
 */
export async function publishTitle(badgeId: string, label: string): Promise<'posted' | 'off' | 'invalid' | 'failed'> {
  const user = auth.currentUser;
  if (!user || user.isAnonymous || !isSharing(user.uid)) return 'off';
  const ev = buildTitleEvent(label);
  if (!ev || !badgeId) return 'invalid';
  const id = titleEventId(user.uid, badgeId);
  if (lastWrite.has(id)) return 'failed';
  lastWrite.set(id, Date.now());
  try {
    const written = await runFeedWrite(user.uid, () => setDoc(doc(db, SOLVE_FEED, id), { uid: user.uid, nickname: resolveNickname(), kind: 'title', ...ev, at: serverTimestamp() }));
    if (written === null) { lastWrite.delete(id); return 'off'; }
    return 'posted';
  } catch {
    lastWrite.delete(id);
    return 'failed';
  }
}

const STUDY_KEY = 'solve_feed_study_v1_';
/** この端末がこの日に流した分数（"YYYYMMDD:分"）。日付が変わると読み捨てる＝毎日リセット */
function readPostedStudy(uid: string, day: string): number {
  try {
    const [d, m] = (safeLocalStorage()?.getItem(STUDY_KEY + uid) ?? '').split(':');
    return d === day ? Math.max(0, Number(m) || 0) : 0;
  } catch { return 0; }
}
function writePostedStudy(uid: string, day: string, min: number): void {
  try { safeLocalStorage()?.setItem(STUDY_KEY + uid, `${day}:${min}`); } catch { /* 保存できなくても次回また試すだけ */ }
}

/**
 * 今日の勉強時間が15分の区切り（15・30・45…分）を越えたら1件書く。1日1件を上書きし、日付が変わると新しい件＝毎日リセット。
 * todaySeconds は今日の学習時間（秒）。プロフィール非公開・ゲストなら何もしない。
 */
export async function publishStudyTime(todaySeconds: number, now = Date.now()): Promise<'posted' | 'off' | 'none' | 'failed'> {
  const user = auth.currentUser;
  if (!user || user.isAnonymous || !isSharing(user.uid)) return 'off';
  const day = dayKeyOf(now);
  const min = studyMilestone(todaySeconds, readPostedStudy(user.uid, day));
  if (min === null) return 'none';
  // 先に記録して二重送信を防ぐ（失敗したら戻して次の区切りまで待たずに再試行できるようにする）
  const before = readPostedStudy(user.uid, day);
  writePostedStudy(user.uid, day, min);
  try {
    const written = await runFeedWrite(user.uid, () => setDoc(doc(db, SOLVE_FEED, studyEventId(user.uid, day)), { uid: user.uid, nickname: resolveNickname(), kind: 'study', day, minutes: min, at: serverTimestamp() }));
    if (written === null) { writePostedStudy(user.uid, day, before); return 'off'; }
    return 'posted';
  } catch {
    writePostedStudy(user.uid, day, before);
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

/** 自分が流した分を500件ずつ、残りがなくなるまで消す。 */
export async function deleteMyFeed(uid: string): Promise<void> {
  while (true) {
    const snap = await getDocs(query(collection(db, SOLVE_FEED), where('uid', '==', uid), limit(500)));
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}

/** 新規投稿を即時停止し、進行中の書き込みを待ってから全投稿を削除する。 */
export async function disableMyFeedAndDelete(uid: string): Promise<void> {
  blockedFeedWriters.add(uid);
  while (activeFeedWrites.has(uid)) {
    await Promise.allSettled([...activeFeedWrites.get(uid)!]);
  }
  await deleteMyFeed(uid);
}

/** 1件だけ消す（使っていないが、将来「この投稿を消す」を付けるとき用に deleteDoc を通す口を残す） */
export async function deleteFeedEvent(id: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !id.startsWith(`${uid}_`)) return;
  await deleteDoc(doc(db, SOLVE_FEED, id));
}
