/**
 * ===================================================================
 * BattleAiSelect — AI の強さをえらぶ
 * ===================================================================
 *
 * ★4段階を「同じ形のカード」で縦に並べる★
 * 差は「正解率」「速さ」の2つの値で見せる（BattleHome の対比表と同じ原理）。
 * 見た目の派手さより「どれを選べば自分に合うか」が一目で分かることを優先する。
 *
 * ★おすすめを付ける★
 * 初めて来た人が迷わないように、ふつう（normal）に「おすすめ」を付ける。
 * 本番の受験生の正解率（6〜7割）に近く、勝ったり負けたりする相手だから。
 */

import { Bot, Gauge, Target } from 'lucide-react';
import type { CSSProperties } from 'react';
import { subjectTheme } from '../../data/subjectTheme';
import type { SubjectKey } from '../../data/allChapters';
import { AI_LEVELS, aiProfileOf, type AiLevel } from '../core/aiOpponent';
import { BattleShell, BattleTitle, GOLD, INK, INK_SUB } from './BattleParts';

const SPEED_LABEL: Record<AiLevel, string> = {
  easy: 'ゆっくり',
  normal: 'ふつう',
  hard: 'はやい',
  expert: 'とても はやい',
};

export function BattleAiSelect({
  subject,
  onPick,
  onBack,
}: {
  subject: string;
  onPick: (level: AiLevel) => void;
  onBack: () => void;
}) {
  const theme = subjectTheme(subject as SubjectKey);

  return (
    <BattleShell className="battle-select">
      <BattleTitle
        subtitle={`${theme.label} ／ 強さ`}
        onBack={onBack}
        backLabel="もどる"
        info={<>
          <p>待ち時間なしですぐ始まります。出題・制限時間・点数の計算は全国対戦と同じです。</p>
          <p><b>レートは動きません</b>（練習用です）。</p>
        </>}
      />

      <div className="battle-body battle-ai-list battle-ai-grid" data-battle-body>
        {AI_LEVELS.map((level, i) => {
          const p = aiProfileOf(level);
          const recommended = level === 'normal';
          return (
            <button
              key={level}
              type="button"
              id={`battle-ai-${level}`}
              onClick={() => onPick(level)}
              className="battle-ai-card"
              style={
                {
                  borderColor: `${p.color}77`,
                  '--ai-edge': `${p.color}55`,
                  '--card-delay': `${0.05 * i}s`,
                } as CSSProperties
              }
            >
              <span className="battle-ai-icon" style={{ background: `${p.color}1F`, color: p.color }}>
                <Bot size={24} aria-hidden="true" />
              </span>
              <span className="battle-ai-main">
                <span className="battle-ai-name">
                  {p.name}
                  {recommended && (
                    <span className="shrink-0 rounded-full px-2 py-0.5 text-xs font-black" style={{ background: GOLD, color: INK }}>
                      おすすめ
                    </span>
                  )}
                </span>
                <span className="battle-ai-tag">{p.tagline}</span>
                <span className="battle-ai-stats">
                  <span style={{ color: p.color }}><Target size={12} aria-hidden="true" />正解率 {Math.round(p.accuracy * 100)}%</span>
                  <span style={{ color: INK_SUB }}><Gauge size={12} aria-hidden="true" />{SPEED_LABEL[level]}</span>
                  <span style={{ color: INK_SUB }}>レート目安 {p.displayRating}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </BattleShell>
  );
}
