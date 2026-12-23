import { ContentApiError } from '@huma/contracts';
import type { ContentErrorCode } from '@huma/contracts';
import { beforeDeadline, DEADLINE } from './deadline.ts';
import type { Deadline } from './deadline.ts';
import { addressOf } from './routes.ts';
import type { Request } from './routes.ts';

/**
 * What the client needs of the platform, handed in rather than reached for.
 *
 * A package bundled into the app is compiled with no `fetch`, no timer and no abort in sight, and a client that reached
 * for the global `fetch` would reach the network from every test that loaded it. So the door hands the platform's own
 * in, and a test hands in ones it drives. The signal is whatever the platform's request is cancelled by: the client
 * carries it from `abortable` to `fetch` and never looks inside.
 */
export type Ports<Signal> = Deadline<Signal> &
  Readonly<{
    /** Asks an address with a `GET`, and answers with the status of the reply and a way to read its body as text. */
    fetch: (
      address: string,
      init: Readonly<{ headers: Readonly<Record<string, string>>; signal: Signal }>,
    ) => Promise<Reply>;
    /**
     * The token a reader's own login earned, or none while nobody has signed in.
     *
     * It is asked anew at every request, and never held: the client is built once, when the app starts, and a reader
     * signs in and out long after — a token read at build time would be the one there was then, which is none.
     */
    token: () => string | undefined;
  }>;

/** What the client reads of a reply: its status, and its body as the text it arrived as. */
export type Reply = Readonly<{ status: number; text: () => Promise<string> }>;

/**
 * The name this client goes by, wherever the journal's services are told who asks: this one's own, and never the
 * official client's. The service reads it on every request; the journal's alerts read it on every subscription this
 * app makes to them (ADR-0043).
 */
export const CLIENT_NAME = 'humanite-lecteur (client non officiel)';

/**
 * What every request says of itself: that it wants JSON, in French, and which client asks — this one, under a name of
 * its own and never the official client's. Nothing else: no origin, no cookie, no number standing for the phone, and
 * no word on what the reader has paid for, which is the service's to say and not the client's. ASCII only, OkHttp
 * failing a request whose header carries any other byte.
 */
export const HEADERS = {
  accept: 'application/json',
  'accept-language': 'fr-FR',
  'user-agent': CLIENT_NAME,
} as const;

/** The one header a request adds to those, and only for a token a reader's own login earned. */
const READER_HEADER = 'authorization';

/** Whether a header's value is one OkHttp will send: printable ASCII, and nothing else — an accent fails the request. */
export const isSendable = (value: string): boolean => /^[\x20-\x7e]*$/u.test(value);

/**
 * The cause a status of the service names, or `undefined` for a status that answered.
 *
 * A 401 is read together with what the request carried, because the same status means two opposite things. Asked for by
 * nobody, it says the thing is not this reader's to have. Asked for under a reader's own token, it says the service no
 * longer honours that token — the reader is a subscriber whose connection died — and the app has something to do about
 * it, which it has nothing to do about the other. A 403 is never about the token: the service knows who asks, and the
 * thing is not theirs. Read as a dead one, it would sign out a reader whose connection is fine.
 *
 * Measured on 23/12/2026: an article or its recording asked for under a token the service cannot read is answered `401`,
 * `invalid_token`; a recording asked for by someone who has not bought it, `403`, `not_entitled`.
 */
export const causeOf = (status: number, underToken: boolean): ContentErrorCode | undefined => {
  if (status >= 200 && status < 300) {
    return undefined;
  }
  if (status === 401 && underToken) {
    return 'expired';
  }
  if (status === 401 || status === 403) {
    return 'refused';
  }
  if (status === 404 || status === 410) {
    return 'not-found';
  }
  if (status === 408 || status === 429 || status >= 500) {
    return 'unavailable';
  }
  return 'malformed';
};

/** A reply read to the end of its body. */
type Answered = Readonly<{ status: number; text: string }>;

/**
 * Asks the service, and answers with what it said — or fails, naming the cause.
 *
 * The cause is read off the client's own state, never off the error the platform throws: its `fetch` rejects a request
 * let go by the deadline and one that never left the phone with errors told apart only by their message. So the
 * deadline is the client's, raced against the request rather than left to the platform to honour; a failure before it
 * is `offline`; a status names the rest; and a body that does not parse, from a service that only answers JSON, was
 * cut on the way — which the platform can hand over under a 200 — and is `unavailable`, which another try can mend.
 *
 * A reader who signed in is asked for as themselves: their token goes out with the request, as the bearer the service
 * reads. The service decides the rest — what a subscription pays for is granted there and read off `paywalled`, never
 * inferred here from the fact that a token was sent.
 *
 * `within` is the deadline: the service's own, unless a request has a reader waiting on a shorter one.
 */
export const ask = async <Signal>(
  ports: Ports<Signal>,
  request: Request,
  within: number = DEADLINE,
): Promise<unknown> => {
  const where = request.path;
  const reader = ports.token();
  const headers = reader === undefined ? HEADERS : { ...HEADERS, [READER_HEADER]: `Bearer ${reader}` };
  const answered = await beforeDeadline(
    ports,
    () => new ContentApiError('timeout', `${where} : aucune réponse en ${String(within / 1000)} s`),
    async (signal): Promise<Answered> => {
      try {
        const reply = await ports.fetch(addressOf(request), { headers, signal });
        return { status: reply.status, text: await reply.text() };
      } catch {
        throw new ContentApiError('offline', `${where} : le service n’a pas été atteint`);
      }
    },
    within,
  );
  const cause = causeOf(answered.status, reader !== undefined);
  if (cause !== undefined) {
    throw new ContentApiError(cause, `${where} : statut ${String(answered.status)}`);
  }
  try {
    const answer: unknown = JSON.parse(answered.text);
    return answer;
  } catch {
    throw new ContentApiError('unavailable', `${where} : réponse coupée en route`);
  }
};
