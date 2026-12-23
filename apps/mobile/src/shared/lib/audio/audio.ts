import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import type { AudioStatus } from 'expo-audio';

type Status = Readonly<{
  position: number;
  duration: number;
  playing: boolean;
  finished: boolean;
  loaded: boolean;
  buffering: boolean;
  error: boolean;
  /** The rate the native player plays at; while it waits, the rate it was asked for. */
  rate: number;
}>;

type Playback = Readonly<{
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => Promise<void>;
  rate: (speed: number) => void;
}>;

/** iOS reports nothing while AVPlayer waits out a stall: after this long without news during playback, ask it. */
const STALL_CHECK = 1000;
/** How long the native player is given to say it can play the file. */
const LOAD_DEADLINE = 15_000;

const cancelled = (signal: AbortSignal): boolean => signal.aborted;

/**
 * One file in one native player, with the Android foreground service and the lock screen that go with it.
 *
 * It answers once the file can be played, and lives until the signal aborts: whoever listens holds one thing to let
 * go of, whether the file is playing, is still loading, or was never opened. The native player keeps the phone's audio
 * for as long as it lives, a pause included, so the lock screen's own button can take the listening up again.
 */
export async function openAudio(
  uri: string,
  title: string,
  update: (status: Status) => void,
  signal: AbortSignal,
): Promise<Playback> {
  await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' });
  if (cancelled(signal)) {
    throw new Error('Audio cancelled');
  }
  const native = createAudioPlayer(null, { updateInterval: 200, keepAudioSessionActive: true });
  native.shouldCorrectPitch = true;
  let settle: (failure: Error | null) => void = () => undefined;
  const loaded = new Promise<void>((resolve, reject) => {
    settle = (failure) => {
      if (failure === null) {
        resolve();
      } else {
        reject(failure);
      }
    };
  });
  let closed = false;
  let stall: ReturnType<typeof setTimeout> | null = null;
  const forward = (status: AudioStatus): void => {
    if (stall !== null) {
      clearTimeout(stall);
      stall = null;
    }
    if (closed) {
      return;
    }
    if (status.error !== null) {
      settle(new Error('Native audio failed'));
    } else if (status.isLoaded) {
      settle(null);
    }
    update({
      position: status.currentTime,
      duration: status.duration,
      playing: status.playing,
      finished: status.didJustFinish,
      loaded: status.isLoaded,
      buffering: status.isBuffering,
      error: status.error !== null,
      rate: status.playbackRate,
    });
    if (status.playing) {
      stall = setTimeout(() => {
        forward(native.currentStatus);
      }, STALL_CHECK);
    }
  };
  const subscription = native.addListener('playbackStatusUpdate', forward);
  const deadline = setTimeout(() => {
    settle(new Error('Audio file load timed out'));
  }, LOAD_DEADLINE);
  const close = (): void => {
    if (closed) {
      return;
    }
    closed = true;
    signal.removeEventListener('abort', close);
    clearTimeout(deadline);
    if (stall !== null) {
      clearTimeout(stall);
    }
    subscription.remove();
    settle(new Error('Audio cancelled'));
    native.pause();
    native.setActiveForLockScreen(false);
    native.remove();
  };
  signal.addEventListener('abort', close);
  try {
    native.replace({ uri });
    await loaded;
  } catch (error) {
    close();
    throw error;
  }
  clearTimeout(deadline);
  native.setActiveForLockScreen(true, { title }, { showSeekBackward: true, showSeekForward: true });
  return {
    play: () => {
      if (!closed) {
        native.play();
      }
    },
    pause: () => {
      if (!closed) {
        native.pause();
      }
    },
    seek: async (seconds) => {
      if (!closed) {
        // Without tolerances, iOS lands near the place asked for and not on it.
        await native.seekTo(seconds, 0, 0);
      }
    },
    rate: (speed) => {
      if (!closed) {
        native.setPlaybackRate(speed, 'high');
      }
    },
  };
}
