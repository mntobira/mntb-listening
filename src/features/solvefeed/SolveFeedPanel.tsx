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
import { Info, MessagesSquare, Trophy } from 'lucide-react';
import { auth } from '../../firebase';
import { displaySafeNickname } from '../safety/nicknameFilter';
import { useWithoutBlocked } from '../safety/useBlockedFilter';
import { deleteMyFeed, isSharing, loadFeedFriends, setSharing, subscribeSolveFeed } from './solveFeedClient';
import { timeAgoJa, type SolveEvent } from './solveFeedCore';
import './solve-feed.css';

const TICK_MS = 30_000;

export function SolveFeedPanel() {
  const uid = auth.currentUser?.uid ?? '';
  const [sharing, setShare] = useState(() => isSharing(uid));
  const [busy, setBusy] = useState(false);
  const [events, setEvents] = useState<SolveEvent[] | null>(null);
  const [friendUids, setFriendUids] = useState<string[] | null>(null);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || document.visibilityState !== 'hidden');
  const [now, setNow] = useState(() => Date.now());
  const endRef = useRef<HTMLDivElement>(null);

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
  }, [uid, key, visible]);

  // 「3分前」の表示だけ更新（通信はしない）
  useEffect(() => {
    if (!visible) return;
    const t = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(t);
  }, [visible]);

  const shown = useWithoutBlocked(events ?? []);
  // チャットは新しいものが下。増えたら下へ
  const ordered = useMemo(() => [...shown].reverse(), [shown]);
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: 'end' }); }, [ordered.length]);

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
      <span className="sf-title"><MessagesSquare size={18} aria-hidden="true" />フレンドの満点タイムライン</span>
      {sharing
        ? <button type="button" role="switch" aria-checked="true" className="sf-share-on" onClick={toggle} disabled={busy} data-sf-share>
            <span>満点を共有中</span><i aria-hidden="true">オフにする</i>
          </button>
        : <button type="button" role="switch" aria-checked="false" className="sf-share-off" onClick={toggle} disabled={busy} data-sf-share-off>
            共有オフ：あなたの満点は流れません ▶ オンにする
          </button>}
    </header>

    <ol className="sf-list" aria-live="polite" aria-label="満点の流れ">
      {events === null && !error && <li className="sf-note" role="status">読み込んでいます…</li>}
      {events !== null && ordered.length === 0 && <li className="sf-empty" role="status">
        <Trophy size={26} aria-hidden="true" />
        <p>まだ満点の記録はありません。</p>
        <small>回を全問正解で解き終えると、ここに流れます。フレンドを増やすともっとにぎやかに。</small>
      </li>}
      {ordered.map((e) => {
        const mine = e.uid === uid;
        const name = displaySafeNickname(e.nickname);
        return <li key={e.id} className="sf-row" data-mine={mine || undefined}>
          {!mine && <span className="sf-avatar" aria-hidden="true">{[...name][0] ?? '?'}</span>}
          <div className="sf-bubble">
            <p className="sf-name">{mine ? 'あなた' : name}</p>
            <p className="sf-what"><b>{e.unit}</b> <b>{e.round}</b> で満点！</p>
            <p className="sf-meta"><span className="sf-score">{e.correct}/{e.total} 全問正解</span><time dateTime={new Date(e.at).toISOString()}>{timeAgoJa(e.at, now)}</time></p>
          </div>
        </li>;
      })}
      <div ref={endRef} />
    </ol>

    {error && <p className="sf-error" role="alert">{error}</p>}
    <p className="sf-foot"><Info size={13} aria-hidden="true" />
      見えるのは自分とフレンドだけ。流れるのは「ニックネーム・単元・回・満点」だけで、点数以外の学習内容や連絡先は流れません。
    </p>
  </section>;
}
