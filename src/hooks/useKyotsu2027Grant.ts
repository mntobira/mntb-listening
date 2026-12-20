import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { grantKyotsu2027 } from '../battle/data/growthStore';

/**
 * 2027年1月 共通テスト 完全予想問題（英語リーディング・リスニング）を、アプリを開いた全員に配る。
 *   ・起動画面を抜けたあと、ログインの状態がわかった時点で1回（ログイン・ログアウトで人が変わったらその人にも）
 *   ・配るのはマイPDFへの追加だけ。受け取り済みの印は同期で端末をまたいで共有されるので、二重には配られない
 *   ・知らせるのはホームのプレゼント画面（components/Kyotsu2027PresentModal.tsx）。ここでは配るだけ
 */
export function useKyotsu2027Grant(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const run = () => {
      const uid = auth.currentUser?.uid || 'guest';
      if (alive) void grantKyotsu2027(uid);
    };
    const off = onAuthStateChanged(auth, run);
    return () => { alive = false; off(); };
  }, [enabled]);
}
