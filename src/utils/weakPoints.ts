/**
 * つまずきの分析（生徒の「苦手が多い単元」と、先生の「クラスのつまずき」）。
 * 材料は復習ノートの記録だけで、新しく集めるものはない。
 * 選んだ答え・問題文・正答は、ここから先の画面へ持ち出さない。
 */
import { isMastered, type ReviewItem } from './reviewList';
import { subjectOfChapterId } from '../data/subjects';

interface Counts {
  /** 習得していない小問の数（生徒の「苦手」タブと同じ数え方） */
  left: number;
  /** そのうち、まちがえたあと一度も正解し直していない小問の数 */
  open: number;
  /** 2回以上まちがえた小問の数 */
  repeated: number;
  wrongCount: number;
}
export interface Stumble extends Counts {
  chapterId: string;
  chapterTitle: string;
  questionId: string;
  questionIndex?: number;
}
export interface WeakUnit extends Counts { chapterId: string; chapterTitle: string }
export interface ClassStumble {
  key: string;
  chapterId: string;
  chapterTitle: string;
  questionIndex?: number;
  /** まだ直せていない生徒の数 */
  stuck: number;
  /** まちがえた生徒の数 */
  missed: number;
  wrongCount: number;
}

/** まちがえたあと、まだ正解し直していないか（lastResult の無い古い記録は box で判断する） */
export function isStillStuck(item: Pick<ReviewItem, 'box' | 'lastResult'>): boolean {
  if (isMastered(item)) return false;
  return item.lastResult === 'wrong' || (item.lastResult === undefined && !(item.box > 0));
}

/** 復習ノートの小問を、大問ごとにまとめる */
export function collectStumbles(items: readonly ReviewItem[]): Stumble[] {
  const map = new Map<string, Stumble>();
  for (const item of items) {
    if (!item?.chapterId) continue;
    const key = `${item.chapterId}::${item.questionId}`;
    let row = map.get(key);
    if (!row) {
      row = {
        chapterId: item.chapterId, chapterTitle: (item.chapterTitle || '').trim() || item.chapterId,
        questionId: item.questionId, questionIndex: item.questionIndex, left: 0, open: 0, repeated: 0, wrongCount: 0,
      };
      map.set(key, row);
    }
    const wrong = Number(item.wrongCount) || 0;
    row.wrongCount += wrong;
    if (wrong >= 2) row.repeated += 1;
    if (!isMastered(item)) row.left += 1;
    if (isStillStuck(item)) row.open += 1;
  }
  return [...map.values()];
}

/** 単元ごとにまとめ、苦手の多い順に返す（習得しきった単元は出さない） */
export function rankWeakUnits(stumbles: readonly Stumble[]): WeakUnit[] {
  const map = new Map<string, WeakUnit>();
  for (const s of stumbles) {
    const unit = map.get(s.chapterId) ?? { chapterId: s.chapterId, chapterTitle: s.chapterTitle, left: 0, open: 0, repeated: 0, wrongCount: 0 };
    unit.left += s.left;
    unit.open += s.open;
    unit.repeated += s.repeated;
    unit.wrongCount += s.wrongCount;
    map.set(s.chapterId, unit);
  }
  return [...map.values()]
    .filter((u) => u.left > 0)
    .sort((a, b) => b.left - a.left || b.open - a.open || b.wrongCount - a.wrongCount || a.chapterId.localeCompare(b.chapterId));
}

/** クラスの科目の分だけにする（先生には他の科目を見せない） */
export function stumblesOfSubject(stumbles: readonly Stumble[] | undefined, subject: string): Stumble[] {
  return (stumbles ?? []).filter((s) => subjectOfChapterId(s.chapterId) === subject);
}

/** クラス全体で、直せていない生徒が多い大問を上から返す */
export function aggregateClassStumbles(
  students: ReadonlyArray<{ stumbles?: readonly Stumble[] }>,
  subject: string,
  limit = 5,
): ClassStumble[] {
  const map = new Map<string, ClassStumble>();
  for (const student of students) {
    for (const s of stumblesOfSubject(student.stumbles, subject)) {
      const key = `${s.chapterId}::${s.questionId}`;
      const row = map.get(key) ?? { key, chapterId: s.chapterId, chapterTitle: s.chapterTitle, questionIndex: s.questionIndex, stuck: 0, missed: 0, wrongCount: 0 };
      row.missed += 1;
      if (s.open > 0) row.stuck += 1;
      row.wrongCount += s.wrongCount;
      map.set(key, row);
    }
  }
  return [...map.values()]
    .filter((r) => r.stuck > 0)
    .sort((a, b) => b.stuck - a.stuck || b.missed - a.missed || b.wrongCount - a.wrongCount || a.key.localeCompare(b.key))
    .slice(0, limit);
}
