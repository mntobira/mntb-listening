import { useMemo } from 'react';
import './quiz-compact.css';
import type { ListeningAudioTrack } from '../data/englishListeningQ1AProblems';
import { ListeningPlayerInline } from './quiz/ListeningPlayerInline';
import { ListeningPlayerPanel } from './quiz/ListeningPlayerPanel';
import { listeningPlayerTheme } from './quiz/ListeningPlayerControls';
import { useListeningPlayback } from './useListeningPlayback';

export { ListeningEvidenceScript } from './ListeningEvidenceScript';

/** Quiz と解説で共有する音源プレーヤー。演習中はスクリプトを見せない。 */
export interface ListeningAudioPlayerProps {
  /** 再生対象のトラック一覧（問1〜問4） */
  tracks: ListeningAudioTrack[];
  /** 解答前（音のみ）／復習（スクリプトつき） */
  mode?: 'practice' | 'review';
  /** 配色モード。Quiz の明るいペイン／Explanation の暗いペインに合わせる */
  tone?: 'light' | 'dark';
  /** パネル見出し。省略時は mode に応じた既定値 */
  title?: string;
  /** 本番の読み上げ回数（2回読みなら「2回続けて再生」を出す） */
  readCount?: 1 | 2;
  /**
   * 特定の問だけを対象にする場合の subId。
   * Explanation で「この問の音源だけ」を出したいときに使う。
   */
  focusSubId?: string;
  /**
   * 表示バリアント。
   *   'panel'  … 既定。見出し＋速度切替つきのパネル（問題文ペイン上部に置く形）
   *   'inline' … 見出しを省き、再生ボタンだけを縦に細く並べる。
   *              「1問とその再生ボタンを横に並べる」ため、解答カードの左側に
   *              差し込む用途。focusSubId と併用して1問ぶんだけを出す。
   */
  variant?: 'panel' | 'inline';
  /** inline のボタン配置。horizontal は問題文の音源帯、vertical は解答カードの横。 */
  orientation?: 'vertical' | 'horizontal';
  /** パネルを、再生とスクリプトに絞った省スペースの表示にする。 */
  compact?: boolean;
  /** 復習スクリプトを最初から表示し、開閉ボタンは出さない。 */
  alwaysOpenScript?: boolean;
  /** 演習中は最後まで聞いたトラックを再生できない（途中停止・復習は対象外）。 */
  playOnce?: boolean;
  /** 追加クラス（余白調整） */
  className?: string;
}

export function ListeningAudioPlayer({
  tracks,
  mode = 'practice',
  tone = 'light',
  title,
  readCount = 2,
  focusSubId,
  variant = 'panel',
  orientation = 'vertical',
  compact = false,
  alwaysOpenScript = false,
  playOnce = false,
  className = '',
}: ListeningAudioPlayerProps) {
  const isDark = tone === 'dark';
  const isReview = mode === 'review';
  const isInline = variant === 'inline';
  const isRow = isInline && orientation === 'horizontal';
  // compact は panel バリアントだけの装飾（inline はもともと十分小さい）
  const isCompact = compact && !isInline;

  // focusSubId が指定されていればその問だけに絞る（第4問以降のグループ音源は subIds も照合する）
  const list = useMemo(
    () =>
      focusSubId
        ? tracks.filter(
            (t) =>
              t.subId === focusSubId ||
              (Array.isArray(t.subIds) && t.subIds.map(String).includes(focusSubId)),
          )
        : tracks,
    [tracks, focusSubId],
  );

  const playback = useListeningPlayback(list, { playOnce, isReview });
  if (!list.length) return null;

  const view = { list, isReview, readCount, className, playback, theme: listeningPlayerTheme(isDark) };
  if (isInline) return <ListeningPlayerInline {...view} isRow={isRow} />;

  const heading = title || (isReview ? '復習用の音源を聞く' : '音源を聞く');
  return <ListeningPlayerPanel {...view} heading={heading} isCompact={isCompact} alwaysOpenScript={alwaysOpenScript} />;
}
