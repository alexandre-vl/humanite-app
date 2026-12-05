import { createRemoteApi } from '@huma/remote-api';
import { forgettingDeadTokens, READER } from './reader';
import { noteSetAside } from './set-aside';
import type { Source } from './source';

/**
 * The journal's service, in the place of the corpus: the variant of `source.ts` a build reading the service bundles.
 *
 * It asks through the platform's own network — its `fetch`, its abort and its timers, which the client is handed
 * rather than reaching for. Cookies are left out: the service sets none the app needs, and a request that sent one
 * would speak for a session nobody opened. The one thing a request here ever speaks for is the reader themselves, by
 * the token their own login earned, handed in as a port and asked anew at every request — and handed back to the
 * reader whenever the service slides it to a later one, which is the same reader and not a new one (ADR-0041). It
 * draws no picture of the corpus, which this build does not carry and which nothing the service sends can name.
 */
export const SOURCE: Source = {
  name: 'service',
  content: forgettingDeadTokens(
    createRemoteApi<AbortSignal>({
      fetch: async (address, init) => {
        const reply = await fetch(address, {
          method: init.method ?? 'GET',
          headers: init.headers,
          signal: init.signal,
          credentials: 'omit',
        });
        // The headers are read through the platform's own lookup, which finds a name in any case, as the service
        // writes `X-User-Token` where the request sent `x-user-token`.
        return { status: reply.status, header: (name) => reply.headers.get(name), text: async () => reply.text() };
      },
      abortable: () => new AbortController(),
      after: (delay, then) => {
        const timer = setTimeout(then, delay);
        return () => {
          clearTimeout(timer);
        };
      },
      setAside: noteSetAside,
      token: () => READER.token(),
      renew: (sent, fresh) => {
        READER.renew(sent, fresh);
      },
    }),
    READER,
  ),
  corpusPicture: () => null,
};
