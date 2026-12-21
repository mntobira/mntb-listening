import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Mobile Safari/537.36';
const IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';

function stubAudioEnv({
  platform,
  initialState = 'suspended',
  resumeTo = 'running',
  hangResume = false,
}: {
  platform: 'ios' | 'android' | 'web';
  initialState?: AudioContextState | 'interrupted';
  resumeTo?: AudioContextState | 'interrupted';
  hangResume?: boolean;
}) {
  const paramCalls: string[] = [];
  let resumeCalls = 0;

  class MockContext {
    state: AudioContextState | 'interrupted' = initialState;
    destination = {};
    currentTime = 0;
    createGain() {
      return {
        gain: {
          value: 1,
          cancelScheduledValues() { paramCalls.push('cancel'); },
          setValueAtTime(v: number) { this.value = v; paramCalls.push(`set:${v}`); },
          setTargetAtTime(v: number) { this.value = v; paramCalls.push(`target:${v}`); },
          linearRampToValueAtTime(v: number) { this.value = v; paramCalls.push(`ramp:${v}`); },
        },
        connect() {},
      };
    }
    createMediaElementSource() { return { connect() {} }; }
    resume() {
      resumeCalls += 1;
      if (hangResume) return new Promise<void>(() => {});
      this.state = resumeTo;
      return Promise.resolve();
    }
  }

  vi.stubGlobal('navigator', { userAgent: platform === 'android' ? ANDROID_UA : IOS_UA });
  vi.stubGlobal('window', {
    AudioContext: MockContext,
    Capacitor: platform === 'web' ? undefined : { getPlatform: () => platform, isNativePlatform: () => true },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
  });

  return { paramCalls, resumeCalls: () => resumeCalls };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('タイトル15秒OPのBGM安定化（壊れたCD対策）', () => {
  it('resumeSharedAudioReady は running になったときだけコンテキストを返す', async () => {
    const env = stubAudioEnv({ platform: 'ios', initialState: 'suspended', resumeTo: 'running' });
    const { resumeSharedAudioReady, resetSharedAudioContextForTest } = await import('../src/battle/audio/sharedAudioContext');
    resetSharedAudioContextForTest();
    const ctx = await resumeSharedAudioReady(50);
    expect(ctx).not.toBeNull();
    expect(env.resumeCalls()).toBe(1);
  });

  it('iOS の interrupted から復帰できない場合は null を返す（無理に再生しない）', async () => {
    const env = stubAudioEnv({ platform: 'ios', initialState: 'interrupted', resumeTo: 'interrupted' });
    const { resumeSharedAudioReady, resetSharedAudioContextForTest } = await import('../src/battle/audio/sharedAudioContext');
    resetSharedAudioContextForTest();
    const ctx = await resumeSharedAudioReady(50);
    expect(ctx).toBeNull();
    expect(env.resumeCalls()).toBe(1);
  });

  it('resume() の Promise が返らないブラウザでも上限時間で抜けて null を返す', async () => {
    stubAudioEnv({ platform: 'web', initialState: 'suspended', hangResume: true });
    const { resumeSharedAudioReady, resetSharedAudioContextForTest } = await import('../src/battle/audio/sharedAudioContext');
    resetSharedAudioContextForTest();
    const ctx = await resumeSharedAudioReady(30);
    expect(ctx).toBeNull();
  });

  it('ensureTitleBgmContextRunning はネイティブ Android では Web Audio を経由せず true を返す', async () => {
    const env = stubAudioEnv({ platform: 'android', initialState: 'suspended', resumeTo: 'suspended' });
    const { ensureTitleBgmContextRunning } = await import('../src/battle/audio/titleMediaAudio');
    const audio = { volume: 1 } as HTMLMediaElement;
    expect(await ensureTitleBgmContextRunning(audio, 30)).toBe(true);
    expect(env.resumeCalls()).toBe(0);
  });

  it('ensureTitleBgmContextRunning は非 Android で running になるまで待つ', async () => {
    const env = stubAudioEnv({ platform: 'ios', initialState: 'suspended', resumeTo: 'running' });
    const { ensureTitleBgmContextRunning } = await import('../src/battle/audio/titleMediaAudio');
    const audio = { volume: 1 } as HTMLMediaElement;
    expect(await ensureTitleBgmContextRunning(audio, 30)).toBe(true);
    expect(env.resumeCalls()).toBe(1);
  });

  it('AudioContext が suspended の間は setTargetAtTime を予約せず setValueAtTime を使う', async () => {
    const env = stubAudioEnv({ platform: 'ios', initialState: 'suspended', resumeTo: 'suspended' });
    const { setTitleBgmVolume } = await import('../src/battle/audio/titleMediaAudio');
    const audio = { volume: 1 } as HTMLMediaElement;
    setTitleBgmVolume(audio, 0.25);
    expect(env.paramCalls).toContain('set:0.25');
    expect(env.paramCalls.some((c) => c.startsWith('target:'))).toBe(false);
  });

  it('TitleBgmControl / LaunchScreen / App の壊れたCD防止ガードが揃っている', () => {
    const bgmControl = readFileSync('src/components/TitleBgmControl.tsx', 'utf8');
    const launch = readFileSync('src/components/LaunchScreen.tsx', 'utf8');
    const app = readFileSync('src/App.tsx', 'utf8');

    expect(bgmControl).toContain('createBufferSource');
    expect(bgmControl).toContain('resumeSharedAudioReady');
    expect(bgmControl).toContain('ensureTitleBgmContextRunning');
    expect(bgmControl).toContain('startInFlightRef');
    expect(bgmControl).toContain("ctx.addEventListener('statechange', onStateChange)");
    expect(bgmControl).toContain("if (modeRef.current !== 'webaudio') markEnded();");

    expect(launch).toContain('fadeOutLaunchSfx(180);');
    expect(launch).toContain("preload={isAndroidAudio() ? 'auto' : 'none'}");
    expect(launch).toContain("if (emblemPhase !== 'out') primeFromGesture();");
    expect(launch).toContain('if (video.currentTime > 0.02) video.currentTime = 0;');
    expect(launch).toContain('if (el.currentTime > 0.02) el.currentTime = 0;');

    expect(app).toMatch(/useEffect\(\(\) => \{[\s\S]*?if \(!hasEntered\) return;[\s\S]*?battleAudio\(\)\.unlock\(\);[\s\S]*?\}, \[hasEntered\]\);/);
  });
});
