import { useEffect } from 'react';
import { AD_CONFIG } from './adConfig';
import { useAdFree } from './adFree';
import { showNativeBottomBanner, hideNativeBottomBanner } from '../utils/adService';
import './ads.css';

/**
 * iOS のネイティブバナーと、その予約枠を管理する。Web は予約枠のみ。
 * Android と非表示対象の画面では、バナーの非表示・削除を要求し、予約枠を空けない。
 */
export function AdBannerSlot({ screen }: { screen: string }) {
  const { enabled, position, height, hiddenOn } = AD_CONFIG.banner;
  // 2026-11-04：塾クラスの生徒は広告なし（場所の余白も空けない）。adFree.ts
  const adFree = useAdFree();
  const show = enabled && !adFree && !hiddenOn.includes(screen);
  const top = show && (position === 'top' || position === 'both');
  const bottom = show && (position === 'bottom' || position === 'both');

  useEffect(() => {
    const root = document.documentElement.style;
    if (show && bottom) {
      root.setProperty('--ad-bottom-h', `${height}px`);
      root.setProperty('--ad-gap', '10px');
      document.documentElement.setAttribute('data-ad-banner', 'true');
      window.dispatchEvent(new Event('resize'));

      const navEl = document.querySelector('.app-bottom-nav');
      const safeBottom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--app-safe-bottom')) || 0;
      const navPureHeight = navEl ? Math.round(navEl.getBoundingClientRect().height - safeBottom) : 72;
      const margin = navPureHeight >= 40 && navPureHeight <= 140 ? navPureHeight : 72;

      // 広告SDKの失敗（未設定・在庫なし）でも予約枠は維持して学習を続ける
      showNativeBottomBanner(margin).catch(() => {});
    } else {
      root.setProperty('--ad-bottom-h', '0px');
      root.setProperty('--ad-gap', '0px');
      document.documentElement.setAttribute('data-ad-banner', 'false');
      window.dispatchEvent(new Event('resize'));
      hideNativeBottomBanner().catch(() => {}); // 消せなくても枠の高さは 0 に戻してある
    }

    if (top) {
      root.setProperty('--ad-top-h', `${height}px`);
    } else {
      root.setProperty('--ad-top-h', '0px');
    }

    return () => {
      root.setProperty('--ad-top-h', '0px');
      root.setProperty('--ad-bottom-h', '0px');
      root.setProperty('--ad-gap', '0px');
      document.documentElement.setAttribute('data-ad-banner', 'false');
      window.dispatchEvent(new Event('resize'));
      hideNativeBottomBanner().catch(() => {}); // 消せなくても枠の高さは 0 に戻してある
    };
  }, [show, top, bottom, height]);

  if (!show) return null;

  return (
    <>
      {top && <div className="ad-banner-slot is-top" aria-hidden="true" data-ad-slot="top" />}
      {bottom && <div className="ad-banner-slot is-bottom" aria-hidden="true" data-ad-slot="bottom" />}
    </>
  );
}
