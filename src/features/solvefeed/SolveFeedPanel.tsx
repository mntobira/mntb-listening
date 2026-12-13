/**
 * タイムライン（設定の「クラス」の代わり・2026-12-11）。
 * フレンドが「どの回で満点を取ったか」をオープンチャットのように流す。読むだけ（自由な書き込み・返信は無い）。
 *
 * ■ Firebase を使いすぎない
 *   ・読む … この画面を開いている間だけ、新しい順の20件を購読（アプリが裏に回ったら止める）。フレンド一覧は開いたとき1回。
 *   ・書く … 満点で解き終えたときだけ（quizNavigationActions から）。この画面では「共有のオン・オフ」しか書かない。
 * ■ 共有は初期オフ。オフのあいだは赤いボタンで知らせる（満点が流れない）。オフにすると流した分を消す。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Info, MessagesSquare, Medal, Trophy } from 'lucide-react';
import { auth } from '../../firebase';
import { displaySafeNickname } from '../safety/nicknameFilter';
import { useWithoutBlocked } from '../safety/useBlockedFilter';
import { deleteMyFeed, isSharing, loadFeedFriends, setSharing, subscribeSolveFeed } from './solveFeedClient';
import { dayKeyOf, isFeedEventShown, minutesLabelJa, timeAgoJa, type SolveEvent } from './solveFeedCore';
import './solve-feed.css';

const TICK_MS = 30_000;

export function SolveFeedPanel({ onOpenFriends }: { onOpenFriends?: () => void } = {}) {
  const uid = auth.currentUser?.uid ?? '';
  const [sharing, setShare] = useState(() => isSharing(uid));
  const [busy, setBusy] = useState(false);
  const [events, setEvents] = useState<SolveEvent[] | null>(null);
  const [friendUids, setFriendUids] = useState<string[] | null>(null);
  const [error, setError] = useState('');
  /** 読み込みに失敗したあと「もう一度」を押すたびに増やして、購読をやり直す */
  const [retryNo, setRetryNo] = useState(0);
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || document.visibilityState !== 'hidden');
  const [now, setNow] = useState(() => Date.now());
  const listRef = useRef<HTMLOListElement>(null);

  // フレンド一覧は開いたとき1回だけ読む
  useEffect(() => {
    let alive = true;
    if (!uid) return;
    void loadFeedFriends().then((list) => { if (alive) setFriendUids(list.map((f) => f.uid)); });
    return () => { alive = false; };
  }, [uid]);

  // 裏に回ったら購読を止める（読み取りを減らす）
  useEffect(() => {
    const on = () => setVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  // 流れの購読（画面を開いている間だけ）
  const key = friendUids ? friendUids.join(',') : null;
  useEffect(() => {
    if (!uid || key === null || !visible) return;
    setError('');
    return subscribeSolveFeed([uid, ...(key ? key.split(',') : [])], (list) => { setEvents(list); setNow(Date.now()); }, (e) => setError(e.message));
  }, [uid, key, visible, retryNo]);

  // 「3分前」の表示だけ更新（通信はしない）
  useEffect(() => {
    if (!visible) return;
    const t = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(t);
  }, [visible]);

  // 勉強時間は「今日」の分だけ出す（日付が変わると昨日の分は消える＝毎日リセット）
  const todayKey = dayKeyOf(now);
  const visibleEvents = useMemo(() => (events ?? []).filter((e) => isFeedEventShown(e, todayKey)), [events, todayKey]);
  const shown = useWithoutBlocked(visibleEvents);
  // チャットは新しいものが下。増えたら下へ
  const ordered = useMemo(() => [...shown].reverse(), [shown]);
  // 一覧の中だけを下へ（要素を画面内に出す API は設定画面全体まで動かすことがあるので使わない）
  useEffect(() => { const el = listRef.current; if (el) el.scrollTop = el.scrollHeight; }, [ordered.length]);

  const toggle = async () => {
    if (!uid || busy) return;
    const next = !sharing;
    setBusy(true);
    setSharing(uid, next);
    setShare(next);
    try {
      // オフにしたら、流した分も消す（フレンドから見えなくなる）
      if (!next) await deleteMyFeed(uid);
      setError('');
    } catch { setError('流した分を消せませんでした。通信のよい所でもう一度オフにしてください。'); }
    finally { setBusy(false); }
  };

  return <section className="sf-panel" aria-label="タイムライン" data-solve-feed>
    <header className="sf-head">
      <span className="sf-title"><MessagesSquare size={18} aria-hidden="true" />フレンドのタイムライン</span>
      {sharing
        ? <button type="button" role="switch" aria-checked="true" className="sf-share-on" onClick={toggle} disabled={busy} data-sf-share>
            <span>共有中（満点・称号・勉強時間）</span><i aria-hidden="true">オフにする</i>
          </button>
        : <button type="button" role="switch" aria-checked="false" className="sf-share-off" onClick={toggle} disabled={busy} data-sf-share-off>
            共有オフ：流れません ▶ オンにする
          </button>}
    </header>

    <ol ref={listRef} className="sf-list" aria-live="polite" aria-relevant="additions" aria-label="フレンドの流れ">
      {events === null && !error && <li className="sf-note" role="status">読み込んでいます…</li>}
      {events !== null && ordered.length === 0 && <li className="sf-empty" role="status">
        <Trophy size={26} aria-hidden="true" />
        {friendUids !== null && friendUids.length === 0
          ? <>
              <p>まだフレンドがいません。</p>
              <small>フレンドを追加すると、おたがいの満点がここに流れます。</small>
              {onOpenFriends && <button type="button" className="sf-btn" onClick={onOpenFriends} data-sf-to-friends>フレンドを追加する</button>}
            </>
          : <>
              <p>まだ流れはありません。</p>
              <small>満点・称号・15分ごとの勉強時間が、ここに流れます。</small>
            </>}
      </li>}
      {ordered.map((e) => {
        const mine = e.uid === uid;
        const name = displaySafeNickname(e.nickname);
        return <li key={e.id} className="sf-row" data-mine={mine || undefined}>
          {!mine && <span className="sf-avatar" aria-hidden="true">{[...name][0] ?? '?'}</span>}
          <div className="sf-bubble" data-kind={e.kind}>
            <p className="sf-name">{mine ? 'あなた' : name}</p>
            {e.kind === 'title' && <p className="sf-what"><Medal size={15} aria-hidden="true" className="sf-ico" /><b>「{e.label}」</b>の称号を手に入れました！</p>}
            {e.kind === 'study' && <p className="sf-what"><Clock size={15} aria-hidden="true" className="sf-ico" />{mine ? 'あなた' : name}が今日、<b>{minutesLabelJa(e.minutes ?? 0)}</b>勉強しました！</p>}
            {e.kind === 'perfect' && <p className="sf-what"><b>{e.unit}</b> <b>{e.round}</b> で満点！</p>}
            <p className="sf-meta">
              {e.kind === 'perfect' ? <span className="sf-score">{e.correct}/{e.total} 全問正解</span> : <span className="sf-score sf-score-sub">{e.kind === 'title' ? '称号' : '今日の勉強'}</span>}
              <time dateTime={new Date(e.at).toISOString()}>{timeAgoJa(e.at, now)}</time>
            </p>
          </div>
        </li>;
      })}
    </ol>

    {error && <div className="sf-error" role="alert">
      <p>{error}</p>
      <button type="button" className="sf-btn" onClick={() => { setError(''); setEvents(null); setRetryNo((n) => n + 1); }} data-sf-retry>もう一度読み込む</button>
    </div>}
    <p className="sf-foot"><Info size={13} aria-hidden="true" />
      <span>見えるのは自分とフレンドだけ。流れるのは名前・満点の回・称号・今日の勉強時間だけです（勉強時間は毎日リセット）。</span>
    </p>
  </section>;
}
