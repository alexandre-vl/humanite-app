import { beforeDeadline, DEADLINE } from './deadline.ts';
import type { Deadline } from './deadline.ts';
import { SERVICE, SERVICE_ROOT } from './routes.ts';
import { CLIENT_NAME, isSendable } from './transport.ts';

/**
 * Opening a subscriber's connection to the journal's service, so the app reads what their subscription pays for.
 *
 * The journal keeps its accounts at Qiota, and its app signs a reader in there: what they typed is posted to Qiota,
 * which sends the client from address to address — to its own authorization, to the journal's service, and last to an
 * address of the app that carries the token the service will read. It is OAuth's authorization code, walked without a
 * browser, as the official client walks it: measured on the two connections of a capture of 23/12/2026. No secret of
 * the client is asked for on the way, and no word on the phone: what opens the door is what the reader typed.
 *
 * This is not the read client `createRemoteApi` builds: that one asks the service, and carries the token this earns.
 *
 * Every step is held to the same deadline the reads are, and for a sharper reason: a reading that never comes back
 * leaves a screen loading, which a reader can leave, while a login that never comes back leaves them signed out in
 * front of the one button that could sign them in. Everything raised here is a `SessionError`, the platform's own
 * failures included, so a screen has one shape of thing to read — and none of them carries an address, since an
 * address of this walk can hold the token it ends on.
 */

/** Why opening a connection failed, as the one word a screen branches on — the causes `ContentApiError` names, less. */
export type SessionErrorCode = 'refused' | 'unavailable' | 'malformed';

/** An error raised while opening a connection, tagged with a code the caller can branch on. */
export class SessionError extends Error {
  readonly code: SessionErrorCode;
  constructor(code: SessionErrorCode, message: string) {
    super(message);
    this.name = 'SessionError';
    this.code = code;
  }
}

/**
 * What a step of the walk answered: its status, and one of its headers by name, whatever case either is written in, or
 * `null` for a header the reply lacks. Its body is left where it is: nothing on the way is said in one.
 */
export type Hop = Readonly<{ status: number; header: (name: string) => string | null }>;

/**
 * One step out and its reply, with the two ports every request of this package is held by: a way to call it off, and
 * a way to run something later.
 *
 * The step is a `POST` when it is given a body, and a `GET` when it is given none. It must not follow a redirection:
 * the walk is nothing but redirections, its last one leads to an address no platform can ask, and a platform that
 * followed them would drop the cookies one step gives for the next.
 */
export type Hopping<Signal> = Deadline<Signal> &
  Readonly<{
    hop: (
      address: string,
      init: Readonly<{ headers: Readonly<Record<string, string>>; body?: string; signal: Signal }>,
    ) => Promise<Hop>;
  }>;

/** What a reader types: the address of their account and its password. */
export type Credentials = Readonly<{ login: string; password: string }>;

/** Where the journal's accounts are. */
const ACCOUNTS = 'https://sso.qiota.com';

/** The address of the journal's service Qiota sends its answer to, whether it lets the reader in or not. */
const CALLBACK = `${SERVICE}${SERVICE_ROOT}/qiota/callback`;

/** The address of the app the walk ends on, which carries the token. Nothing asks it: it is where the reading stops. */
const ARRIVAL = 'humanite://auth/callback';

/**
 * What the journal's app is to Qiota: its number there, and the site its accounts are filed under. Neither is a
 * secret: both are written in the address of the journal's own sign-in page, which any browser shows.
 */
const APPLICATION = { client_id: '64e4a32d7e517', referer: '3veQL3Ef9t' } as const;

/** The word Qiota answers a pair it does not know with, whether the account or its password is what it does not know. */
const BAD_CREDENTIAL = 'bad_credential';

/** How many redirections a walk may take, the capture's having taken three: past that it is going round in circles. */
const STEPS = 6;

/** Pairs as a form or a query carries them, each name and each value encoded. */
const encoded = (pairs: Readonly<Record<string, string>>): string =>
  Object.entries(pairs)
    .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`)
    .join('&');

/** What `address` carries under `name` in its query, or `undefined` for a name it does not carry or cannot be read. */
const carriedBy = (address: string, name: string): string | undefined => {
  const pair = (address.split('#')[0] ?? '')
    .split('?')
    .slice(1)
    .join('?')
    .split('&')
    .find((each) => each.startsWith(`${name}=`));
  if (pair === undefined) {
    return undefined;
  }
  try {
    return decodeURIComponent(pair.slice(name.length + 1));
  } catch {
    return undefined;
  }
};

/** Whether `address` is `page`, with or without a query. */
const leadsTo = (address: string, page: string): boolean => address === page || address.startsWith(`${page}?`);

/**
 * The next address of the walk, from the one it is at: Qiota writes one of its own as a path alone. Only its own
 * addresses and the journal's callback are ever followed: whatever else a reply points at is not this walk's, and a
 * code or a cookie sent there would be a reader's connection handed to a stranger. `null` for such an address.
 */
const onwards = (location: string): string | null => {
  const address = /^\/(?!\/)/u.test(location) ? `${ACCOUNTS}${location}` : location;
  return leadsTo(address, ARRIVAL) || leadsTo(address, CALLBACK) || address.startsWith(`${ACCOUNTS}/`) ? address : null;
};

/**
 * The cookies a reply sets, as the header the next step sends them back in, or nothing when it sets none.
 *
 * A platform hands several `set-cookie` over as one line, joined by commas, and a date in one holds a comma of its
 * own: a cookie begins where a comma is followed by a name and its `=`. Qiota sets its session twice in one reply, the
 * same both times, and it is sent back once.
 */
const cookiesOf = (reply: Hop): Readonly<Record<string, string>> => {
  const held = new Map<string, string>();
  for (const each of (reply.header('set-cookie') ?? '').split(/,(?=\s*[^;,=\s]+=)/u)) {
    const [name = '', ...value] = (each.split(';')[0] ?? '').trim().split('=');
    if (name !== '') {
      held.set(name, value.join('='));
    }
  }
  return held.size === 0 ? {} : { cookie: [...held].map(([name, value]) => `${name}=${value}`).join('; ') };
};

/** A connection to the journal's service: what a reader typed, turned into the token their reads will carry. */
export type Session = Readonly<{ open: (credentials: Credentials) => Promise<string> }>;

/**
 * A connection to the journal's service, over `ports`.
 *
 * `open` is what a screen calls with what a reader typed. It answers the token the reads carry, good for three days —
 * or raises a `SessionError` a screen can read: a pair Qiota does not know is `refused`, a service that will not
 * answer is `unavailable`, and a walk that ends anywhere but at the app is `malformed`.
 */
export const createSession = <Signal>(ports: Hopping<Signal>): Session => {
  /** One step, held to the deadline: where it leads, and the cookies the step after it sends back. */
  const step = async (
    address: string,
    cookies: Readonly<Record<string, string>>,
    body?: string,
  ): Promise<Readonly<{ to: string; cookies: Readonly<Record<string, string>> }>> => {
    const reply = await beforeDeadline(
      ports,
      () => new SessionError('unavailable', `le service n’a pas répondu en ${String(DEADLINE / 1000)} s`),
      async (signal) => {
        const headers = { 'user-agent': CLIENT_NAME, ...cookies };
        try {
          return await ports.hop(
            address,
            body === undefined
              ? { headers, signal }
              : { headers: { ...headers, 'content-type': 'application/x-www-form-urlencoded' }, body, signal },
          );
        } catch {
          throw new SessionError('unavailable', 'le service n’a pas été atteint');
        }
      },
    );
    if (reply.status < 300 || reply.status >= 400) {
      throw new SessionError(
        reply.status === 408 || reply.status === 429 || reply.status >= 500 ? 'unavailable' : 'malformed',
        `le service a répondu ${String(reply.status)}`,
      );
    }
    const to = onwards(reply.header('location') ?? '');
    if (to === null) {
      throw new SessionError('malformed', 'le service renvoie vers une adresse qui n’est pas la sienne');
    }
    return { to, cookies: cookiesOf(reply) };
  };

  const open = async ({ login, password }: Credentials): Promise<string> => {
    let at = await step(
      `${ACCOUNTS}/api/v1/login`,
      {},
      encoded({
        email: login,
        password,
        response_type: 'code',
        scope: 'email',
        redirect_uri: CALLBACK,
        error_uri: CALLBACK,
        uri_referer: ARRIVAL,
        ...APPLICATION,
      }),
    );
    for (let taken = 0; taken < STEPS; taken += 1) {
      const error = carriedBy(at.to, 'error');
      if (error !== undefined) {
        throw error === BAD_CREDENTIAL
          ? new SessionError('refused', 'le journal ne reconnaît pas cette adresse et ce mot de passe')
          : new SessionError('unavailable', 'le journal n’a pas ouvert la connexion');
      }
      if (leadsTo(at.to, ARRIVAL)) {
        const token = carriedBy(at.to, 'access_token') ?? '';
        if (token === '' || !isSendable(token)) {
          throw new SessionError('malformed', 'le journal a ouvert la connexion sans en donner le jeton');
        }
        return token;
      }
      at = await step(at.to, at.cookies);
    }
    throw new SessionError('malformed', 'le service renvoie d’une adresse à l’autre sans finir');
  };

  return { open };
};
