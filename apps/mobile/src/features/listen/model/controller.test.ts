import { ARTICLE_ID, ContentApiError } from '@huma/contracts';
import type { Article, Recording } from '@huma/contracts';
import { describe, expect, it, jest } from '@jest/globals';
import { content } from '#api';
import { firstArticle } from '#lib/testing';
import { createListening, EMPTY_LISTENING, isRecorded } from './controller';
import type { Listening, ListeningPorts, Playback, Resume } from './controller';

const flush = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
};

/** An article of the corpus, which records none, with the length the journal gives of one it recorded. */
const recorded = async (): Promise<Article> => ({
  ...(await firstArticle(content, 'un article ouvert', (each) => each.body.kind === 'open')),
  audioSeconds: 40,
});

const RECORDING: Recording = {
  url: 'https://www.humanite.fr/wp-content/uploads/2026/12/enregistrement.mp3',
  seconds: 40,
};

const REFUSED = new ContentApiError('refused', 'réservé aux abonnés');

function bench(overrides: Partial<ListeningPorts> = {}) {
  let state: Listening = EMPTY_LISTENING;
  let resume: Resume | null = null;
  const callbacks: ((status: Playback) => void)[] = [];
  const signals: AbortSignal[] = [];
  const play = jest.fn<() => void>();
  const pause = jest.fn<() => void>();
  const seek = jest.fn<(seconds: number) => Promise<void>>().mockResolvedValue(undefined);
  const rate = jest.fn<(speed: number) => void>();
  const recording = jest.fn<ListeningPorts['recording']>().mockResolvedValue(RECORDING);
  const player = jest.fn<ListeningPorts['player']>().mockImplementation(async (address, title, update, signal) => {
    callbacks.push(update);
    signals.push(signal);
    return Promise.resolve({ play, pause, seek, rate });
  });
  const listening = createListening(
    {
      recording,
      player,
      resume: () => resume,
      remember: (value) => {
        resume = value;
      },
      ...overrides,
    },
    (value) => {
      state = value;
    },
  );
  const status = (patch: Partial<Playback> = {}): void => {
    callbacks.at(-1)?.({
      position: 2,
      duration: 40,
      playing: true,
      finished: false,
      loaded: true,
      buffering: false,
      error: false,
      rate: 1,
      ...patch,
    });
  };
  return {
    listening,
    state: () => state,
    kept: () => resume,
    callbacks,
    signals,
    status,
    recording,
    player,
    play,
    pause,
    seek,
    rate,
  };
}

/** A bench whose recording has begun to play, two seconds in. */
const playing = async (overrides: Partial<ListeningPorts> = {}): Promise<ReturnType<typeof bench>> => {
  const b = bench(overrides);
  b.listening.select(await recorded());
  await flush();
  b.status();
  return b;
};

/** The same under fake timers, for what the player does of itself while time goes by. */
const underFakeTimers = async (body: (b: ReturnType<typeof bench>) => Promise<void>): Promise<void> => {
  const item = await recorded();
  const b = bench();
  jest.useFakeTimers();
  try {
    b.listening.select(item);
    await jest.advanceTimersByTimeAsync(0);
    b.status({ position: 12 });
    await body(b);
  } finally {
    b.listening.stop();
    jest.useRealTimers();
  }
};

describe('what can be listened to', () => {
  it('is an article the journal recorded, once its text is given to this reader', async () => {
    const item = await recorded();
    expect(isRecorded(item)).toBe(true);
    expect(isRecorded({ ...item, audioSeconds: undefined })).toBe(false);
    const kept = await firstArticle(content, 'un corps retenu', (each) => each.body.kind === 'withheld');
    expect(isRecorded({ ...kept, audioSeconds: 40 })).toBe(false);
  });
  it('asks nothing of the journal for any other', async () => {
    const b = bench();
    b.listening.select({ ...(await recorded()), audioSeconds: undefined });
    expect(b.recording).not.toHaveBeenCalled();
    expect(b.state()).toBe(EMPTY_LISTENING);
  });
});

describe('the listening of one recording', () => {
  it('asks for the recording by the id of the article, and plays the file it names from its first word', async () => {
    const b = bench();
    const item = await recorded();
    b.listening.select(item);
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'preparing', duration: 40, expanded: true }));
    await flush();
    expect(b.recording.mock.calls).toEqual([[item.id]]);
    expect(b.player).toHaveBeenCalledTimes(1);
    expect(b.player.mock.calls[0]?.slice(0, 2)).toEqual([RECORDING.url, item.title]);
    expect(b.seek).not.toHaveBeenCalled();
    expect(b.play).toHaveBeenCalledTimes(1);
    b.status();
    expect(b.state().stage).toBe('playing');
    b.listening.stop();
  });
  it('takes the length of the file over the one the journal gives to the second', async () => {
    const b = await playing();
    b.status({ duration: 39.6 });
    expect(b.state().duration).toBe(39.6);
    b.status({ duration: 0 });
    expect(b.state().duration).toBe(39.6);
    b.listening.stop();
  });
  it('opens the player again, and starts nothing over, for the article already in it', async () => {
    const b = await playing();
    const item = await recorded();
    b.listening.expand(false);
    b.listening.select(item);
    expect(b.state()).toEqual(expect.objectContaining({ expanded: true, stage: 'playing', position: 2 }));
    expect(b.recording).toHaveBeenCalledTimes(1);
    b.listening.stop();
  });
  it('releases the player for another article, and hears nothing more of the first', async () => {
    const b = await playing();
    const other = { ...(await recorded()), id: ARTICLE_ID.parse('4033081') };
    b.recording.mockResolvedValue({ ...RECORDING, url: RECORDING.url.replace('enregistrement', 'autre') });
    b.listening.select(other);
    expect(b.signals[0]?.aborted).toBe(true);
    await flush();
    b.callbacks[0]?.({
      position: 30,
      duration: 40,
      playing: true,
      finished: false,
      loaded: true,
      buffering: false,
      error: false,
      rate: 1,
    });
    expect(b.state()).toEqual(expect.objectContaining({ article: other, position: 0, stage: 'preparing' }));
    b.listening.stop();
  });
  it('releases the player on stop, and forgets everything but the speed', async () => {
    const b = await playing();
    b.listening.speed();
    b.listening.stop();
    expect(b.signals[0]?.aborted).toBe(true);
    expect(b.state()).toEqual({ ...EMPTY_LISTENING, speed: 1.15 });
  });
  it('opens no player for a recording that arrives after the stop', async () => {
    const pending = Promise.withResolvers<Recording>();
    const b = bench({ recording: async () => pending.promise });
    b.listening.select(await recorded());
    b.listening.stop();
    pending.resolve(RECORDING);
    await flush();
    expect(b.player).not.toHaveBeenCalled();
    expect(b.state().stage).toBe('idle');
  });
  it('does not mistake buffering for a pause, and follows the lock screen', async () => {
    const b = await playing();
    b.status({ playing: false, buffering: true });
    expect(b.state().stage).toBe('preparing');
    b.status();
    expect(b.state().stage).toBe('playing');
    b.status({ playing: false });
    expect(b.state().stage).toBe('paused');
    b.status();
    expect(b.state().stage).toBe('playing');
    b.listening.stop();
  });
});

describe('a pause asked before anything plays', () => {
  it('is kept once the recording is ready', async () => {
    const pending = Promise.withResolvers<Recording>();
    const b = bench({ recording: async () => pending.promise });
    b.listening.select(await recorded());
    b.listening.toggle();
    pending.resolve(RECORDING);
    await flush();
    expect(b.play).not.toHaveBeenCalled();
    expect(b.state().stage).toBe('paused');
    b.listening.toggle();
    expect(b.play).toHaveBeenCalledTimes(1);
    b.listening.stop();
  });
  it('is taken back by a second press, still before the recording is ready', async () => {
    const pending = Promise.withResolvers<Recording>();
    const b = bench({ recording: async () => pending.promise });
    b.listening.select(await recorded());
    b.listening.toggle();
    b.listening.toggle();
    expect(b.state().stage).toBe('preparing');
    pending.resolve(RECORDING);
    await flush();
    expect(b.play).toHaveBeenCalledTimes(1);
    b.listening.stop();
  });
});

describe('a seek', () => {
  it('stays within the recording', async () => {
    const b = await playing();
    b.listening.seek(-13);
    expect(b.seek).toHaveBeenLastCalledWith(0);
    b.listening.seek(55);
    expect(b.seek).toHaveBeenLastCalledWith(40);
    b.seek.mockClear();
    b.listening.seek(Number.NaN);
    expect(b.seek).not.toHaveBeenCalled();
    b.listening.stop();
  });
  it('shows at once, and ignores the native clock until it lands', async () => {
    const b = await playing();
    const landing = Promise.withResolvers<undefined>();
    b.seek.mockReturnValueOnce(landing.promise);
    b.listening.seek(22);
    expect(b.state().position).toBe(22);
    b.status({ position: 2.2 });
    expect(b.state().position).toBe(22);
    landing.resolve(undefined);
    await flush();
    b.status({ position: 22.2 });
    expect(b.state().position).toBe(22.2);
    b.listening.stop();
  });
  it('plays on when it stopped the native player, as a listener expects', async () => {
    const b = await playing();
    const landing = Promise.withResolvers<undefined>();
    b.seek.mockReturnValueOnce(landing.promise);
    b.listening.seek(22);
    b.status({ position: 22, playing: false });
    expect(b.state().stage).not.toBe('paused');
    landing.resolve(undefined);
    await flush();
    expect(b.play).toHaveBeenCalledTimes(2);
    b.listening.stop();
  });
  it('keeps a pause asked while it is landing', async () => {
    const b = await playing();
    const landing = Promise.withResolvers<undefined>();
    b.seek.mockReturnValueOnce(landing.promise);
    b.listening.seek(22);
    b.listening.toggle();
    b.status({ position: 22, playing: false });
    landing.resolve(undefined);
    await flush();
    expect(b.play).toHaveBeenCalledTimes(1);
    expect(b.state().stage).toBe('paused');
    b.listening.stop();
  });
});

describe('where a listener left a recording', () => {
  const SAVED: Resume = { key: RECORDING.url, seconds: 12 };
  it('is where it starts again, before a word is heard', async () => {
    const b = bench({ resume: () => SAVED });
    b.listening.select(await recorded());
    await flush();
    expect(b.seek.mock.calls).toEqual([[12]]);
    expect(b.play).toHaveBeenCalledTimes(1);
    expect(b.seek.mock.invocationCallOrder[0]).toBeLessThan(b.play.mock.invocationCallOrder[0] ?? 0);
    expect(b.state().position).toBe(12);
    b.listening.stop();
  });
  it('moves with a listener who seeks while the player is being placed there', async () => {
    const landing = Promise.withResolvers<undefined>();
    const b = bench({ resume: () => SAVED });
    b.seek.mockReturnValueOnce(landing.promise);
    b.listening.select(await recorded());
    await flush();
    b.listening.seek(5);
    expect(b.seek).toHaveBeenCalledTimes(1);
    landing.resolve(undefined);
    await flush();
    expect(b.seek.mock.calls).toEqual([[12], [5]]);
    expect(b.play).toHaveBeenCalledTimes(1);
    b.listening.stop();
  });
  it('is nowhere in a recording made since: that one starts from its first word', async () => {
    const b = bench({ resume: () => ({ ...SAVED, key: 'https://www.humanite.fr/wp-content/uploads/avant.mp3' }) });
    b.listening.select(await recorded());
    await flush();
    expect(b.seek).not.toHaveBeenCalled();
    expect(b.play).toHaveBeenCalledTimes(1);
    b.listening.stop();
  });
  it('is kept as it plays, and is the start again once it was heard to the end', async () => {
    const b = await playing();
    b.status({ position: 12 });
    expect(b.kept()).toEqual(SAVED);
    b.status({ position: 40.02, playing: false, finished: true });
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'ended', position: 40.02, duration: 40.02 }));
    expect(b.kept()).toEqual({ ...SAVED, seconds: 0 });
    b.listening.stop();
  });
  it('is left alone while the recording is not known', async () => {
    const remember = jest.fn<ListeningPorts['remember']>();
    const b = bench({ recording: async () => new Promise<never>(() => undefined), remember });
    b.listening.select(await recorded());
    b.listening.stop();
    expect(remember).not.toHaveBeenCalled();
  });
});

describe('the end of a recording', () => {
  const ended = async (): Promise<ReturnType<typeof bench>> => {
    const b = await playing();
    b.status({ position: 40, playing: false, finished: true });
    return b;
  };
  it('stands, whatever the native player says after its last word', async () => {
    const b = await ended();
    b.status({ position: 40, playing: false });
    expect(b.state().stage).toBe('ended');
    b.listening.stop();
  });
  it('is played again from the first word when the listener asks', async () => {
    const b = await ended();
    const landing = Promise.withResolvers<undefined>();
    b.seek.mockReturnValueOnce(landing.promise);
    b.listening.toggle();
    expect(b.seek).toHaveBeenLastCalledWith(0);
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'preparing', position: 0 }));
    // Played from the last word, where the native player still is, it would only finish again.
    expect(b.play).toHaveBeenCalledTimes(1);
    landing.resolve(undefined);
    await flush();
    expect(b.play).toHaveBeenCalledTimes(2);
    b.listening.stop();
  });
  it('is where a paused recording stands once moved there', async () => {
    const b = await playing();
    b.listening.toggle();
    b.status({ playing: false });
    b.listening.seek(55);
    await flush();
    b.status({ position: 40, playing: false });
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'ended', position: 40 }));
    expect(b.kept()?.seconds).toBe(0);
    expect(b.play).toHaveBeenCalledTimes(1);
    b.listening.stop();
  });
  it('stands when the listener asks to go further', async () => {
    const b = await ended();
    b.listening.seek(b.state().position + 15);
    await flush();
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'ended', position: 40 }));
    b.listening.toggle();
    expect(b.seek).toHaveBeenLastCalledWith(0);
    b.listening.stop();
  });
  it('is left for the place a listener goes back to, without playing it', async () => {
    const b = await ended();
    b.listening.seek(25);
    await flush();
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'paused', position: 25 }));
    expect(b.play).toHaveBeenCalledTimes(1);
    b.listening.toggle();
    expect(b.seek).toHaveBeenLastCalledWith(25);
    expect(b.play).toHaveBeenCalledTimes(2);
    b.listening.stop();
  });
});

describe('a recording that cannot be played', () => {
  it('says the journal keeps it for its subscribers when that is what the journal answers', async () => {
    const b = bench({ recording: async () => Promise.reject(REFUSED) });
    b.listening.select(await recorded());
    await flush();
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'failed', silence: 'refused' }));
    expect(b.player).not.toHaveBeenCalled();
    b.listening.stop();
  });
  it('says it is unavailable for any other reason, and asks for it anew when the listener tries again', async () => {
    const b = bench();
    b.recording.mockRejectedValueOnce(new ContentApiError('offline', 'hors ligne'));
    b.listening.select(await recorded());
    await flush();
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'failed', silence: 'unavailable' }));
    b.listening.toggle();
    await flush();
    expect(b.recording).toHaveBeenCalledTimes(2);
    expect(b.play).toHaveBeenCalledTimes(1);
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'preparing', silence: null }));
    b.listening.stop();
  });
  it('is not tried again of itself when it never played, and is released', async () => {
    const b = bench();
    b.listening.select(await recorded());
    await flush();
    b.status({ playing: false, error: true });
    expect(b.state()).toEqual(expect.objectContaining({ stage: 'failed', silence: 'unavailable' }));
    expect(b.signals[0]?.aborted).toBe(true);
    b.status();
    expect(b.state().stage).toBe('failed');
    b.listening.stop();
  });
});

describe('an interruption', () => {
  it('is recovered from where it happened, on the same file, and leaves no deadline behind', async () => {
    await underFakeTimers(async (b) => {
      b.status({ position: 12, error: true });
      expect(b.state().stage).toBe('reconnecting');
      expect(b.signals[0]?.aborted).toBe(true);
      await jest.advanceTimersByTimeAsync(1000);
      expect(b.player).toHaveBeenCalledTimes(2);
      expect(b.recording).toHaveBeenCalledTimes(1);
      expect(b.seek).toHaveBeenLastCalledWith(12);
      b.status({ position: 12.2 });
      await jest.advanceTimersByTimeAsync(60_000);
      expect(b.state().stage).toBe('playing');
      expect(b.player).toHaveBeenCalledTimes(2);
    });
  });
  it.each(['pause', 'stop'])('is not recovered from after a %s', async (action) => {
    await underFakeTimers(async (b) => {
      b.status({ position: 12, error: true });
      if (action === 'pause') {
        b.listening.toggle();
      } else {
        b.listening.stop();
      }
      await jest.advanceTimersByTimeAsync(60_000);
      expect(b.player).toHaveBeenCalledTimes(1);
      expect(b.state().stage).toBe(action === 'pause' ? 'paused' : 'idle');
      if (action === 'pause') {
        b.listening.toggle();
        await jest.advanceTimersByTimeAsync(0);
        expect(b.seek).toHaveBeenLastCalledWith(12);
        expect(b.player).toHaveBeenCalledTimes(2);
      }
    });
  });
  it('is given up after a minute, even while a player is still being opened', async () => {
    await underFakeTimers(async (b) => {
      b.player.mockReturnValueOnce(new Promise<never>(() => undefined));
      b.status({ position: 12, error: true });
      await jest.advanceTimersByTimeAsync(60_000);
      expect(b.state()).toEqual(expect.objectContaining({ stage: 'failed', silence: 'unavailable', position: 12 }));
      expect(b.player).toHaveBeenCalledTimes(2);
      b.listening.toggle();
      await jest.advanceTimersByTimeAsync(0);
      expect(b.recording).toHaveBeenCalledTimes(2);
      expect(b.seek).toHaveBeenLastCalledWith(12);
      expect(b.play).toHaveBeenCalledTimes(2);
    });
  });
});

describe('the chosen speed', () => {
  it('goes round the five it is offered at, and is the one a player opens at', async () => {
    const b = await playing();
    const speeds = [1.15, 1.3, 1.5, 0.8, 1, 1.15];
    for (const speed of speeds) {
      b.listening.speed();
      expect(b.state().speed).toBe(speed);
      expect(b.rate).toHaveBeenLastCalledWith(speed);
    }
    b.listening.stop();
    b.rate.mockClear();
    b.listening.select(await recorded());
    await flush();
    expect(b.rate.mock.calls).toEqual([[1.15]]);
    b.listening.stop();
  });
  it('is asked for again when a stall ends at the one before it', async () => {
    const b = await playing();
    b.status({ playing: false, buffering: true });
    b.listening.speed();
    b.rate.mockClear();
    b.status({ position: 2.2, rate: 1 });
    expect(b.rate.mock.calls).toEqual([[1.15]]);
    b.status({ position: 2.4, rate: 1.15 });
    expect(b.rate).toHaveBeenCalledTimes(1);
    b.listening.stop();
  });
  it('is not asked for again by a stall that ends at it', async () => {
    const b = await playing();
    b.listening.speed();
    b.rate.mockClear();
    b.status({ playing: false, buffering: true });
    b.status({ position: 2.2, rate: 1.15 });
    expect(b.rate).not.toHaveBeenCalled();
    b.listening.stop();
  });
});
