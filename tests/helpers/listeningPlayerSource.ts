import { readSource } from './sourceScan';

/** Source-only guards look across the player entry point, views, and playback. */
export const listeningPlayerSource = [
  'src/components/ListeningAudioPlayer.tsx',
  'src/components/quiz/ListeningPlayerInline.tsx',
  'src/components/quiz/ListeningPlayerPanel.tsx',
  'src/components/quiz/ListeningPlayerControls.tsx',
  'src/components/ListeningEvidenceScript.tsx',
  'src/components/useListeningPlayback.ts',
].map(readSource).join('\n');

export function horizontalAudioButtonHeights() {
  const pattern = /(?:isRow\s*\?|row: \{[^\n]*?button:)\s*'min-h-\[([0-9.]+)rem\]/g;
  return [...listeningPlayerSource.matchAll(pattern)].map((match) => Number(match[1]) * 16);
}
