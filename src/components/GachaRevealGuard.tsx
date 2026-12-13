import React from 'react';

interface GuardProps {
  children: React.ReactNode;
  /** 演出で例外が出たとき、演出を捨てて結果画面へ進む */
  onFail: () => void;
}

/**
 * ガチャ確定演出専用のエラーバウンダリ（2026-12-13）。
 * 演出は見た目だけで、抽選と保存は演出の前に終わっている。
 * だから演出の描画で例外が出ても、エラー画面ではなく「そのまま結果画面へ」進めるのが正しい。
 */
export class GachaRevealGuard extends React.Component<GuardProps, { failed: boolean }> {
  declare readonly props: GuardProps;
  declare setState: (state: { failed: boolean }) => void;

  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[GachaRevealGuard] 演出を中止して結果へ進みます', error, info);
    // 描画中に親の state を変えないよう、次のタスクで進める
    setTimeout(() => this.props.onFail(), 0);
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}
