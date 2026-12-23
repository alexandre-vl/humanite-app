import { expect, test } from 'vitest';
import { DEADLINE } from './deadline.ts';
import { createSession, SessionError } from './session.ts';
import type { Credentials, Hop, Hopping } from './session.ts';
import { CLIENT_NAME } from './transport.ts';

/** A test account: fake through and through, so no secret-shaped value ever sits in a tracked file. */
const CREDENTIALS: Credentials = { login: 'reader+huma@example.org', password: 'un mot & un autre' };

/** Where the journal's service takes Qiota's answer, and the address of the app the walk ends on. */
const CALLBACK = 'https://api.humanite.fr/v1/qiota/callback';
const ARRIVAL = 'humanite://auth/callback';

type Sent = Readonly<{ address: string; headers: Readonly<Record<string, string>>; body: string | undefined }>;

/** The deadline as a test drives it: nothing fires unless the test fires it, and a request is told when it is let go. */
type Driven = Hopping<number> &
  Readonly<{ sent: Sent[]; timers: (() => void)[]; waited: number[]; aborted: () => boolean }>;

/** A step answered: a redirection to `location`, with the cookies it sets, on one line as a platform joins them. */
const redirecting = (location: string, cookies?: string): Hop => ({
  status: 302,
  header: (name) => {
    const held: Readonly<Record<string, string | undefined>> = { location, 'set-cookie': cookies };
    return held[name.toLowerCase()] ?? null;
  },
});

/** A step answered with `status` and no header at all. */
const answering = (status: number): Hop => ({ status, header: () => null });

/** Ports that answer a queue of steps in order and keep what they were sent, so a test can read both. */
const hopping = (replies: readonly Hop[]): Driven => {
  const queue = [...replies];
  const sent: Sent[] = [];
  const timers: (() => void)[] = [];
  const waited: number[] = [];
  let letGo = false;
  return {
    sent,
    timers,
    waited,
    aborted: () => letGo,
    abortable: () => ({
      signal: 0,
      abort: () => {
        letGo = true;
      },
    }),
    after: (delay, then) => {
      waited.push(delay);
      timers.push(then);
      return () => {
        const at = timers.indexOf(then);
        if (at >= 0) {
          timers.splice(at, 1);
        }
      };
    },
    hop: async (address, { headers, body }) => {
      sent.push({ address, headers, body });
      const next = queue.shift();
      return next === undefined
        ? Promise.reject(new Error(`le banc a été envoyé vers ${address} sans réponse en réserve`))
        : Promise.resolve(next);
    },
  };
};

/** The error a promise failed with, read without an assertion narrowing it. */
const failedWith = async (work: Promise<unknown>): Promise<SessionError> => {
  const reason: unknown = await work.catch((raised: unknown) => raised);
  if (!(reason instanceof SessionError)) {
    throw new Error('attendu une SessionError');
  }
  return reason;
};

/** The walk of the capture, step by step: Qiota twice, the journal's service, then the app with its token. */
const WALK = [
  redirecting(
    '/api/v1/authorize?client_id=64e4a32d7e517&response_type=code',
    'PHPSESSID=abc123; expires=Wed, 06-Jan-2027 11:00:00 GMT; Max-Age=1209600; path=/; secure; HttpOnly, PHPSESSID=abc123; path=/',
  ),
  redirecting(`${CALLBACK}?code=un-code&state=`),
  redirecting(`${ARRIVAL}?access_token=en-tete.corps.signature&token_type=Bearer`),
];

test('a login walks from Qiota to the journal’s service to the app, and answers the token it ends on', async () => {
  const ports = hopping(WALK);
  expect(await createSession(ports).open(CREDENTIALS)).toBe('en-tete.corps.signature');
  expect(ports.sent.map(({ address }) => address)).toEqual([
    'https://sso.qiota.com/api/v1/login',
    'https://sso.qiota.com/api/v1/authorize?client_id=64e4a32d7e517&response_type=code',
    `${CALLBACK}?code=un-code&state=`,
  ]);
});

/** What was typed goes to the accounts' own host, in the body of one request, and is in no address. */
test('what the reader typed is sent once, encoded, and only to the journal’s accounts', async () => {
  const ports = hopping(WALK);
  await createSession(ports).open(CREDENTIALS);
  const [login, ...rest] = ports.sent;
  expect(login?.headers['content-type']).toBe('application/x-www-form-urlencoded');
  expect(login?.body).toContain('email=reader%2Bhuma%40example.org&password=un%20mot%20%26%20un%20autre&');
  expect(login?.body).toContain(`redirect_uri=${encodeURIComponent(CALLBACK)}`);
  expect(rest.map(({ body }) => body)).toEqual([undefined, undefined]);
  expect(ports.sent.filter(({ address }) => address.includes('reader'))).toEqual([]);
});

/** Qiota opens a session with the login and asks for it back at the next step; it sets it twice in one reply. */
test('the cookies a step sets go to the step after it, each once, and no further', async () => {
  const ports = hopping(WALK);
  await createSession(ports).open(CREDENTIALS);
  expect(ports.sent.map(({ headers }) => headers['cookie'])).toEqual([undefined, 'PHPSESSID=abc123', undefined]);
});

test('every step says which client takes it', async () => {
  const ports = hopping(WALK);
  await createSession(ports).open(CREDENTIALS);
  expect(ports.sent.map(({ headers }) => headers['user-agent'])).toEqual(ports.sent.map(() => CLIENT_NAME));
});

test('a pair Qiota does not know is refused, wherever on the walk it says so', async () => {
  for (const said of [
    [redirecting(`${CALLBACK}?error=bad_credential`)],
    [redirecting('/api/v1/authorize?x=1'), redirecting(`${CALLBACK}?state=&error=bad_credential`)],
    [redirecting(`${CALLBACK}?code=un-code`), redirecting(`${ARRIVAL}?error=bad_credential`)],
  ]) {
    expect((await failedWith(createSession(hopping(said)).open(CREDENTIALS))).code).toBe('refused');
  }
});

/** Only one word says the pair is wrong: telling a reader to type it again for any other would be sending them round. */
test('any other error of the walk is the journal not opening, and not a wrong password', async () => {
  const ports = hopping([redirecting(`${CALLBACK}?error=server_error`)]);
  expect((await failedWith(createSession(ports).open(CREDENTIALS))).code).toBe('unavailable');
});

/** A code or a cookie sent to a stranger is a reader's connection handed over: the walk stops, and nothing is sent. */
test('a step that leads anywhere but to the journal and its accounts is not taken', async () => {
  for (const location of [
    'https://example.org/api/v1/authorize?code=un-code',
    '//example.org/api/v1/authorize',
    'https://sso.qiota.com.example.org/api/v1/authorize',
    'http://sso.qiota.com/api/v1/authorize',
    `${CALLBACK}.example.org?code=un-code`,
    'https://api.humanite.fr/v1/me/profile?code=un-code',
    'humanite://auth/callback2?access_token=un-jeton',
    '',
  ]) {
    const ports = hopping([redirecting(location)]);
    expect((await failedWith(createSession(ports).open(CREDENTIALS))).code).toBe('malformed');
    expect(ports.sent).toHaveLength(1);
  }
});

test('a walk that goes round in circles is ended', async () => {
  const ports = hopping(Array.from({ length: 20 }, () => redirecting('/api/v1/authorize')));
  expect((await failedWith(createSession(ports).open(CREDENTIALS))).code).toBe('malformed');
  expect(ports.sent.length).toBeLessThan(10);
});

test('an arrival without a token, or with one no request could carry, opens nothing', async () => {
  for (const arrival of [
    ARRIVAL,
    `${ARRIVAL}?access_token=`,
    `${ARRIVAL}?access_token=%`,
    `${ARRIVAL}?access_token=jeton%0Asuite`,
    `${ARRIVAL}?token=un-jeton`,
  ]) {
    const ports = hopping([redirecting(arrival)]);
    expect((await failedWith(createSession(ports).open(CREDENTIALS))).code).toBe('malformed');
  }
});

test('a service that will not answer is unavailable, and one that answers a page where a step was due is not read', async () => {
  for (const [status, code] of [
    [408, 'unavailable'],
    [429, 'unavailable'],
    [500, 'unavailable'],
    [503, 'unavailable'],
    [200, 'malformed'],
    [403, 'malformed'],
  ] as const) {
    expect((await failedWith(createSession(hopping([answering(status)])).open(CREDENTIALS))).code).toBe(code);
  }
});

/**
 * The failure that stranded a reader: a network that takes a request and never answers. The platform bounds nothing,
 * so without a deadline of its own the promise never settles, and a screen waiting on it waits for the life of the
 * app — with the one button that could sign the reader in saying it is already trying.
 */
test('a service that takes a login and never answers is let go on the deadline', async () => {
  const ports: Driven = { ...hopping([]), hop: async () => new Promise<never>(() => undefined) };
  const opened = failedWith(createSession(ports).open(CREDENTIALS));
  expect(ports.waited).toEqual([DEADLINE]);
  for (const fire of [...ports.timers]) {
    fire();
  }
  expect((await opened).code).toBe('unavailable');
  expect(ports.aborted()).toBe(true);
});

/** A request the platform refused to make is the service not answering, not a shape nobody can read. */
test('a step the platform never made raises SessionError unavailable', async () => {
  const ports: Driven = { ...hopping([]), hop: async () => Promise.reject(new TypeError('Network request failed')) };
  expect((await failedWith(createSession(ports).open(CREDENTIALS))).code).toBe('unavailable');
});

/** An answer that came back in time leaves no timer behind, which would otherwise hold the process for fifteen seconds. */
test('a walk that ended cancels the deadline of its every step', async () => {
  const ports = hopping(WALK);
  await createSession(ports).open(CREDENTIALS);
  expect(ports.waited).toHaveLength(WALK.length);
  expect(ports.timers).toEqual([]);
});

/** An address of the walk can hold a code or the token itself, and a message ends up on a screen or in a report. */
test('no failure says an address, a code, or what the reader typed', async () => {
  const secrets = /https?:|humanite:\/\/|un-code|un-jeton|reader|un mot/u;
  for (const replies of [
    [redirecting('https://example.org/?code=un-code')],
    [redirecting(`${CALLBACK}?code=un-code&error=server_error`)],
    [redirecting(`${CALLBACK}?code=un-code`), answering(500)],
    [redirecting(`${ARRIVAL}?token=un-jeton`)],
    [],
  ]) {
    const failure = await failedWith(createSession(hopping(replies)).open(CREDENTIALS));
    expect(failure.message).not.toMatch(secrets);
  }
});
