import { ContentApiError } from '@huma/contracts';
import type { Article, ArticleId, DisplayText, Recording } from '@huma/contracts';

export type Playback = Readonly<{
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

type Player = Readonly<{
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => Promise<void>;
  rate: (speed: number) => void;
}>;

/**
 * Why nothing plays, as the two things the player has to say about it: the journal keeps its recordings for its
 * subscribers and this reader is not one, which no other try answers differently, or the recording did not come.
 */
export type Silence = 'refused' | 'unavailable';

export type Listening = Readonly<{
  article: Article | null;
  position: number;
  duration: number;
  stage: 'idle' | 'preparing' | 'reconnecting' | 'playing' | 'paused' | 'ended' | 'failed';
  expanded: boolean;
  speed: number;
  silence: Silence | null;
}>;

type Controller = Readonly<{
  select: (article: Article) => void;
  stop: () => void;
  seek: (seconds: number) => void;
  toggle: () => void;
  speed: () => void;
  expand: (expanded: boolean) => void;
}>;

/** Where a listener left a recording, which its own address names: an article recorded anew is heard from the start. */
export type Resume = Readonly<{ key: string; seconds: number }>;

export type ListeningPorts = Readonly<{
  recording: (id: ArticleId) => Promise<Recording>;
  /** Loads the recording into the native player, which the signal releases, whatever it has reached. */
  player: (
    address: string,
    title: DisplayText,
    update: (status: Playback) => void,
    signal: AbortSignal,
  ) => Promise<Player>;
  resume: () => Resume | null;
  remember: (resume: Resume) => void;
}>;

export const EMPTY_LISTENING: Listening = {
  article: null,
  position: 0,
  duration: 0,
  stage: 'idle',
  expanded: false,
  speed: 1,
  silence: null,
};

const SPEEDS = [0.8, 1, 1.15, 1.3, 1.5];
/** How many interruptions in a row are recovered from before the listener is asked to try again. */
const RETRIES = 10;
/** How long the recovery from interruptions is given, all tries included. */
const RECOVERY = 60_000;
/** Seconds played since the last recovery that make the next interruption a new one. */
const RECOVERED = 10;

const cancelled = (signal: AbortSignal): boolean => signal.aborted;

/** Whether the article can be heard: the journal recorded it, and this reader has been given its text. */
export const isRecorded = (article: Article): article is Article & Readonly<{ audioSeconds: number }> =>
  article.body.kind === 'open' && article.audioSeconds !== undefined;

/** One recording at a time, on one native timeline, with its interruptions recovered where they happened. */
export function createListening(ports: ListeningPorts, changed: (state: Listening) => void): Controller {
  let state = EMPTY_LISTENING;
  let session = new AbortController();
  let recording: Recording | null = null;
  let player: Player | null = null;
  let wanted = false;
  let opening = false;
  let retries = 0;
  let recoveredAt = 0;
  // The latest seek still in flight; native positions from before it landed are stale.
  let seeking: object | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let recoveryDeadline: ReturnType<typeof setTimeout> | null = null;
  const clearRecovery = (): void => {
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    if (recoveryDeadline !== null) {
      clearTimeout(recoveryDeadline);
      recoveryDeadline = null;
    }
  };
  const update = (patch: Partial<Listening>): void => {
    state = { ...state, ...patch };
    changed(state);
  };
  const waiting = (): 'preparing' | 'reconnecting' => (recoveryDeadline === null ? 'preparing' : 'reconnecting');
  const remember = (): void => {
    if (recording !== null) {
      ports.remember({ key: recording.url, seconds: state.stage === 'ended' ? 0 : state.position });
    }
  };
  const release = (): void => {
    session.abort();
    player = null;
    opening = false;
    seeking = null;
  };
  const fail = (signal: AbortSignal, silence: Silence, recoverable = false): void => {
    if (cancelled(signal)) {
      return;
    }
    remember();
    release();
    if (recoverable && wanted && retries < RETRIES) {
      session = new AbortController();
      const retrySignal = session.signal;
      recoveryDeadline ??= setTimeout(() => {
        fail(session.signal, 'unavailable');
      }, RECOVERY);
      update({ stage: 'reconnecting', silence: null });
      retryTimer = setTimeout(
        () => {
          retryTimer = null;
          if (!cancelled(retrySignal) && wanted) {
            begin();
          }
        },
        Math.min(8000, 1000 * 2 ** Math.min(retries++, 3)),
      );
      return;
    }
    clearRecovery();
    wanted = false;
    update({ stage: 'failed', silence });
  };
  const seek = (seconds: number): void => {
    if (player === null || !Number.isFinite(seconds)) {
      return;
    }
    const position = Math.max(0, Math.min(state.duration, seconds));
    const over = position === state.duration;
    if (over && state.stage === 'ended') {
      return;
    }
    // Moved to its last word while it plays, the native player says it is finished; while it is paused, it says nothing.
    update(wanted ? { position } : { position, stage: over ? 'ended' : 'paused' });
    if (opening) {
      // The native player is being placed: it starts where the listener asked last.
      return;
    }
    const signal = session.signal;
    const token = {};
    seeking = token;
    void player
      .seek(position)
      .then(() => {
        if (!cancelled(signal)) {
          // A seek outside the buffer stops the iOS player, and a play asked meanwhile waited for this.
          if (seeking === token && wanted && state.stage !== 'playing') {
            player?.play();
          }
          remember();
        }
      })
      .catch(() => {
        fail(signal, 'unavailable');
      })
      .finally(() => {
        if (seeking === token) {
          seeking = null;
        }
      });
  };
  /** What the native player reports, read until the signal releases it. */
  const following = (signal: AbortSignal): ((status: Playback) => void) => {
    let hasPlayed = false;
    let stalled = false;
    return (status) => {
      if (cancelled(signal)) {
        return;
      }
      if (status.error) {
        fail(signal, 'unavailable', hasPlayed || recoveryDeadline !== null);
        return;
      }
      if (status.finished) {
        clearRecovery();
        retries = 0;
        wanted = false;
        const end = Math.max(state.duration, status.position);
        update({ stage: 'ended', position: end, duration: end });
        remember();
        return;
      }
      if (state.stage === 'ended' && !status.playing) {
        // The native player may speak again after its last word: it stays ended until the listener asks for more.
        return;
      }
      if (status.buffering) {
        stalled = true;
        update({ stage: wanted ? waiting() : 'paused' });
        return;
      }
      if (!status.loaded || opening) {
        return;
      }
      // Until a seek lands, the native clock still reports where playback was, and a stop there is the seek's own.
      const settled = seeking === null;
      if (status.playing) {
        if (recoveryDeadline !== null) {
          clearRecovery();
          recoveredAt = status.position;
        }
        if (status.position - recoveredAt >= RECOVERED) {
          retries = 0;
        }
        hasPlayed = true;
        wanted = true;
        if (stalled && settled && Math.abs(status.rate - state.speed) > 0.01) {
          // iOS resumes a stall at the rate it held before, even when another speed was chosen meanwhile.
          player?.rate(state.speed);
        }
        stalled = false;
      } else if (hasPlayed && settled) {
        wanted = false;
      }
      const position = settled ? status.position : state.position;
      // The service gives whole seconds, and the file its own length once it is read.
      const length = Number.isFinite(status.duration) && status.duration > 0 ? status.duration : state.duration;
      update({
        position,
        duration: Math.max(position, length),
        stage: status.playing ? 'playing' : wanted ? waiting() : 'paused',
      });
      if (settled) {
        remember();
      }
    };
  };
  /** The recording of the article, asked for once: an interruption reads the same file again. */
  const found = async (article: Article, signal: AbortSignal): Promise<Recording | null> => {
    if (recording === null) {
      const answer = await ports.recording(article.id);
      if (cancelled(signal)) {
        return null;
      }
      recording = answer;
      const resume = ports.resume();
      update({ position: resume?.key === answer.url ? resume.seconds : 0, duration: answer.seconds });
    }
    return recording;
  };
  const open = async (article: Article, signal: AbortSignal): Promise<void> => {
    const heard = await found(article, signal);
    if (heard === null) {
      return;
    }
    const native = await ports.player(heard.url, article.title, following(signal), signal);
    if (cancelled(signal)) {
      return;
    }
    player = native;
    native.rate(state.speed);
    // The file opens on its first word. A listener who moves the start while the player is being placed moves it again.
    let placed = 0;
    while (placed !== state.position) {
      placed = state.position;
      await native.seek(placed);
      if (cancelled(signal)) {
        return;
      }
    }
    opening = false;
    if (wanted) {
      native.play();
    } else {
      update({ stage: 'paused' });
    }
  };
  const begin = (): void => {
    const article = state.article;
    if (article === null || opening) {
      return;
    }
    session = new AbortController();
    const signal = session.signal;
    wanted = true;
    opening = true;
    update({ stage: waiting(), silence: null });
    void open(article, signal).catch((reason: unknown) => {
      if (reason instanceof ContentApiError && reason.code === 'refused') {
        fail(signal, 'refused');
      } else {
        fail(signal, 'unavailable', recoveryDeadline !== null);
      }
    });
  };
  const stop = (): void => {
    clearRecovery();
    retries = 0;
    remember();
    wanted = false;
    release();
    recording = null;
    update({ ...EMPTY_LISTENING, speed: state.speed });
  };
  return {
    select: (article) => {
      if (!isRecorded(article)) {
        return;
      }
      if (state.article?.id === article.id) {
        update({ expanded: true });
        return;
      }
      stop();
      update({ article, duration: article.audioSeconds, expanded: true });
      begin();
    },
    stop,
    seek,
    toggle: () => {
      if (state.stage === 'failed') {
        // Asked for anew: the address of the recording may be what failed.
        retries = 0;
        recording = null;
        begin();
        return;
      }
      if (recoveryDeadline !== null) {
        clearRecovery();
        remember();
        release();
        wanted = false;
        update({ stage: 'paused' });
        return;
      }
      if (player === null && !opening) {
        retries = 0;
        begin();
        return;
      }
      if (state.stage === 'ended') {
        seek(0);
      }
      wanted = !wanted;
      update({ stage: wanted ? 'preparing' : 'paused' });
      if (!wanted) {
        player?.pause();
      } else if (!opening && seeking === null) {
        // Played before a seek lands, iOS starts from where it was: on the last word, it finishes again at once.
        player?.play();
      }
    },
    speed: () => {
      const speed = SPEEDS[(SPEEDS.indexOf(state.speed) + 1) % SPEEDS.length] ?? 1;
      player?.rate(speed);
      update({ speed });
    },
    expand: (expanded) => {
      update({ expanded });
    },
  };
}
