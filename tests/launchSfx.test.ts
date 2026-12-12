import { afterEach, describe, expect, it, vi } from 'vitest';

const mockAudio = vi.hoisted(() => ({
  calls: [] as string[],
  context: { decodeAudioData: vi.fn(async () => ({})) },
}));

vi.mock('../src/battle/audio/sharedAudioContext', () => ({
  sharedAudioContext: () => mockAudio.context,
  sharedAudioContextResumed: () => {
    mockAudio.calls.push('resume');
    return mockAudio.context;
  },
}));

import { launchCueSchedule, preloadLaunchSfx } from '../src/battle/audio/launchSfx';

afterEach(() => {
  vi.unstubAllGlobals();
  mockAudio.calls.length = 0;
  mockAudio.context.decodeAudioData.mockClear();
});

describe('起動効果音の読み込み', () => {
  it('AudioContextを作成・再開してからエンブレム用音源だけを読み込む', async () => {
    vi.stubGlobal('fetch', vi.fn(() => {
      mockAudio.calls.push('fetch');
      return Promise.resolve({
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(8),
      });
    }));

    await preloadLaunchSfx();

    expect(mockAudio.calls[0]).toBe('resume');
    expect(mockAudio.calls.slice(1)).toEqual(['fetch']);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(mockAudio.context.decodeAudioData).toHaveBeenCalledTimes(1);
  });

  it('OP開始時やタイトル表示時にコード音・スウェル音を重ねない', () => {
    expect(launchCueSchedule(3400)).toEqual([{ name: 'open_shimmer', at: 0 }]);
  });
});
