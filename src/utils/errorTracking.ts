/**
 * アプリで起きた失敗を「使われ方の記録」の errors に数える（2026-12-26）。
 * 送るのは種類の名前だけ（エラー文・入力内容は送らない）。設定でオフにすると数えない（trackError 側）。
 */
import { trackError } from './analytics';
import { onReportedError } from './reportError';

const nameOf = (e: unknown): string => {
  const x = e as { code?: unknown; name?: unknown } | null | undefined;
  const v = typeof x?.code === 'string' && x.code ? x.code : typeof x?.name === 'string' ? x.name : 'unknown';
  return v.slice(0, 20);
};

/** 場所の名前。'機能.操作' の形はそのまま、文章で書かれた呼び出しは先頭の [機能名] だけ（無ければ app） */
const scopeOf = (scope: string): string =>
  /^[A-Za-z0-9._-]+$/.test(scope) ? scope : /^\[([A-Za-z0-9]+)\]/.exec(scope)?.[1] ?? 'app';

/** 「場所:種類名」。全体は40文字までなので、場所のほうを削って種類名を残す */
const codeOf = (scope: string, error: unknown): string => {
  const name = nameOf(error);
  return `${scopeOf(scope).slice(0, 39 - name.length)}:${name}`;
};

export function installErrorTracking(): () => void {
  const off = onReportedError((scope, error) => trackError(codeOf(scope, error)));
  if (typeof window === 'undefined') return off;
  // 中身の無い error（ResizeObserver の通知・外部スクリプト）は不具合ではないので数えない
  const onError = (e: ErrorEvent) => { if (e.error) trackError(codeOf('js', e.error)); };
  const onReject = (e: PromiseRejectionEvent) => trackError(codeOf('promise', e.reason));
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onReject);
  return () => {
    off();
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onReject);
  };
}
