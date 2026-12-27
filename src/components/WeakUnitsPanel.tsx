import { ChevronDown, Target } from 'lucide-react';
import type { ReviewItem } from '../utils/reviewList';
import { collectStumbles, rankWeakUnits } from '../utils/weakPoints';

/** 復習ノート「苦手」の上に出す、単元ごとのまとめ（閉じた状態でいちばん多い単元が分かる） */
export function WeakUnitsPanel({ items }: { items: ReviewItem[] }) {
  const units = rankWeakUnits(collectStumbles(items));
  if (units.length === 0) return null;
  return (
    <details className="rn-chart rn-units" data-weak-units>
      <summary>
        <Target size={16} aria-hidden="true" />
        <span>苦手が多い単元：{units[0]!.chapterTitle}（{units[0]!.left}問）</span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <ul>
        {units.slice(0, 5).map((u) => (
          <li key={u.chapterId}>
            <strong>{u.chapterTitle}</strong>
            <span>
              苦手 {u.left}問
              {u.open > 0 && `・まだ直せていない ${u.open}問`}
              {u.repeated > 0 && `・2回以上ミス ${u.repeated}問`}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
