/**
 * 称号（バッジ）を手に入れた瞬間に、タイムラインへ1件流す（共有オンの人だけ）。
 * growthStore は「この端末で書いたとき」だけ知らせるので、別端末からの同期では流れない（二重にならない）。
 * Firebase は称号1つにつき1回の書き込みだけ。失敗しても学習・ごほうびは止めない。
 */
import { useEffect } from 'react';
import { logRejection } from '../../utils/reportError';

export function useTitleFeed(): void {
  useEffect(() => {
    let off = () => {};
    let dead = false;
    void Promise.all([import('../../battle/data/growthStore'), import('../../battle/core/growthBadges'), import('./solveFeedClient')])
      .then(([store, badges, feed]) => {
        if (dead) return;
        off = store.subscribeNewBadges((id) => {
          const def = badges.badgeById(id);
          if (def) void feed.publishTitle(id, def.label).catch(logRejection('solveFeed.title'));
        });
      })
      .catch(logRejection('solveFeed.titleInit'));
    return () => { dead = true; off(); };
  }, []);
}
