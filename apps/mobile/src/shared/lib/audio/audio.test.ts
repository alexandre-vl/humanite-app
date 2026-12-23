import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { openAudio } from './audio';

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

const FILE = 'https://www.humanite.fr/wp-content/uploads/2026/12/enregistrement.mp3';

describe('the native player of one recording', () => {
  it('shows on the lock screen while it lives, and lets go of the phone when it is released', async () => {
    const listening = new AbortController();
    const update = jest.fn();
    const playback = await openAudio(FILE, 'Article', update, listening.signal);
    playback.play();
    emit(true, 1.3);
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockNative.replace.mock.calls).toEqual([[{ uri: FILE }]]);
    expect(mockNative.setActiveForLockScreen.mock.calls).toEqual([[true, { title: 'Article' }, expect.anything()]]);
    expect(update).toHaveBeenLastCalledWith({
      position: 0,
      duration: 5,
      playing: true,
      finished: false,
      loaded: true,
      buffering: false,
      error: false,
      rate: 1.3,
    });
    listening.abort();
    expect(mockNative.pause).toHaveBeenCalledTimes(1);
    expect(mockNative.setActiveForLockScreen).toHaveBeenLastCalledWith(false);
    expect(mockNative.remove).toHaveBeenCalledTimes(1);
    expect(listeners.size).toBe(0);
    playback.play();
    expect(mockNative.play).toHaveBeenCalledTimes(1);
  });
  it('never plays nor shows on the lock screen what is released while it loads', async () => {
    const loading = Promise.withResolvers<undefined>();
    mockNative.replace.mockImplementationOnce(() => {
      loading.resolve(undefined);
    });
    const listening = new AbortController();
    const opening = openAudio(FILE, 'Article', jest.fn(), listening.signal);
    await loading.promise;
    listening.abort();
    await expect(opening).rejects.toThrow('Audio cancelled');
    expect(mockNative.setActiveForLockScreen).not.toHaveBeenCalledWith(true, expect.anything(), expect.anything());
    expect(mockNative.remove).toHaveBeenCalledTimes(1);
    expect(listeners.size).toBe(0);
  });
  it('creates no player for what is released before the phone is ready to play', async () => {
    const listening = new AbortController();
    const opening = openAudio(FILE, 'Article', jest.fn(), listening.signal);
    listening.abort();
    await expect(opening).rejects.toThrow('Audio cancelled');
    expect(mockCreate).not.toHaveBeenCalled();
  });
  it('lets go of a file the phone cannot play, and of one that never loads', async () => {
    mockNative.replace.mockImplementationOnce(() => {
      queueMicrotask(() => {
        for (const listener of listeners) {
          listener({ ...waiting, isLoaded: false, error: 'illisible' });
        }
      });
    });
    await expect(openAudio(FILE, 'Article', jest.fn(), new AbortController().signal)).rejects.toThrow(
      'Native audio failed',
    );
    expect(mockNative.remove).toHaveBeenCalledTimes(1);
    jest.useFakeTimers();
    try {
      mockNative.replace.mockImplementationOnce(() => undefined);
      const opening = expect(openAudio(FILE, 'Article', jest.fn(), new AbortController().signal)).rejects.toThrow(
        'Audio file load timed out',
      );
      await jest.advanceTimersByTimeAsync(15_000);
      await opening;
      expect(mockNative.remove).toHaveBeenCalledTimes(2);
      expect(listeners.size).toBe(0);
    } finally {
      jest.useRealTimers();
    }
  });
  it('lands on the second it is asked for', async () => {
    const listening = new AbortController();
    const playback = await openAudio(FILE, 'Article', jest.fn(), listening.signal);
    await playback.seek(82.44);
    expect(mockNative.seekTo).toHaveBeenLastCalledWith(82.44, 0, 0);
    listening.abort();
  });
  it('asks the native player for news after a second of silence during playback, and only then', async () => {
    const update = jest.fn();
    const listening = new AbortController();
    await openAudio(FILE, 'Article', update, listening.signal);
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
      listening.abort();
      expect(jest.getTimerCount()).toBe(0);
    } finally {
      jest.useRealTimers();
    }
  });
});
