import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Gift, FileText } from 'lucide-react';
import { KYOTSU_2027_PRINTS } from '../data/kyotsu2027Prints';
import './kyotsu-present.css';

/**
 * 2027年1月 共通テスト「完全予想問題」のプレゼント画面（ホームに重ねて出す）。
 *   ・出すのは、そのアカウントではじめてホームを開いたとき1回だけ（Home.tsx が印をつける）
 *   ・2回目以降は、お知らせ（UpdateNoticeModal）の「プレゼントをもう一度見る」から開く
 *   ・縦でも横でも1画面に収める（スクロールなし・文字12px以上・ボタン44px以上）
 */
const CAPTIONS: Record<string, { name: string; note: string }> = {
  print_kyotsu2027_r: { name: '英語リーディング', note: '80分・100点' },
  print_kyotsu2027_l: { name: '英語リスニング', note: 'スクリプト・全訳つき' },
};

export function Kyotsu2027PresentModal({ onClose, onOpenPdf }: { onClose: () => void; onOpenPdf?: () => void }) {
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    primary.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className="kp-backdrop" onClick={onClose} data-kyotsu-present>
      <section className="kp-card" role="dialog" aria-modal="true" aria-labelledby="kp-title" onClick={(e) => e.stopPropagation()}>
        <header className="kp-head">
          <span className="kp-gift" aria-hidden="true"><Gift size={22} /></span>
          <h2 id="kp-title">プレゼントが届きました！</h2>
          <p>2027年1月 共通テスト「完全予想問題」</p>
        </header>
        <ul className="kp-covers" aria-label="届いたPDF">
          {KYOTSU_2027_PRINTS.map((p) => (
            <li key={p.id}>
              <img src={p.thumb} alt={`${CAPTIONS[p.id]?.name ?? p.label}の表紙`} width={360} height={510} />
              <strong>{CAPTIONS[p.id]?.name}</strong>
              <small>{CAPTIONS[p.id]?.note}</small>
            </li>
          ))}
        </ul>
        <div className="kp-body">
          <p className="kp-lead">リーディングとリスニングを1回分ずつ、「マイPDF」に入れました。印刷・保存もできます。</p>
          <p className="kp-note">書き下ろしのオリジナル問題です（過去問ではなく、的中を保証するものではありません）。</p>
          <div className="kp-actions">
            {onOpenPdf && <button ref={primary} type="button" className="kp-primary" onClick={onOpenPdf}><FileText size={18} aria-hidden="true" />マイPDFで見る</button>}
            <button ref={onOpenPdf ? undefined : primary} type="button" className="kp-secondary" onClick={onClose}>あとで見る</button>
          </div>
          <p className="kp-hint">もう一度見たいときは、ホームの 🔔お知らせ から開けます。</p>
        </div>
      </section>
    </div>,
    document.body,
  );
}
