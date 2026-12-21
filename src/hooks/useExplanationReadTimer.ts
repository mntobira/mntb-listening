/**
 * 解説を開いている間の秒数を数える（解き方の記録・匿名）。
 * active が true になった時点から、false になる／画面を離れるまでを1回として solveStats に渡す。
 * 裏に回っていた時間は含めない（visibilitychange で止める）。
 */
import { useEffect } from 'react';
import { recordExplanationRead } from '../utils/solveStats';

export function useExplanationReadTimer(active: boolean, format: string): void {
  useEffect(() => {
    if (!active) return;
    let since: number | null = document.visibilityState === 'hidden' ? null : Date.now();
    let total = 0;
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        if (since !== null) { total += Date.now() - since; since = null; }
      } else if (since === null) since = Date.now();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (since !== null) total += Date.now() - since;
      try { recordExplanationRead(format, total / 1000); } catch { /* 数えられなくても学習は止めない */ }
    };
  }, [active, format]);
}
