import { describe, expect, it, jest } from '@jest/globals';
import { content } from '#api';
import { firstArticle } from '#lib/testing';
import type { SpeechProgress, SpeechSession } from '#api';
import { createListening, EMPTY_LISTENING, readingKey } from './controller';
import type { Listening, ListeningPorts, Playback, Resume } from './controller';

const flush = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
};
const article = async () => firstArticle(content, 'un article ouvert', (each) => each.body.kind === 'open');
const passages = [
  { text: 'Le titre.', heading: true },
  { text: 'Un paragraphe entier.', heading: false },
];
const progress: SpeechProgress = {
  complete: true,
  duration: 40,
  cues: [
    { index: 0, start: 0 },
    { index: 1, start: 8 },
  ],
};
function bench(overrides: Partial<ListeningPorts> = {}) {
  let state: Listening = EMPTY_LISTENING;
  let resume: Resume | null = null;
  const callbacks: ((status: Playback) => void)[] = [];
  const play = jest.fn<() => void>();
  const pause = jest.fn<() => void>();
  const seek = jest
    .fn<(seconds: number, precision: 'exact' | 'fragment') => Promise<number>>()
    .mockImplementation(async (seconds) => Promise.resolve(seconds));
  const close = jest.fn<() => void>();
  const rate = jest.fn<(speed: number) => void>();
  const sessionClose = jest.fn<() => void>();
  const open = jest.fn<SpeechSession['open']>().mockImplementation(async (blocks, signal, update) => {
    update(progress);
    return Promise.resolve('stream.m3u8');
  });
  const player = jest.fn<ListeningPorts['player']>().mockImplementation(async (uri, title, update) => {
    callbacks.push(update);
    return Promise.resolve({ play, pause, seek, close, rate });
  });
  const engine = jest.fn<ListeningPorts['engine']>().mockResolvedValue({ open, close: sessionClose });
  const listening = createListening(
    {
      consented: () => true,
      engine,
      player,
      releaseAudio: () => undefined,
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
    callbacks,
    status,
    open,
    engine,
    player,
    play,
    pause,
    seek,
    close,
    rate,
    sessionClose,
  };
}

describe('continuous listening lifecycle', () => {
  it('requires consent and ignores duplicate starts while opening', async () => {
    const b = bench({ consented: () => false });
    b.listening.select(await article(), passages);
    expect(b.engine).not.toHaveBeenCalled();
    b.listening.begin();
    b.listening.begin();
    await flush();
    expect(b.open).toHaveBeenCalledTimes(1);
    expect(b.play).toHaveBeenCalledTimes(1);
    expect(b.state().stage).toBe('preparing');
    b.status();
    expect(b.state().stage).toBe('playing');
    b.listening.stop();
  });
  it('crosses a paragraph boundary without reloading or pausing the player', async () => {
    const b = bench();
    b.listening.select(await article(), passages);
    await flush();
    b.status({ position: 7.9 });
    b.status({ position: 8.1 });
    expect(b.state().index).toBe(1);
    expect(b.player).toHaveBeenCalledTimes(1);
    expect(b.pause).not.toHaveBeenCalled();
    expect(b.close).not.toHaveBeenCalled();
    b.listening.stop();
  });
  it('seeks on the article timeline across paragraph boundaries', async () => {
    const b = bench();
    b.listening.select(await article(), passages);
    await flush();
    b.status({ position: 7 });
    b.listening.seek(22);
    await flush();
    expect(b.seek).toHaveBeenCalledWith(22, 'exact');
    b.listening.jump(1);
    expect(b.seek).toHaveBeenLastCalledWith(8, 'exact');
    b.listening.stop();
  });
  it('starts a completed article from the beginning when it is opened again', async () => {
    const b = bench();
    const item = await article();
    b.listening.select(item, passages);
    await flush();
    b.status({ finished: true, position: 40.02, playing: false });
    b.listening.stop();
    b.listening.select(item, passages);
    await flush();
    expect(b.seek).toHaveBeenLastCalledWith(0, 'fragment');
    expect(b.play).toHaveBeenCalledTimes(2);
    b.listening.stop();
  });
  it('places a fresh start on the first words, before playing', async () => {
    const b = bench();
    b.listening.select(await article(), passages);
    await flush();
    expect(b.seek).toHaveBeenCalledWith(0, 'fragment');
    expect(b.play).toHaveBeenCalledTimes(1);
    expect(b.seek.mock.invocationCallOrder[0]).toBeLessThan(b.play.mock.invocationCallOrder[0] ?? 0);
    b.listening.stop();
  });
  it('shows a seek at once and ignores the native clock until it lands', async () => {
    const b = bench();
    b.listening.select(await article(), passages);
    await flush();
    b.status({ position: 7 });
    const landing = Promise.withResolvers<number>();
    b.seek.mockReturnValueOnce(landing.promise);
    b.listening.seek(22);
    expect(b.state()).toEqual(expect.objectContaining({ position: 22, index: 1 }));
    b.status({ position: 7.2 });
    expect(b.state()).toEqual(expect.objectContaining({ position: 22, index: 1 }));
    landing.resolve(22);
    await flush();
    b.status({ position: 22.2 });
    expect(b.state().position).toBe(22.2);
    b.listening.stop();
  });
  it('plays on after a seek that stopped the native player, as a listener expects', async () => {
    const b = bench();
    b.listening.select(await article(), passages);
    await flush();
    b.status({ position: 7 });
    const landing = Promise.withResolvers<number>();
    b.seek.mockReturnValueOnce(landing.promise);
    b.listening.seek(22);
    b.status({ position: 22, playing: false });
    expect(b.state().stage).not.toBe('paused');
    landing.resolve(22);
    await flush();
    expect(b.play).toHaveBeenCalledTimes(2);
    b.listening.stop();
  });
  it('keeps a pause asked while a seek is landing', async () => {
    const b = bench();
    b.listening.select(await article(), passages);
    await flush();
    b.status({ position: 7 });
    const landing = Promise.withResolvers<number>();
    b.seek.mockReturnValueOnce(landing.promise);
    b.listening.seek(22);
    b.listening.toggle();
    b.status({ position: 22, playing: false });
    landing.resolve(22);
    await flush();
    expect(b.play).toHaveBeenCalledTimes(1);
    expect(b.state().stage).toBe('paused');
    b.listening.stop();
  });
  it('counts a landing a few milliseconds before a passage start in that passage', async () => {
    const b = bench();
    b.listening.select(await article(), passages);
    await flush();
    b.status({ position: 7.98 });
    expect(b.state().index).toBe(1);
    b.status({ position: 7.5 });
    expect(b.state().index).toBe(0);
    b.listening.stop();
  });
  it('keeps the progress scale on the whole article while passages are still generated', async () => {
    const long = [
      { text: 'a'.repeat(100), heading: true },
      { text: 'b'.repeat(100), heading: false },
      { text: 'c'.repeat(100), heading: false },
    ];
    const b = bench();
    b.open.mockImplementation(async (blocks, signal, update) => {
      update({ complete: false, duration: 3, cues: [{ index: 0, start: 0 }] });
      return Promise.resolve('stream.m3u8');
    });
    b.listening.select(await article(), long);
    await flush();
    const report = b.open.mock.calls[0]?.[2];
    expect(b.state().duration).toBe(15);
    b.status({ position: 2.5, duration: 0 });
    report?.({
      complete: false,
      duration: 6,
      cues: [
        { index: 0, start: 0 },
        { index: 1, start: 6 },
      ],
    });
    expect(b.state().duration).toBe(18);
    b.status({ position: 3, duration: 0 });
    expect(b.state().position / b.state().duration).toBeCloseTo(1 / 6);
    b.listening.seek(17);
    expect(b.seek).toHaveBeenLastCalledWith(6, 'exact');
    report?.({
      complete: true,
      duration: 16.5,
      cues: [
        { index: 0, start: 0 },
        { index: 1, start: 6 },
        { index: 2, start: 11 },
      ],
    });
    expect(b.state().duration).toBe(16.5);
    b.listening.stop();
  });
  it('never seeks backwards for a forward request past the generated audio', async () => {
    const b = bench();
    b.open.mockImplementation(async (blocks, signal, update) => {
      update({ complete: false, duration: 10, cues: [{ index: 0, start: 0 }] });
      return Promise.resolve('stream.m3u8');
    });
    b.listening.select(await article(), passages);
    await flush();
    b.status({ position: 12, duration: 0 });
    b.listening.seek(27);
    expect(b.seek).toHaveBeenLastCalledWith(12, 'exact');
    b.listening.stop();
  });
  it('stays in place when the next passage is not generated yet', async () => {
    const b = bench();
    b.open.mockImplementation(async (blocks, signal, update) => {
      update({ complete: false, duration: 5, cues: [{ index: 0, start: 0 }] });
      return Promise.resolve('stream.m3u8');
    });
    b.listening.select(await article(), passages);
    await flush();
    b.status({ position: 4, duration: 0 });
    b.seek.mockClear();
    b.listening.jump(1);
    expect(b.seek).not.toHaveBeenCalled();
    expect(b.state().position).toBe(4);
    b.listening.stop();
  });
  it('keeps a pause requested during authorization', async () => {
    const pending = Promise.withResolvers<SpeechSession>();
    const b = bench({ engine: async () => pending.promise });
    b.listening.select(await article(), passages);
    b.listening.toggle();
    pending.resolve({ open: b.open, close: b.sessionClose });
    await flush();
    expect(b.play).not.toHaveBeenCalled();
    expect(b.state().stage).toBe('paused');
    b.listening.stop();
  });
  it('does not mistake buffering for a user pause and follows native media commands', async () => {
    const b = bench();
    b.listening.select(await article(), passages);
    await flush();
    b.status();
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
  it('rejects late sessions and stale native events after stop or article change', async () => {
    const pending = Promise.withResolvers<SpeechSession>();
    const b = bench({ engine: async () => pending.promise });
    b.listening.select(await article(), passages);
    b.listening.stop();
    pending.resolve({ open: b.open, close: b.sessionClose });
    await flush();
    expect(b.sessionClose).toHaveBeenCalledTimes(1);
    expect(b.player).not.toHaveBeenCalled();
    expect(b.state().stage).toBe('idle');
  });
  it('restores only the same content and closes on native errors', async () => {
    const item = await article();
    const key = readingKey(item, passages);
    const b = bench({ resume: () => ({ key, seconds: 12 }) });
    b.listening.select(item, passages);
    await flush();
    expect(b.seek).toHaveBeenCalledWith(12, 'fragment');
    b.status({ error: true });
    expect(b.state().stage).toBe('failed');
    expect(b.sessionClose).toHaveBeenCalledTimes(1);
    b.status();
    expect(b.state().stage).toBe('failed');
    b.listening.stop();
  });
  it('never starts audio for a withheld body', async () => {
    const item = await firstArticle(content, 'un corps retenu', (each) => each.body.kind === 'withheld');
    const b = bench();
    b.listening.select(item, passages);
    expect(b.engine).not.toHaveBeenCalled();
  });
  it('reopens interrupted playback at its saved position and cancels the recovery deadline after playback returns', async () => {
    const item = await article();
    const b = bench();
    jest.useFakeTimers();
    try {
      b.listening.select(item, passages);
      await jest.advanceTimersByTimeAsync(0);
      b.status({ position: 12 });
      b.status({ error: true });
      expect(b.state().stage).toBe('reconnecting');
      expect(b.close).toHaveBeenCalledTimes(1);
      await jest.advanceTimersByTimeAsync(1000);
      expect(b.player).toHaveBeenCalledTimes(2);
      expect(b.seek).toHaveBeenLastCalledWith(12, 'fragment');
      b.callbacks[0]?.({
        position: 0,
        duration: 40,
        playing: false,
        finished: false,
        loaded: true,
        buffering: false,
        error: true,
        rate: 1,
      });
      b.status({ position: 12.2 });
      await jest.advanceTimersByTimeAsync(60000);
      expect(b.state().stage).toBe('playing');
      expect(b.player).toHaveBeenCalledTimes(2);
    } finally {
      b.listening.stop();
      jest.useRealTimers();
    }
  });
  it.each(['pause', 'stop'])('cancels recovery on %s and ignores a late authorization', async (action) => {
    const item = await article();
    const b = bench();
    const pending = Promise.withResolvers<SpeechSession>();
    jest.useFakeTimers();
    try {
      b.listening.select(item, passages);
      await jest.advanceTimersByTimeAsync(0);
      b.status({ position: 12 });
      b.engine.mockReturnValueOnce(pending.promise);
      b.status({ error: true });
      await jest.advanceTimersByTimeAsync(1000);
      if (action === 'pause') {
        b.listening.toggle();
      } else {
        b.listening.stop();
      }
      pending.resolve({ open: b.open, close: b.sessionClose });
      await jest.advanceTimersByTimeAsync(60000);
      expect(b.player).toHaveBeenCalledTimes(1);
      expect(b.state().stage).toBe(action === 'pause' ? 'paused' : 'idle');
      if (action === 'pause') {
        b.listening.toggle();
        await jest.advanceTimersByTimeAsync(0);
        expect(b.seek).toHaveBeenLastCalledWith(12, 'fragment');
        expect(b.player).toHaveBeenCalledTimes(2);
      }
    } finally {
      b.listening.stop();
      jest.useRealTimers();
    }
  });
  it('stops automatic recovery after one minute even when a new authorization never answers', async () => {
    const item = await article();
    const b = bench();
    const pending = Promise.withResolvers<SpeechSession>();
    jest.useFakeTimers();
    try {
      b.listening.select(item, passages);
      await jest.advanceTimersByTimeAsync(0);
      b.status({ position: 12 });
      b.engine.mockReturnValueOnce(pending.promise);
      b.status({ error: true });
      await jest.advanceTimersByTimeAsync(60000);
      expect(b.state()).toEqual(expect.objectContaining({ stage: 'failed', position: 12 }));
      pending.resolve({ open: b.open, close: b.sessionClose });
      await jest.advanceTimersByTimeAsync(0);
      expect(b.player).toHaveBeenCalledTimes(1);
      b.listening.begin();
      await jest.advanceTimersByTimeAsync(0);
      expect(b.seek).toHaveBeenLastCalledWith(12, 'fragment');
      expect(b.player).toHaveBeenCalledTimes(2);
    } finally {
      b.listening.stop();
      jest.useRealTimers();
    }
  });
  it('waits for a saved position to be generated before seeking and playing', async () => {
    const item = await article();
    const key = readingKey(item, passages);
    const b = bench({ resume: () => ({ key, seconds: 25 }) });
    b.open.mockImplementation(async (blocks, signal, update) => {
      update({ complete: false, duration: 5, cues: [{ index: 0, start: 0 }] });
      return Promise.resolve('stream.m3u8');
    });
    b.listening.select(item, passages);
    await flush();
    expect(b.seek).not.toHaveBeenCalled();
    expect(b.play).not.toHaveBeenCalled();
    b.open.mock.calls[0]?.[2](progress);
    await flush();
    expect(b.seek).toHaveBeenCalledWith(25, 'fragment');
    expect(b.play).toHaveBeenCalledTimes(1);
    b.listening.stop();
  });
  it('cancels a pending saved-position wait without starting playback', async () => {
    const item = await article();
    const key = readingKey(item, passages);
    const b = bench({ resume: () => ({ key, seconds: 25 }) });
    b.open.mockImplementation(async (blocks, signal, update) => {
      update({ complete: false, duration: 5, cues: [{ index: 0, start: 0 }] });
      return Promise.resolve('stream.m3u8');
    });
    b.listening.select(item, passages);
    await flush();
    b.listening.stop();
    b.open.mock.calls[0]?.[2](progress);
    await flush();
    expect(b.play).not.toHaveBeenCalled();
    expect(b.seek).not.toHaveBeenCalled();
    expect(b.state().stage).toBe('idle');
  });
  it('fails an unavailable saved-position wait without interrupting audio that is already playing', async () => {
    const item = await article();
    const b = bench({ resume: () => ({ key: readingKey(item, passages), seconds: 25 }) });
    b.open.mockImplementationOnce(async (blocks, signal, update) => {
      update({ complete: false, duration: 5, cues: [{ index: 0, start: 0 }] });
      return Promise.resolve('stream.m3u8');
    });
    b.listening.select(item, passages);
    await flush();
    b.open.mock.calls[0]?.[3]?.();
    await flush();
    expect(b.state().stage).toBe('failed');
    expect(b.state().position).toBe(25);
    expect(b.play).not.toHaveBeenCalled();
    b.listening.begin();
    await flush();
    expect(b.seek).toHaveBeenLastCalledWith(25, 'fragment');
    b.status();
    b.open.mock.calls[1]?.[3]?.();
    expect(b.state().stage).toBe('playing');
    b.listening.stop();
  });
  it('shows where a fragment start really landed, a little before the saved position', async () => {
    const item = await article();
    const b = bench({ resume: () => ({ key: readingKey(item, passages), seconds: 12 }) });
    b.seek.mockResolvedValueOnce(11.4);
    b.listening.select(item, passages);
    await flush();
    expect(b.seek).toHaveBeenCalledWith(12, 'fragment');
    expect(b.state().position).toBe(11.4);
    b.listening.stop();
  });
  describe('a native end before the live end of a playlist still being generated', () => {
    const live = (): ReturnType<typeof bench> => {
      const b = bench();
      b.open.mockImplementation(async (blocks, signal, update) => {
        update({ complete: false, duration: 10, cues: [{ index: 0, start: 0 }] });
        return Promise.resolve('stream.m3u8');
      });
      return b;
    };
    const generated = (b: ReturnType<typeof bench>, duration: number): void => {
      b.open.mock.calls[0]?.[2]({ complete: false, duration, cues: [{ index: 0, start: 0 }] });
    };
    it('reopens the stream where the listener was once ten seconds lie ahead, without ending', async () => {
      const b = live();
      b.listening.select(await article(), passages);
      await flush();
      b.status({ position: 8 });
      b.status({ position: 0, playing: false, finished: true });
      await flush();
      expect(b.state()).toEqual(expect.objectContaining({ stage: 'preparing', position: 8, complete: false }));
      expect(b.close).toHaveBeenCalledTimes(1);
      expect(b.player).toHaveBeenLastCalledWith('stream.m3u8', expect.any(String), expect.any(Function));
      generated(b, 17);
      await flush();
      expect(b.seek).not.toHaveBeenCalledWith(8, 'fragment');
      expect(b.play).toHaveBeenCalledTimes(1);
      generated(b, 18);
      await flush();
      expect(b.seek).toHaveBeenLastCalledWith(8, 'fragment');
      expect(b.play).toHaveBeenCalledTimes(2);
      b.status({ position: 8.2 });
      expect(b.state().stage).toBe('playing');
      b.listening.stop();
    });
    it('starts a reopened stream where the listener seeks while it waits', async () => {
      const b = live();
      b.listening.select(await article(), passages);
      await flush();
      b.status({ position: 8 });
      b.status({ position: 0, playing: false, finished: true });
      await flush();
      b.listening.seek(5);
      expect(b.seek).not.toHaveBeenCalledWith(5, 'exact');
      generated(b, 15);
      await flush();
      expect(b.seek).toHaveBeenLastCalledWith(5, 'fragment');
      b.listening.stop();
    });
    it('ends when the reopened stream ends again at the same place', async () => {
      const b = live();
      b.listening.select(await article(), passages);
      await flush();
      b.status({ position: 8 });
      b.status({ position: 0, playing: false, finished: true });
      await flush();
      generated(b, 18);
      await flush();
      b.status({ position: 8.5, playing: false, finished: true });
      expect(b.state().stage).toBe('ended');
      expect(b.player).toHaveBeenCalledTimes(2);
      b.listening.stop();
    });
  });
  describe('the chosen speed on a native player that kept another one', () => {
    const live = async (duration: number): Promise<ReturnType<typeof bench>> => {
      const b = bench();
      b.open.mockImplementation(async (blocks, signal, update) => {
        update({ complete: false, duration, cues: [{ index: 0, start: 0 }] });
        return Promise.resolve('stream.m3u8');
      });
      b.listening.select(await article(), passages);
      await flush();
      return b;
    };
    const generated = (b: ReturnType<typeof bench>, duration: number, complete = false): void => {
      b.open.mock.calls[0]?.[2]({ complete, duration, cues: [{ index: 0, start: 0 }] });
    };
    const faster = (b: ReturnType<typeof bench>): void => {
      b.listening.speed();
      b.listening.speed();
      b.listening.speed();
      expect(b.state().speed).toBe(1.5);
      b.rate.mockClear();
    };
    it('asks again once ten seconds lie ahead, then at most once per ten seconds played', async () => {
      const b = await live(10);
      faster(b);
      b.status({ position: 2, rate: 1 });
      expect(b.rate).not.toHaveBeenCalled();
      generated(b, 14);
      b.status({ position: 2.2, rate: 1 });
      expect(b.rate).toHaveBeenCalledTimes(1);
      expect(b.rate).toHaveBeenLastCalledWith(1.5);
      b.status({ position: 5, rate: 1 });
      expect(b.rate).toHaveBeenCalledTimes(1);
      generated(b, 30);
      b.status({ position: 12.2, rate: 1 });
      expect(b.rate).toHaveBeenCalledTimes(2);
      b.status({ position: 22.4, rate: 1.5 });
      expect(b.rate).toHaveBeenCalledTimes(2);
      b.listening.stop();
    });
    it('asks again as soon as generation completes', async () => {
      const b = await live(14);
      faster(b);
      b.status({ position: 2, rate: 1 });
      b.status({ position: 3, rate: 1 });
      expect(b.rate).toHaveBeenCalledTimes(1);
      generated(b, 14, true);
      b.status({ position: 4, rate: 1 });
      expect(b.rate).toHaveBeenCalledTimes(2);
      expect(b.rate).toHaveBeenLastCalledWith(1.5);
      b.listening.stop();
    });
    it('asks again when playback resumes after a stall, even near the live end', async () => {
      const b = await live(10);
      b.status({ position: 2, rate: 1 });
      b.status({ position: 2, playing: false, buffering: true, rate: 1 });
      faster(b);
      b.status({ position: 2, playing: false, buffering: true, rate: 1.5 });
      b.status({ position: 2.2, rate: 1 });
      expect(b.rate).toHaveBeenCalledTimes(1);
      expect(b.rate).toHaveBeenLastCalledWith(1.5);
      b.status({ position: 2.4, rate: 1 });
      expect(b.rate).toHaveBeenCalledTimes(1);
      generated(b, 14);
      b.status({ position: 2.6, rate: 1 });
      expect(b.rate).toHaveBeenCalledTimes(2);
      b.listening.stop();
    });
    it('leaves a native player alone while it keeps the chosen speed or a seek is landing', async () => {
      const b = bench();
      b.listening.select(await article(), passages);
      await flush();
      faster(b);
      b.status({ position: 2, rate: 1.5 });
      b.listening.seek(20);
      b.status({ position: 2.2, rate: 1 });
      expect(b.rate).not.toHaveBeenCalled();
      await flush();
      b.status({ position: 20, rate: 1 });
      expect(b.rate).toHaveBeenCalledTimes(1);
      b.listening.stop();
    });
  });
});
