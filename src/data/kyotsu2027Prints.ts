/**
 * 2027年1月 共通テスト 英語「完全予想問題」（リーディング・リスニング 各1回分）。
 *   アプリを開いた全員に1回だけ配る特別プリント（ガチャには出ない・ショップでも売らない）。
 *   書き下ろしのオリジナル問題（過去問ではない）。2026年1月本試験の出題形式を研究して作った予想で、的中を保証するものではない。
 *
 * PDF は scripts/gacha-prints/kyotsu_mock/build_2027.py で作る。pages / kb は .tmpwork/kyotsu-2027.json の値を写す
 * （tests/kyotsu2027Prints.test.ts が実物と照合する）。
 */
import type { GachaPrintDef } from './gachaPrints.generated';
import { KYOTSU_FREE_FULL_IDS } from './kyotsuMockPrints';

/**
 * 配布済みの印（growthStore の receipts に入る）。名前を変えると全員にもう一度配られる。
 * 2026-12-22「予想問題3年分」（2027予想＋第1回＋第2回）に増やしたので、受け取り済みの人にも届くよう名前を替えた。
 */
export const KYOTSU_2027_GRANT_RECEIPT = 'grant:kyotsu-3years';
/** ホームのプレゼント画面を見せた印（端末をまたいで共有される） */
export const KYOTSU_2027_PRESENT_SEEN_RECEIPT = 'present:kyotsu-3years';
/** 配布する PDF の印刷についてのお断り（2026-12-22 ご指定の文） */
export const KYOTSU_PRINT_APOLOGY = '印刷だけできないどうしても。ごめん。';

export const KYOTSU_2027_PRINTS: readonly GachaPrintDef[] = [
  {
    id: 'print_kyotsu2027_r',
    label: '【2027年1月 共通テスト 完全予想問題】英語リーディング（80分・100点）',
    subject: 'english_reading',
    category: '演習プリント',
    file: '/prints/print_kyotsu2027_r.pdf',
    thumb: '/prints/thumbs/print_kyotsu2027_r.webp',
    pages: 36,
    kb: 2376,
  },
  {
    id: 'print_kyotsu2027_l',
    label: '【2027年1月 共通テスト 完全予想問題】英語リスニング（スクリプト・全訳つき）',
    subject: 'english_listening',
    category: '演習プリント',
    file: '/prints/print_kyotsu2027_l.pdf',
    thumb: '/prints/thumbs/print_kyotsu2027_l.webp',
    pages: 34,
    kb: 1887,
  },
];

export const KYOTSU_2027_IDS: readonly string[] = KYOTSU_2027_PRINTS.map((p) => p.id);
/** 全員に配る6冊：2027年の予想＋全文公開の第1回・第2回（リーディング・リスニング） */
export const KYOTSU_PRESENT_IDS: readonly string[] = [...KYOTSU_2027_IDS, ...KYOTSU_FREE_FULL_IDS];
