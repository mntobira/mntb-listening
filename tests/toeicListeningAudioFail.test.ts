/**
 * TOEIC リスニングの再生ボタンが「押しても無反応」にならないことの確認。
 * 実機（Android WebView 等）の音声合成は再現できないため、鳴らない端末を模した偽の speechSynthesis で
 * 「onFail が呼ばれる／鳴る端末では呼ばれない」ことだけを確かめる。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  __resetToeicListeningAudio,
  playToeicListeningTrack,
  TOEIC_TTS_START_TIMEOUT_MS,
} from '../src/utils/toeicListeningAudio';

type Utt = { text: string; onstart?: () => void; onend?: () => void; onerror?: () => void };

function installSpeech(behavior: 'silent' | 'works' | 'error') {
  const spoken: Utt[] = [];
  class FakeUtterance {
    text: string;
    lang = '';
    rate = 1;
    pitch = 1;
    voice: unknown = null;
    onstart?: () => void;
    onend?: () => void;
    onerror?: () => void;
    constructor(t: string) {
      this.text = t;
    }
  }
  const synth = {
    getVoices: () => [],
    cancel: vi.fn(),
    speak: (u: Utt) => {
      spoken.push(u);
      if (behavior === 'works') {
        queueMicrotask(() => {
          u.onstart?.();
          u.onend?.();
        });
      } else if (behavior === 'error') {
        queueMicrotask(() => u.onerror?.());
      }
    },
  };
  (globalThis as unknown as { window: unknown }).window = { speechSynthesis: synth, SpeechSynthesisUtterance: FakeUtterance };
  return spoken;
}

const input = (extra: Partial<Parameters<typeof playToeicListeningTrack>[0]> = {}) => ({
  trackId: 'tpl_r02_p3',
  turns: [{ who: 'A', text: 'Hello.' }, { who: 'B', text: 'Hi there.' }],
  fallbackScript: 'Hello. Hi there.',
  ...extra,
});

describe('TOEIC リスニング再生の失敗通知', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    __resetToeicListeningAudio();
  });
  afterEach(() => {
    __resetToeicListeningAudio();
    vi.useRealTimers();
    Reflect.deleteProperty(globalThis, 'window');
  });

  it('読み上げ非対応の端末では null を返す（ボタン側が理由を出せる）', () => {
    Reflect.deleteProperty(globalThis, 'window');
    expect(playToeicListeningTrack(input())).toBeNull();
  });

  it('依頼したのに鳴り始めない端末では、一定時間後に onFail が1回呼ばれる', () => {
    installSpeech('silent');
    const onFail = vi.fn();
    const onEnd = vi.fn();
    expect(playToeicListeningTrack(input({ onFail, onEnd }))).toBe('tts');
    vi.advanceTimersByTime(TOEIC_TTS_START_TIMEOUT_MS - 10);
    expect(onFail).not.toHaveBeenCalled();
    vi.advanceTimersByTime(20);
    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it('鳴らずに即エラーで終わった場合も onFail が呼ばれる', async () => {
    installSpeech('error');
    const onFail = vi.fn();
    playToeicListeningTrack(input({ onFail }));
    await Promise.resolve();
    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it('正常に鳴る端末では onFail は呼ばれず、終了で onEnd が呼ばれる', async () => {
    installSpeech('works');
    const onFail = vi.fn();
    const onEnd = vi.fn();
    playToeicListeningTrack(input({ onFail, onEnd }));
    await Promise.resolve();
    vi.advanceTimersByTime(TOEIC_TTS_START_TIMEOUT_MS * 2);
    expect(onFail).not.toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('再生中に別トラックへ切り替えても、古い方の失敗通知は出ない', () => {
    installSpeech('silent');
    const onFailOld = vi.fn();
    playToeicListeningTrack(input({ trackId: 'tpl_r02_p3', onFail: onFailOld }));
    playToeicListeningTrack(input({ trackId: 'tpl_r02_p4' }));
    vi.advanceTimersByTime(TOEIC_TTS_START_TIMEOUT_MS + 10);
    expect(onFailOld).not.toHaveBeenCalled();
  });
});
