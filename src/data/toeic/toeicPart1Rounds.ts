/**
 * TOEIC® L&R リスニング Part 1（写真描写）全15回（各回6問＝90問・90トラック・90枚の写真）
 */
import type { ToeicP1RoundData } from './toeicPart1Kit';
import { TOEIC_P1_ROUNDS_01_03 } from './toeicPart1Rounds01_03';
import { TOEIC_P1_ROUNDS_04_06 } from './toeicPart1Rounds04_06';
import { TOEIC_P1_ROUNDS_07_09 } from './toeicPart1Rounds07_09';
import { TOEIC_P1_ROUNDS_10_12 } from './toeicPart1Rounds10_12';
import { TOEIC_P1_ROUNDS_13_15 } from './toeicPart1Rounds13_15';

export const TOEIC_P1_ROUNDS: readonly ToeicP1RoundData[] = [
  ...TOEIC_P1_ROUNDS_01_03,
  ...TOEIC_P1_ROUNDS_04_06,
  ...TOEIC_P1_ROUNDS_07_09,
  ...TOEIC_P1_ROUNDS_10_12,
  ...TOEIC_P1_ROUNDS_13_15,
];
