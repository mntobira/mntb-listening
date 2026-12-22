/**
 * 選択肢の和訳（2026-12-21 ご要望「解説に選択肢の日本語訳も書いて欲しい」）。
 *   public/data/listeningChoiceTranslations.json：{ 英語の選択肢: 日本語訳 }（1,157件・手作業で訳したもの）
 *   初回だけ fetch し、以後はメモリから引く。
 */
let cache: Promise<Record<string, string>> | null = null;
let loaded: Record<string, string> | null = null;

export function loadChoiceTranslations(): Promise<Record<string, string>> {
  if (!cache) {
    cache = (typeof fetch === 'function' ? fetch('/data/listeningChoiceTranslations.json') : Promise.reject(new Error('no fetch')))
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Record<string, string>>; })
      .then((d) => { loaded = d; return d; })
      .catch(() => { cache = null; return {}; });
  }
  return cache;
}

const norm = (s: string) => String(s || '').replace(/\s+/g, ' ').trim();

/** 辞書から和訳を引く（英語が日本語・空・辞書に無い場合は空文字） */
export function lookupChoiceJa(dict: Record<string, string> | null | undefined, english: string | undefined | null): string {
  const key = norm(english || '');
  if (!key || !dict || /[\u3040-\u30ff\u4e00-\u9fff]/.test(key)) return '';
  return dict[key] ?? '';
}

export function getLoadedChoiceTranslations(): Record<string, string> | null { return loaded; }
