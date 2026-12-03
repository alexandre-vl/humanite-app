import type { Article, DisplayText } from '@huma/contracts';
import type { SpeechProgress, SpeechSession } from '#api';

export type Passage = Readonly<{ text: string; heading: boolean }>;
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
  /** Resolves with the native position where playback now stands. */
  seek: (seconds: number, precision: 'exact' | 'fragment') => Promise<number>;
  rate: (speed: number) => void;
  close: () => void;
}>;
type Stage = 'idle' | 'intro' | 'preparing' | 'reconnecting' | 'playing' | 'paused' | 'ended' | 'failed';
export type Listening = Readonly<{
  article: Article | null;
  passages: readonly Passage[];
  index: number;
  position: number;
  duration: number;
  stage: Stage;
  expanded: boolean;
  speed: number;
  prepared: number;
  error: 'speech' | null;
  complete: boolean;
  cues: SpeechProgress['cues'];
}>;
type Controller = Readonly<{
  select: (article: Article, passages: readonly Passage[]) => void;
  begin: () => void;
  stop: () => void;
  seek: (seconds: number) => void;
  jump: (index: number) => void;
  toggle: () => void;
  speed: () => void;
  expand: (expanded: boolean) => void;
}>;
const cancelled = (signal: AbortSignal): boolean => signal.aborted;
export type Resume = Readonly<{ key: string; seconds: number }>;
export type ListeningPorts = Readonly<{
  consented: () => boolean;
  engine: (article: Article) => Promise<SpeechSession>;
  releaseAudio: () => void;
  player: (uri: string, title: DisplayText, update: (status: Playback) => void) => Promise<Player>;
  resume: () => Resume | null;
  remember: (resume: Resume) => void;
}>;
export const EMPTY_LISTENING: Listening = {
  article: null,
  passages: [],
  index: 0,
  position: 0,
  duration: 0,
  stage: 'idle',
  expanded: false,
  speed: 1,
  prepared: 0,
  error: null,
  complete: false,
  cues: [],
};
/** Estelle's measured pace, pauses included, until the article's own passages give theirs. */
const SECONDS_PER_CHARACTER = 0.05;
/** A native position this close before a passage start already belongs to that passage. */
const CUE_TOLERANCE = 0.05;
/** iOS ends a playlist still being generated a few seconds before its live end; reopened, it waits for this much audio ahead. */
const LIVE_HEADROOM = 10;
/**
 * iOS plays a stream still being generated at normal speed near its live end, and keeps that speed afterwards. With this
 * much audio ahead, and at most once per this much audio played, the chosen speed is asked again.
 */
const SPEED_HEADROOM = 10;
const lengthOf = (passages: readonly Passage[]): number =>
  passages.reduce((sum, passage) => sum + passage.text.length, 0);

/** The whole article's timeline while it is generated: what remains is timed at the pace of what is already spoken. */
function timelineOf(passages: readonly Passage[], progress: SpeechProgress): number {
  const last = progress.cues.at(-1);
  if (progress.complete) {
    return progress.duration;
  }
  if (last === undefined) {
    return Math.max(progress.duration, lengthOf(passages) * SECONDS_PER_CHARACTER);
  }
  const spoken = lengthOf(passages.slice(0, last.index));
  const pace = spoken > 0 && last.start > 0 ? last.start / spoken : SECONDS_PER_CHARACTER;
  return Math.max(progress.duration, last.start + lengthOf(passages.slice(last.index)) * pace);
}
export function readingKey(article: Article, passages: readonly Passage[]): string {
  let hash = 2166136261;
  for (const character of passages.map((passage) => passage.text).join('\n')) {
    hash = Math.imul(hash ^ (character.codePointAt(0) ?? 0), 16777619);
  }
  return `${article.id}:${String(hash >>> 0)}`;
}

/** A single native timeline. Paragraph changes never load, pause or replace audio. */
export function createListening(ports: ListeningPorts, changed: (state: Listening) => void): Controller {
  let state = EMPTY_LISTENING;
  let session = new AbortController();
  let engine: SpeechSession | null = null;
  let player: Player | null = null;
  let wanted = false;
  let opening = false;
  let key = '';
  let resumeAt = 0;
  let retries = 0;
  let resumedAt = 0;
  // Seconds already generated: the furthest a seek can land while `duration` is still an estimate.
  let available = 0;
  // The latest seek still in flight; native positions from before it landed are stale.
  let seeking: object | null = null;
  // Where the chosen speed was last asked again of a native player that kept another one.
  let speedAskedAt = -Infinity;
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
  const indexAt = (seconds: number): number =>
    state.cues.findLast((cue) => cue.start <= seconds + CUE_TOLERANCE)?.index ?? 0;
  const remember = (): void => {
    if (state.article !== null) {
      const seconds = state.stage === 'ended' ? 0 : opening ? Math.max(resumeAt, state.position) : state.position;
      ports.remember({ key, seconds });
    }
  };
  const release = (): void => {
    session.abort();
    engine?.close();
    engine = null;
    player?.close();
    player = null;
    ports.releaseAudio();
    opening = false;
    seeking = null;
  };
  const fail = (signal: AbortSignal, recoverable = false): void => {
    if (!cancelled(signal)) {
      if (opening && resumeAt > state.position) {
        update({ position: resumeAt });
      }
      remember();
      release();
      if (recoverable && wanted && retries < 10) {
        resumeAt = state.position;
        session = new AbortController();
        const retrySignal = session.signal;
        recoveryDeadline ??= setTimeout(() => {
          fail(session.signal);
        }, 60000);
        update({ stage: 'reconnecting', error: null });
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
      update({ stage: 'failed', error: 'speech' });
    }
  };
  const seek = (seconds: number): void => {
    if (player === null || !Number.isFinite(seconds)) {
      return;
    }
    // Never past the generated audio, and never backwards for a forward request.
    const position = Math.max(0, Math.min(Math.max(available, state.position), seconds));
    update({ position, index: indexAt(position) });
    if (opening) {
      // The native player is being placed: it starts where the listener asked last.
      resumeAt = position;
      return;
    }
    const signal = session.signal;
    const token = {};
    seeking = token;
    void player
      .seek(position, 'exact')
      .then(() => {
        if (!cancelled(signal)) {
          // An exact seek outside the buffer stops the iOS player: start it again unless listening was paused meanwhile.
          if (seeking === token && wanted && state.stage !== 'playing') {
            player?.play();
          }
          remember();
        }
      })
      .catch(() => {
        fail(signal);
      })
      .finally(() => {
        if (seeking === token) {
          seeking = null;
        }
      });
  };
  const begin = (): void => {
    const article = state.article;
    if (article === null || opening) {
      return;
    }
    if (state.stage === 'failed') {
      retries = 0;
      resumeAt = state.position;
    }
    if (player !== null) {
      wanted = true;
      player.play();
      return;
    }
    session = new AbortController();
    const signal = session.signal;
    wanted = true;
    opening = true;
    update({ stage: recoveryDeadline === null ? 'preparing' : 'reconnecting', error: null });
    let resumeReady: (() => void) | null = null;
    const progress = (value: SpeechProgress): void => {
      if (!cancelled(signal)) {
        available = value.duration;
        if (value.complete && !state.complete) {
          // A finished stream has no live end left to hold playback at normal speed.
          speedAskedAt = -Infinity;
        }
        update({
          complete: value.complete,
          cues: value.cues,
          prepared: value.cues.length,
          // The generated length grows passage by passage; scaling progress on it would pull the bar backwards.
          duration: value.complete ? value.duration : Math.max(timelineOf(state.passages, value), state.position),
        });
        resumeReady?.();
      }
    };
    const prepare = async (): Promise<void> => {
      const opened = await ports.engine(article);
      if (cancelled(signal)) {
        opened.close();
        return;
      }
      engine = opened;
      const uri = await opened.open(
        state.passages.map((passage) => passage.text),
        signal,
        progress,
        () => {
          if (opening) {
            fail(signal, recoveryDeadline !== null);
          }
        },
      );
      if (cancelled(signal)) {
        return;
      }
      let hasPlayed = false;
      let stalled = false;
      // The furthest position a reopened item has started from: a native end there again is the article's own.
      let reopenedAt = -Infinity;
      const listen = (status: Playback): void => {
        if (cancelled(signal)) {
          return;
        }
        if (status.error) {
          fail(signal, hasPlayed || recoveryDeadline !== null);
          return;
        }
        const reached = Math.max(state.position, status.position);
        if (status.finished && !(state.complete && reached >= available - 1) && reached > reopenedAt + 1) {
          // iOS ends a playlist still being generated a few seconds before its live end, and never plays that item again.
          reopenedAt = reached;
          resumeAt = state.position;
          opening = true;
          seeking = null;
          player?.close();
          update({ stage: wanted ? 'preparing' : 'paused' });
          void attach(LIVE_HEADROOM).catch(() => {
            fail(signal, true);
          });
          return;
        }
        if (status.finished) {
          clearRecovery();
          retries = 0;
          wanted = false;
          const end = Math.max(available, status.position);
          update({ stage: 'ended', position: end, duration: end, complete: true });
          remember();
          return;
        }
        if (status.buffering) {
          stalled = true;
          update({ stage: wanted ? (recoveryDeadline === null ? 'preparing' : 'reconnecting') : 'paused' });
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
            resumedAt = status.position;
          }
          if (status.position - resumedAt >= 10) {
            retries = 0;
          }
          hasPlayed = true;
          wanted = true;
          const ahead = state.complete || available - status.position >= SPEED_HEADROOM;
          if (
            settled &&
            Math.abs(status.rate - state.speed) > 0.01 &&
            (stalled || (ahead && Math.abs(status.position - speedAskedAt) >= SPEED_HEADROOM))
          ) {
            // iOS resumes a stall at the rate it held before, even when another speed was chosen meanwhile. An ask
            // near the live end may be held at normal speed again, so only one made with audio ahead waits its turn.
            if (ahead) {
              speedAskedAt = status.position;
            }
            player?.rate(state.speed);
          }
          stalled = false;
        } else if (hasPlayed && settled) {
          wanted = false;
        }
        const position = settled ? status.position : state.position;
        update({
          position,
          index: indexAt(position),
          duration: Math.max(state.duration, position, Number.isFinite(status.duration) ? status.duration : 0),
          stage: status.playing
            ? 'playing'
            : wanted
              ? recoveryDeadline === null
                ? 'preparing'
                : 'reconnecting'
              : 'paused',
        });
        if (settled) {
          remember();
        }
      };
      /** Loads the stream into the native player and places it at `resumeAt` once `ahead` seconds past it are generated. */
      const attach = async (ahead: number): Promise<void> => {
        const native = await ports.player(uri, article.title, listen);
        if (cancelled(signal)) {
          native.close();
          return;
        }
        player = native;
        native.rate(state.speed);
        // Never silently restart at zero when a saved position is still being generated.
        if (resumeAt + ahead > available && !state.complete) {
          await new Promise<void>((resolve, reject) => {
            const abort = (): void => {
              resumeReady = null;
              reject(new Error('Audio cancelled'));
            };
            resumeReady = (): void => {
              if (available >= resumeAt + ahead || state.complete) {
                signal.removeEventListener('abort', abort);
                resumeReady = null;
                resolve();
              }
            };
            signal.addEventListener('abort', abort, { once: true });
            if (cancelled(signal)) {
              abort();
            } else {
              resumeReady();
            }
          });
        }
        // A playlist still being generated opens near its live end, past the first words: place the start explicitly.
        // The fragment start costs no earlier fragments, and replays at most a second after an interruption.
        let target = Number.NaN;
        let landed = 0;
        while (target !== Math.min(resumeAt, available)) {
          target = Math.min(resumeAt, available);
          landed = await native.seek(target, 'fragment');
          if (cancelled(signal)) {
            native.close();
            return;
          }
        }
        opening = false;
        update({ position: landed, index: indexAt(landed) });
        if (wanted) {
          native.play();
        } else {
          update({ stage: 'paused' });
        }
      };
      await attach(0);
    };
    void prepare().catch(() => {
      fail(signal, recoveryDeadline !== null);
    });
  };
  const stop = (): void => {
    clearRecovery();
    retries = 0;
    remember();
    wanted = false;
    release();
    available = 0;
    update({ ...EMPTY_LISTENING, speed: state.speed });
  };
  const jump = (index: number): void => {
    if (!Number.isFinite(index)) {
      return;
    }
    // A passage not generated yet has no start: stay, rather than fall back to the last one behind.
    const cue = state.cues[Math.max(0, Math.floor(index))];
    if (cue !== undefined) {
      seek(cue.start);
    }
  };
  return {
    select: (article: Article, passages: readonly Passage[]): void => {
      if (article.body.kind !== 'open' || passages.length === 0) {
        return;
      }
      const nextKey = readingKey(article, passages);
      if (key === nextKey && state.article !== null) {
        update({ expanded: true });
        return;
      }
      stop();
      key = nextKey;
      const resume = ports.resume();
      resumeAt = resume?.key === key ? resume.seconds : 0;
      update({ article, passages, expanded: true, stage: 'intro' });
      if (ports.consented()) {
        begin();
      }
    },
    begin,
    stop,
    seek,
    jump,
    toggle: (): void => {
      if (state.stage === 'intro') {
        update({ expanded: true });
        return;
      }
      if (state.stage === 'failed') {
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
      if (state.stage === 'paused' && player === null) {
        retries = 0;
        resumeAt = state.position;
        begin();
        return;
      }
      if (state.stage === 'ended') {
        seek(0);
        wanted = true;
        player?.play();
        return;
      }
      wanted = !wanted;
      if (wanted) {
        update({ stage: 'preparing' });
        player?.play();
      } else {
        player?.pause();
        update({ stage: 'paused' });
      }
    },
    speed: (): void => {
      const speeds = [0.8, 1, 1.15, 1.3, 1.5];
      const speed = speeds[(speeds.indexOf(state.speed) + 1) % speeds.length] ?? 1;
      speedAskedAt = -Infinity;
      player?.rate(speed);
      update({ speed });
    },
    expand: (expanded: boolean): void => {
      update({ expanded });
    },
  };
}
