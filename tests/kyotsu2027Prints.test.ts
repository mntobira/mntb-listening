import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const user = vi.hoisted(() => ({ currentUser: { uid: 'k27-user' } as { uid: string } | null }));
vi.mock('../src/firebase', () => ({ auth: user, db: null }));
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { KYOTSU_2027_GRANT_RECEIPT, KYOTSU_2027_IDS, KYOTSU_2027_PRINTS, KYOTSU_PRESENT_IDS, KYOTSU_PRINT_APOLOGY } from '../src/data/kyotsu2027Prints';
import { KYOTSU_MOCK_PRINTS } from '../src/data/kyotsuMockPrints';
import { gachaItems, gachaItemsByRarity } from '../src/battle/core/arenaEconomy';
import { ITEMS, emptyProgress, itemById, printOf, shopPriceOf } from '../src/battle/core/growth';
import { printShelfOf } from '../src/battle/core/printShelves';
import { readFileSync } from 'node:fs';
import { UPDATE_NOTICES } from '../src/data/updateNotices';
import { GROWTH_STORAGE_PREFIX, cachedGrowth, grantKyotsu2027, kyotsu2027PresentDue, markKyotsu2027PresentSeen } from '../src/battle/data/growthStore';

const pdfPages = (file: string): number | null => {
  try {
    const out = execFileSync('pdfinfo', [`public${file}`], { encoding: 'utf8' });
    return Number(/Pages:\s+(\d+)/.exec(out)?.[1]);
  } catch { return null; }
};

describe('2027年1月 共通テスト 完全予想問題（全員配布）', () => {
  it('台帳のファイル・サムネイル・サイズ・ページ数が実物と合う', () => {
    expect(KYOTSU_2027_PRINTS.map(p => p.id)).toEqual(['print_kyotsu2027_r', 'print_kyotsu2027_l']);
    for (const p of KYOTSU_2027_PRINTS) {
      expect(existsSync(`public${p.file}`), p.id).toBe(true);
      expect(existsSync(`public${p.thumb}`), p.id).toBe(true);
      expect(Math.abs(statSync(`public${p.file}`).size / 1024 - p.kb), p.id).toBeLessThan(2);
      const pages = pdfPages(p.file);
      if (pages !== null) expect(pages, p.id).toBe(p.pages);
    }
  });
  it('マイPDFに出る（print の ItemDef・printOf で引ける）が、ガチャ・ショップには出ない', () => {
    for (const p of KYOTSU_2027_PRINTS) {
      const item = itemById(p.id)!;
      expect(item.kind).toBe('print');
      expect(item.gacha).toBeFalsy();
      expect(printOf(p.id)?.file).toBe(p.file);
      expect(shopPriceOf(item)).toBeNull();
      expect(gachaItems().some(i => i.id === p.id)).toBe(false);
      expect(Object.values(gachaItemsByRarity()).flat().some(i => i.id === p.id)).toBe(false);
      expect(printShelfOf(p)).toBe('kyotsu');
    }
    expect(KYOTSU_MOCK_PRINTS.length).toBe(10); // 既存の LR 10 種は増やさない
    expect(ITEMS.filter(i => i.kind === 'print' && KYOTSU_2027_IDS.includes(i.id)).length).toBe(2);
  });
});

describe('配布（grantKyotsu2027）', () => {
  const UID = 'k27-user';
  const storage = new Map<string, string>();
  const seed = (coins = 120) => storage.set(GROWTH_STORAGE_PREFIX + UID, JSON.stringify({ version: 1, progress: { ...emptyProgress(UID), coins }, receipts: [], day: '' }));
  beforeEach(() => {
    storage.clear();
    user.currentUser = { uid: UID };
    vi.stubGlobal('localStorage', { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => storage.set(k, v), removeItem: (k: string) => storage.delete(k) });
    seed();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('1回目で6冊（3年分）がマイPDFに入り、2回目以降は何も起きない', async () => {
    expect(KYOTSU_PRESENT_IDS.length).toBe(6);
    expect(await grantKyotsu2027(UID)).toBe(true);
    for (const id of KYOTSU_PRESENT_IDS) expect(cachedGrowth()!.owned).toContain(id);
    expect(await grantKyotsu2027(UID)).toBe(false);
    expect(cachedGrowth()!.owned.filter(id => KYOTSU_PRESENT_IDS.includes(id)).length).toBe(6);
  });
  it('配布の印は1つだけで、コインは増えない', async () => {
    await grantKyotsu2027(UID);
    await grantKyotsu2027(UID);
    expect(cachedGrowth()!.coins).toBe(120);
    const raw = storage.get(GROWTH_STORAGE_PREFIX + UID)!;
    expect(raw.split(KYOTSU_2027_GRANT_RECEIPT).length - 1).toBe(1);
  });
  it('持ちものに先に入っていても重複しない（同期で先に届いた場合）', async () => {
    storage.set(GROWTH_STORAGE_PREFIX + UID, JSON.stringify({ version: 1, progress: { ...emptyProgress(UID), owned: [KYOTSU_2027_IDS[0]] }, receipts: [], day: '' }));
    expect(await grantKyotsu2027(UID)).toBe(true);
    expect(cachedGrowth()!.owned.filter(id => id === KYOTSU_2027_IDS[0]).length).toBe(1);
    expect(cachedGrowth()!.owned).toContain(KYOTSU_2027_IDS[1]);
  });
  it('別のアカウントを見ている間は配らない（人違いを防ぐ）', async () => {
    expect(await grantKyotsu2027('someone-else')).toBe(false);
    expect(cachedGrowth()!.owned).not.toContain(KYOTSU_2027_IDS[0]);
  });
  it('壊れた保存データは上書きしない', async () => {
    storage.set(GROWTH_STORAGE_PREFIX + UID, '{broken');
    expect(await grantKyotsu2027(UID)).toBe(false);
    expect(storage.get(GROWTH_STORAGE_PREFIX + UID)).toBe('{broken');
  });
});

describe('ホームのプレゼント画面（初回だけ・2回目以降はお知らせから）', () => {
  const UID = 'k27-user';
  const storage = new Map<string, string>();
  beforeEach(() => {
    storage.clear();
    user.currentUser = { uid: UID };
    vi.stubGlobal('localStorage', { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => storage.set(k, v), removeItem: (k: string) => storage.delete(k) });
    storage.set(GROWTH_STORAGE_PREFIX + UID, JSON.stringify({ version: 1, progress: emptyProgress(UID), receipts: [], day: '' }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('配布前は出さない → 配布後に1回だけ出す → 印をつけたら二度と自動では出ない', async () => {
    expect(kyotsu2027PresentDue()).toBe(false);
    await grantKyotsu2027(UID);
    expect(kyotsu2027PresentDue()).toBe(true);
    expect(await markKyotsu2027PresentSeen(UID)).toBe(true);
    expect(kyotsu2027PresentDue()).toBe(false);
    expect(await markKyotsu2027PresentSeen(UID)).toBe(false);
    await grantKyotsu2027(UID);
    expect(kyotsu2027PresentDue()).toBe(false);
  });
  it('壊れた保存データのときは出さない', () => {
    storage.set(GROWTH_STORAGE_PREFIX + UID, '{broken');
    expect(kyotsu2027PresentDue()).toBe(false);
  });
  it('お知らせに「もう一度見る」ボタンの印がある／ホームとお知らせ画面に配線されている', () => {
    expect(UPDATE_NOTICES.find(n => n.action === 'present_kyotsu2027')?.id).toBe('2026-12-22-01');
    expect(UPDATE_NOTICES[0].items).toContain(KYOTSU_PRINT_APOLOGY);
    const home = readFileSync('src/components/Home.tsx', 'utf8');
    expect(home).toContain('kyotsu2027PresentDue()');
    expect(home).toContain('markKyotsu2027PresentSeen()');
    expect(home).toContain("onGrowth('prints-kyotsu')");
    expect(readFileSync('src/components/UpdateNoticeModal.tsx', 'utf8')).toContain('data-notice-action="present_kyotsu2027"');
  });
});
