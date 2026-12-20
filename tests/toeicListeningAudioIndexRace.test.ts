import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { __resetToeicListeningAudio, playToeicListeningTrack } from '../src/utils/toeicListeningAudio';

class FakeAudio {
  static urls: string[] = [];
  src: string;
  onended: ((event?: unknown) => void) | null = null;
  onerror: ((event?: unknown) => void) | null = null;
  preload = '';
  playbackRate = 1;
  paused = true;

  constructor(src: string) {
    this.src = src;
    FakeAudio.urls.push(src);
  }

  play() {
    this.paused = false;
    return Promise.resolve();
  }

  pause() {
    this.paused = true;
  }

  removeAttribute(name: string) {
    if (name === 'src') this.src = '';
  }

  load() {}
}

describe('TOEIC MP3の初回再生', () => {
  beforeEach(() => {
    FakeAudio.urls = [];
    __resetToeicListeningAudio();
    vi.stubGlobal('Audio', FakeAudio);
  });

  afterEach(() => {
    __resetToeicListeningAudio();
    vi.unstubAllGlobals();
  });

  it('音声indexの取得がまだ終わっていない初回タップでもMP3 URLを即時再生する', () => {
    const result = playToeicListeningTrack({
      trackId: 'tpl_r01_p2_q1',
      fallbackScript: 'Hello.',
    });

    expect(result).toBe('mp3');
    expect(FakeAudio.urls).toEqual(['/audio/toeic_listening/tpl_r01_p2_q1.mp3']);
  });
});
