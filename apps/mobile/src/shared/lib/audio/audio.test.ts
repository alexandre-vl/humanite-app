import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createAudioSession } from './audio';

type NativeStatus = Readonly<{
  currentTime: number;
  duration: number;
  playing: boolean;
  didJustFinish: boolean;
  isLoaded: boolean;
  isBuffering: boolean;
  error: string | null;
  playbackRate: number;
}>;
const listeners = new Set<(status: NativeStatus) => void>();
const emit = (playing = false, playbackRate = 1): void => {
  for (const listener of listeners) {
    listener({
      currentTime: 0,
      duration: 5,
      playing,
      didJustFinish: false,
      isLoaded: true,
      isBuffering: false,
      error: null,
      playbackRate,
    });
  }
};
const waiting: NativeStatus = {
  currentTime: 3,
  duration: 5,
  playing: false,
  didJustFinish: false,
  isLoaded: true,
  isBuffering: true,
  error: null,
  playbackRate: 1.5,
};
const mockNative = {
  shouldCorrectPitch: false,
  currentTime: 0,
  currentStatus: waiting,
  addListener: (event: string, callback: (status: NativeStatus) => void) => {
    listeners.add(callback);
    return { remove: () => listeners.delete(callback) };
  },
  replace: jest.fn<(source: { uri: string }) => void>(),
  play: jest.fn<() => void>(),
  pause: jest.fn<() => void>(),
  seekTo: jest
    .fn<(seconds: number, toleranceBefore?: number, toleranceAfter?: number) => Promise<void>>()
    .mockResolvedValue(undefined),
  setPlaybackRate: jest.fn<(speed: number, quality: string) => void>(),
  setActiveForLockScreen: jest.fn<(active: boolean, metadata?: { title: string }, options?: object) => void>(),
  remove: jest.fn<() => void>(),
};
const mockCreate = jest.fn(() => mockNative);

jest.mock('expo-audio', () => ({
  createAudioPlayer: () => mockCreate(),
  setAudioModeAsync: async () => Promise.resolve(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  listeners.clear();
  mockNative.currentTime = 0;
  mockNative.replace.mockImplementation(() => {
    queueMicrotask(() => {
      emit();
    });
  });
});

describe('native article audio session', () => {
  it('keeps the native player and lock-screen service across passages, then releases both on stop', async () => {
    const session = createAudioSession();
    const old = jest.fn();
    const next = jest.fn();
    const first = await session.open('first.wav', 'Article', old);
    first.play();
    first.close();
    const calls = old.mock.calls.length;
    expect(mockNative.remove).not.toHaveBeenCalled();
    const second = await session.open('next.wav', 'Article', next);
    second.play();
    emit(true, 1.3);
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockNative.replace).toHaveBeenNthCalledWith(2, { uri: 'next.wav' });
    expect(mockNative.setActiveForLockScreen).toHaveBeenCalledTimes(1);
    expect(old).toHaveBeenCalledTimes(calls);
    expect(next).toHaveBeenLastCalledWith({
      position: 0,
      duration: 5,
      playing: true,
      finished: false,
      loaded: true,
      buffering: false,
      error: false,
      rate: 1.3,
    });
    session.close();
    session.close();
    expect(mockNative.setActiveForLockScreen).toHaveBeenLastCalledWith(false);
    expect(mockNative.remove).toHaveBeenCalledTimes(1);
    expect(listeners.size).toBe(0);
  });
  it('settles a pending load on stop and never starts the released player', async () => {
    const loading = Promise.withResolvers<undefined>();
    mockNative.replace.mockImplementationOnce(() => {
      loading.resolve(undefined);
    });
    const session = createAudioSession();
    const opening = session.open('pending.wav', 'Article', jest.fn());
    await loading.promise;
    session.close();
    const closed = await opening;
    closed.play();
    expect(mockNative.play).not.toHaveBeenCalled();
    expect(mockNative.setActiveForLockScreen).not.toHaveBeenCalledWith(true, expect.anything(), expect.anything());
    expect(mockNative.remove).toHaveBeenCalledTimes(1);
    expect(listeners.size).toBe(0);
  });
  it('seeks exactly for a listener, to the start of the fragment for a resume, and says where it landed', async () => {
    const session = createAudioSession();
    const playback = await session.open('article.m3u8', 'Article', jest.fn());
    const land = async (seconds: number): Promise<void> => {
      mockNative.currentTime = seconds - 0.4;
      return Promise.resolve();
    };
    mockNative.seekTo.mockImplementationOnce(land).mockImplementationOnce(land);
    await expect(playback.seek(82.44, 'exact')).resolves.toBeCloseTo(82.04);
    expect(mockNative.seekTo).toHaveBeenLastCalledWith(82.44, 0, 0);
    await expect(playback.seek(30, 'fragment')).resolves.toBeCloseTo(29.6);
    expect(mockNative.seekTo).toHaveBeenLastCalledWith(30, undefined, 0);
    session.close();
  });
  it('asks the native player for news after a second of silence during playback, and only then', async () => {
    const update = jest.fn();
    const session = createAudioSession();
    const playback = await session.open('article.m3u8', 'Article', update);
    jest.useFakeTimers();
    try {
      emit(true);
      jest.advanceTimersByTime(999);
      expect(update).toHaveBeenLastCalledWith(expect.objectContaining({ playing: true, buffering: false }));
      jest.advanceTimersByTime(1);
      expect(update).toHaveBeenLastCalledWith(
        expect.objectContaining({ position: 3, playing: false, buffering: true, rate: 1.5 }),
      );
      expect(jest.getTimerCount()).toBe(0);
      emit(false);
      expect(jest.getTimerCount()).toBe(0);
      emit(true);
      playback.close();
      expect(jest.getTimerCount()).toBe(0);
    } finally {
      session.close();
      jest.useRealTimers();
    }
  });
  it('cancels before audio mode is configured without creating a native player', async () => {
    const session = createAudioSession();
    const opening = session.open('pending.wav', 'Article', jest.fn());
    session.close();
    await expect(opening).rejects.toThrow('Audio session closed');
    expect(mockCreate).not.toHaveBeenCalled();
  });
});
