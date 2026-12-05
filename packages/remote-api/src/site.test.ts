import { ContentApiError } from '@huma/contracts';
import type { ContentErrorCode } from '@huma/contracts';
import { expect, test } from 'vitest';
import { reply } from './bench.ts';
import { pieceOfPage, SITE_DEADLINE } from './site.ts';
import type { Ports, Reply } from './transport.ts';
import { CLIENT_NAME } from './transport.ts';

const PAGE =
  'https://www.humanite.fr/monde/afd/elections-en-allemagne-victoire-de-la-gauche-percee-de-lafd-et-crise-pour-merz';

/**
 * The headers the site answered for that page on 05/12/2026, as they came: three `Link` headers, joined by the
 * platform into one value the way `Headers.get` joins a header sent several times.
 */
const LINKS = [
  '<https://www.humanite.fr/wp-json/>; rel="https://api.w.org/"',
  '<https://www.humanite.fr/wp-json/wp/v2/posts/3861029>; rel="alternate"; title="JSON"; type="application/json"',
  '<https://www.humanite.fr/?p=3861029>; rel=shortlink',
].join(', ');

type Asked = Readonly<{ address: string; headers: Readonly<Record<string, string>>; method: string | undefined }>;

/** Ports whose `fetch` answers `answer`, holding every request made, and a deadline `late` decides to pass or not. */
const portsOf = (
  answer: () => Promise<Reply>,
  late = false,
): Readonly<{ ports: Ports<number>; asked: Asked[]; waited: number[] }> => {
  const asked: Asked[] = [];
  const waited: number[] = [];
  const ports: Ports<number> = {
    fetch: async (address, init) => {
      asked.push({ address, headers: init.headers, method: init.method });
      return answer();
    },
    abortable: () => ({ signal: 0, abort: () => undefined }),
    after: (delay, then) => {
      waited.push(delay);
      if (late) {
        then();
      }
      return () => undefined;
    },
    token: () => 'jeton-du-lecteur',
    renew: () => undefined,
  };
  return { ports, asked, waited };
};

const causeOfFailure = async (read: Promise<unknown>): Promise<ContentErrorCode | 'answered'> => {
  try {
    await read;
    return 'answered';
  } catch (error) {
    return error instanceof ContentApiError ? error.code : 'answered';
  }
};

test('pieceOfPage reads the number the site files the page’s piece under, off its short address', async () => {
  const { ports, asked } = portsOf(async () => reply(200, '', { link: LINKS }));
  expect(await pieceOfPage(ports, PAGE)).toBe('3861029');
  expect(asked).toEqual([{ address: PAGE, headers: { 'user-agent': CLIENT_NAME }, method: 'HEAD' }]);
});

test('pieceOfPage asks the page alone, and carries no token of the reader’s', async () => {
  const { ports, asked } = portsOf(async () => reply(200, '', { link: LINKS }));
  await pieceOfPage(ports, PAGE);
  expect(Object.keys(asked[0]?.headers ?? {})).toEqual(['user-agent']);
});

test('pieceOfPage asks an old link to the journal at the address the site serves it on', async () => {
  const { ports, asked } = portsOf(async () => reply(200, '', { link: LINKS }));
  expect(await pieceOfPage(ports, PAGE.replace('https://www.', 'http://'))).toBe('3861029');
  expect(asked.map((each) => each.address)).toEqual([PAGE]);
});

test('pieceOfPage asks nothing of an address that is no page of the journal', async () => {
  const { ports, asked } = portsOf(async () => reply(200, '', { link: LINKS }));
  for (const address of [
    'https://example.org/monde/afd/un-article',
    'https://www.humanite.fr/',
    'https://boutique.humanite.fr/abonnement',
    'https://humanite.fr.example.org/monde/afd/un-article',
  ]) {
    expect(await pieceOfPage(ports, address)).toBeNull();
  }
  expect(asked).toEqual([]);
});

test('pieceOfPage names no piece for a page the site no longer has', async () => {
  const { ports } = portsOf(async () => reply(404, ''));
  expect(await pieceOfPage(ports, PAGE)).toBeNull();
});

test('pieceOfPage names no piece for a page whose reply names none, or names one on another site', async () => {
  for (const link of [
    '<https://www.humanite.fr/wp-json/>; rel="https://api.w.org/"',
    '<https://example.org/?p=3861029>; rel=shortlink',
    '<https://www.humanite.fr/?p=abc>; rel=shortlink',
  ]) {
    const { ports } = portsOf(async () => reply(200, '', { link }));
    expect(await pieceOfPage(ports, PAGE)).toBeNull();
  }
  const { ports } = portsOf(async () => reply(200, ''));
  expect(await pieceOfPage(ports, PAGE)).toBeNull();
});

test('pieceOfPage names the cause of a page it could not ask', async () => {
  expect(await causeOfFailure(pieceOfPage(portsOf(async () => reply(503, '')).ports, PAGE))).toBe('unavailable');
  expect(await causeOfFailure(pieceOfPage(portsOf(async () => reply(403, '')).ports, PAGE))).toBe('refused');
  expect(
    await causeOfFailure(pieceOfPage(portsOf(async () => Promise.reject(new TypeError('Network'))).ports, PAGE)),
  ).toBe('offline');
});

test('pieceOfPage lets a page go after the site’s own deadline, shorter than the service’s', async () => {
  const { ports, waited } = portsOf(async () => new Promise<Reply>(() => undefined), true);
  expect(await causeOfFailure(pieceOfPage(ports, PAGE))).toBe('timeout');
  expect(waited).toEqual([SITE_DEADLINE]);
});
