/**
 * 計測の版（2026-12-26）。使われ方・解き方の記録の「数え方」を直したので、直す前の記録と区別する。
 * Firestore ルールは項目を固定しているため、新しい項目は増やさず appVersion の末尾に付ける。
 *
 * 直す前（印の無い記録）の問題：
 *   ・利用時間／画面の滞在：裏にいた時間まで入っていた。日付は前回閉じた日になることがあった
 *   ・形式ごとの1問の秒数・時間切れ：1回の採点を「1問」と数えていた（1ページに何問もある形式は長く出る）
 *   ・完走：読解以外は「最後まで解いた」を数えていなかった（完走率が 0% に見える）
 *   ・問題ごとの秒数（qt）は小問の数で割っているので、そのまま使える
 */
/** 集計の行のうち、ここで使う項目だけ（集計側の型を import すると読み込みが循環する） */
interface Row { at?: number; appVersion?: string; day: string }

export const MEASURE_REV = '+m2';

export function measuredVersion(raw: unknown): string {
  return `${String(raw || 'dev').slice(0, 40 - MEASURE_REV.length)}${MEASURE_REV}`;
}

export const isCurrentMeasure = (appVersion: string | undefined): boolean => Boolean(appVersion?.endsWith(MEASURE_REV));

const pad = (v: number) => String(v).padStart(2, '0');
/** 送信時刻（createdAt）の日付。直す前の day は当てにならないので、こちらを使う */
const dayOfSend = (at: number | undefined, fallback: string): string => {
  if (!at) return fallback;
  const d = new Date(at);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** 直す前の記録から、間違っている値だけを外す（回数・正答数などはそのまま使う） */
export function sanitizeUsageRow<T extends Row & { durationSec?: number; screenSec?: Record<string, number> }>(r: T): T {
  if (isCurrentMeasure(r.appVersion)) return r;
  return { ...r, day: dayOfSend(r.at, r.day), durationSec: undefined, screenSec: {} };
}

export function sanitizeSolveRow<T extends Row & { m?: Record<string, number> }>(r: T): T {
  if (isCurrentMeasure(r.appVersion)) return r;
  const src = r.m || {};
  const m = Object.fromEntries(Object.entries(src).filter(([k]) => {
    const timed = /^(?:t|p|to):(.+)$/.exec(k);
    // 形式ごとの秒数は、1回の採点がすべて小問1つだった（採点回数＝解答数）ときだけ正しい
    if (timed) return src[`p:${timed[1]}`] === src[`a:${timed[1]}`];
    return !/^(qo|qd|qq):/.test(k) || k.endsWith(':reading_comp');
  }));
  return { ...r, day: dayOfSend(r.at, r.day), m };
}
