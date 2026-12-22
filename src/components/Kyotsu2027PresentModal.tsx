import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Gift, FileText } from 'lucide-react';
import { KYOTSU_2027_PRINTS, KYOTSU_PRINT_APOLOGY } from '../data/kyotsu2027Prints';
import { KYOTSU_MOCK_PRINTS } from '../data/kyotsuMockPrints';
import './kyotsu-present.css';

/**
 * 「予想問題3年分」のプレゼント画面（ホームに重ねて出す）。
 *   ・出すのは、そのアカウントではじめてホームを開いたとき1回だけ（Home.tsx が印をつける）
 *   ・2回目以降は、お知らせ（UpdateNoticeModal）の「プレゼントをもう一度見る」から開く
 *   ・縦でも横でも1画面に収める（スクロールなし・文字12px以上・ボタン44px以上）
 */
const thumbOf = (id: string) => [...KYOTSU_2027_PRINTS, ...KYOTSU_MOCK_PRINTS].find((p) => p.id === id)?.thumb;
/** 1年分＝リーディングとリスニング。表紙はリーディングを代表で出す */
const YEARS = [
  { id: 'print_kyotsu2027_r', name: '2027予想' },
  { id: 'print_lr_kyotsu_r_1', name: '第1回' },
  { id: 'print_lr_kyotsu_r_2', name: '第2回' },
];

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
          <h2 id="kp-title">予想問題3年分プレゼント！</h2>
          <p>共通テスト 英語</p>
        </header>
        <ul className="kp-covers" aria-label="届いたPDF">
          {YEARS.map((y) => (
            <li key={y.id}>
              <img src={thumbOf(y.id)} alt={`${y.name}の表紙`} width={360} height={510} />
              <strong>{y.name}</strong>
              <small>R・L</small>
            </li>
          ))}
        </ul>
        <div className="kp-body">
          <p className="kp-lead">リーディングとリスニングを3回分ずつ、「マイPDF」に入れました。保存できます。</p>
          <p className="kp-apology" data-print-apology>{KYOTSU_PRINT_APOLOGY}</p>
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
