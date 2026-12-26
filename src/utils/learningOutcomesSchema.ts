/** 保存・同期・集計で共有する学習成果の形式一覧と同期データの型。 */
export type OutcomeFormatId =
  | 'listening_short'
  | 'listening_long'
  | 'grammar'
  | 'vocab_quiz'
  | 'reading_comp'
  | 'toeic_listening'
  | 'toeic_p5'
  | 'toeic_reading'
  | 'other_subject';

export const OUTCOME_FORMAT_LABELS: Record<OutcomeFormatId, string> = {
  listening_short: '共テリスニング（短文・応答）',
  listening_long: '共テリスニング（会話・講義）',
  grammar: '英文法・語法',
  vocab_quiz: '英単語4択',
  reading_comp: '英文解釈（読解）',
  toeic_listening: 'TOEIC® リスニング',
  toeic_p5: 'TOEIC® 短文穴埋め',
  toeic_reading: 'TOEIC® 長文穴埋め・読解',
  other_subject: '他教科・総合演習',
};

export const OUTCOME_FORMAT_ORDER: readonly OutcomeFormatId[] = [
  'listening_short',
  'listening_long',
  'grammar',
  'vocab_quiz',
  'reading_comp',
  'toeic_listening',
  'toeic_p5',
  'toeic_reading',
  'other_subject',
];

/** study_progress/{uid} に載せる軽量サマリー（先生ダッシュボード用・約1〜2KB） */
export interface SyncedOutcomesSummary {
  v: 1;
  firstDay: string | null;
  daily: Record<string, number>;
  battles: { total: number; toReview: number; toPractice: number; converted: number };
  formats: Partial<Record<OutcomeFormatId, {
    total: number;
    correct: number;
    firstN: number;
    firstC: number;
    recentN: number;
    recentC: number;
    bins: Array<[number, number]>;
  }>>;
}
