import { ContentApiError } from '@huma/contracts';
import type { ContentApi } from '@huma/contracts';
import { createSession, SessionError } from '@huma/remote-api';
import type { Credentials, Hopping } from '@huma/remote-api';
import { isRecord } from '@huma/unknown';
import { fetch as fetchByHops } from 'expo/fetch';
import { CONTENT_SOURCE } from '../config';
import { keychain, keychainCredentials, KEYCHAIN_KEYS } from '../lib/storage';
import type { StateStorage } from '../lib/storage';

/**
 * The reader's own connection to the journal's service: the token their login earned, and where it is kept.
 *
 * It is one string and three ways to change it, and no React state at all: what re-paints a screen when a reader signs
 * in is a store of the feature that owns that screen, which is where this app keeps state. Here is the other side —
 * what the client of the service asks at every request, which must answer without a hook, from anywhere, and answer
 * the same to everyone. A store that wants to follow it watches it, rather than taking a copy at its first line: the
 * token can go without anyone having pressed anything, when the service stops honouring it.
 *
 * Opening the connection takes what the reader types and nothing else: the journal keeps its accounts at Qiota, and the
 * walk from there to a token (`createSession`) asks for no key of the app and for no word on the phone. So every build
 * that reads the service offers to sign in, and a build that reads the simulated corpus opens no connection and offers
 * none (ADR-0048).
 */

/** A reader as the app holds them: the token the client carries, the ways it changes, and a way to follow it. */
export type Reader = Readonly<{
  /**
   * Whether this build opens a connection to the journal's service at all.
   *
   * A screen reads it to know whether to offer signing in. Every build that reads the service does; a build reading
   * the simulated corpus opens no connection, and offering one would be a button with nothing behind it.
   */
  offered: () => boolean;
  token: () => string | undefined;
  signIn: (credentials: Credentials) => Promise<void>;
  signOut: () => void;
  /**
   * Reopens the connection from the credentials kept at sign-in, and answers whether it opened.
   *
   * A token lives three days, and past that a login is the only way to another this app was seen to have (ADR-0048).
   * So when the service stops honouring the token, the app opens the connection again with the login it kept, rather
   * than sign the subscriber out in the middle of reading (ADR-0042). It answers `false`, and keeps nothing, when
   * there are no credentials to try or the service refuses them — a password changed since — and the caller then
   * signs out. It is the same subscriber throughout, so the token it earns is held without telling any watcher.
   */
  reopen: () => Promise<boolean>;
  /** Calls `whenChanged` whenever the token does, and answers with what stops watching. */
  watch: (whenChanged: () => void) => () => void;
}>;

/** Why a connection did not open, as the two things a screen has to say about it. */
export type Refusal = 'refused' | 'unavailable';

/**
 * What a screen says of a connection that did not open.
 *
 * The service tells a wrong password apart from a service that would not answer, and a reader is owed that difference:
 * one is something to correct, the other something to wait out. Everything else — a reply no reading understands, a
 * network that never left the phone — reads as the service not answering, which is what it amounts to from here.
 */
export const refusalOf = (reason: unknown): Refusal =>
  reason instanceof SessionError && reason.code === 'refused' ? 'refused' : 'unavailable';

/**
 * A reader over one way of walking to a token, or none for a build that opens no connection, and one place on the disk.
 *
 * The disk is read once, at the first line, and held in memory after: the client asks for the token at every request,
 * which is a synchronous question, and a read of the disk each time would be one store call per request. The two are
 * written together whenever the token changes, so a phone that restarts opens where it left off, and whoever is
 * watching is told in the same breath.
 */
export const createReader = <Signal>(
  ports: Hopping<Signal> | undefined,
  disk: StateStorage,
  credentialsDisk: StateStorage,
): Reader => {
  const session = ports === undefined ? undefined : createSession(ports);
  let held = disk.getItem(KEYCHAIN_KEYS.readerToken) ?? undefined;
  const watchers = new Set<() => void>();

  /** The credentials kept at sign-in, read back to reopen a dead connection, or none when none were kept. */
  const keptCredentials = (): Credentials | null => {
    const stored = credentialsDisk.getItem(KEYCHAIN_KEYS.readerCredentials);
    if (stored === null) {
      return null;
    }
    try {
      const read: unknown = JSON.parse(stored);
      const login = isRecord(read) ? read['login'] : undefined;
      const password = isRecord(read) ? read['password'] : undefined;
      return typeof login === 'string' && typeof password === 'string' ? { login, password } : null;
    } catch {
      return null;
    }
  };

  /** Writes the token down, in memory and on the disk, so a phone that restarts opens on it, and says whether it moved. */
  const write = (token: string | undefined): boolean => {
    if (token === held) {
      return false;
    }
    held = token;
    if (token === undefined) {
      disk.removeItem(KEYCHAIN_KEYS.readerToken);
    } else {
      disk.setItem(KEYCHAIN_KEYS.readerToken, token);
    }
    return true;
  };

  /** Writes the token down and tells whoever is watching: this is a different reader from the one before. */
  const hold = (token: string | undefined): void => {
    if (write(token)) {
      for (const watcher of [...watchers]) {
        watcher();
      }
    }
  };

  /**
   * The reopen under way, so several reads that failed on the same dead token reopen the connection once between them.
   *
   * A screen showing three lists fails three times at once on a token the service answers `401`; without this each would
   * open its own connection, three logins for one dead token. The promise is cleared when it settles, so the next
   * expiry — three days on — opens a fresh one.
   */
  let reopening: Promise<boolean> | undefined;

  return {
    offered: () => session !== undefined,
    token: () => held,
    /**
     * Signs the reader in with what they typed, holds what their login earned, and keeps the credentials in the
     * keystore so a connection can be reopened when the token dies. A build that opens no connection says so as the
     * service's own refusals are said, so a screen has one thing to read rather than two. The credentials are kept
     * only once the journal has accepted them, so a wrong password is never written; they go to the keystore and
     * nowhere else, and are erased the moment the reader signs out (ADR-0042).
     */
    signIn: async (credentials: Credentials): Promise<void> => {
      if (session === undefined) {
        throw new SessionError('unavailable', 'cette build n’ouvre aucune connexion au service');
      }
      const token = await session.open(credentials);
      credentialsDisk.setItem(KEYCHAIN_KEYS.readerCredentials, JSON.stringify(credentials));
      hold(token);
    },
    signOut: () => {
      credentialsDisk.removeItem(KEYCHAIN_KEYS.readerCredentials);
      hold(undefined);
    },
    reopen: async (): Promise<boolean> => {
      reopening ??= (async (): Promise<boolean> => {
        const credentials = keptCredentials();
        if (session === undefined || credentials === null) {
          return false;
        }
        const dead = held;
        try {
          const fresh = await session.open(credentials);
          // The same subscriber, one token later: held without notifying a watcher, so the paper they were reading
          // stays in the cache (ADR-0042). Only in the place of the token that died, though: a reader who signed out
          // while the walk was under way is not signed back in by it.
          if (held === dead) {
            write(fresh);
          }
          return held !== undefined;
        } catch {
          // A service that will not answer is a `false`, not a throw: the caller signs out and the reader is shown a
          // way back in, rather than a screen that never ends. Unless they signed in anew meanwhile, which that
          // sign-out would undo.
          return held !== undefined && held !== dead;
        }
      })().finally(() => {
        reopening = undefined;
      });
      return reopening;
    },
    watch: (whenChanged: () => void) => {
      watchers.add(whenChanged);
      return () => {
        watchers.delete(whenChanged);
      };
    },
  };
};

/**
 * The same content, with one thing more: a reading the service refuses under this reader's dead token reopens the
 * connection and asks again, or, failing that, forgets the token (ADR-0042).
 *
 * The service answers `401` to a token it no longer honours, free article or not. A token lives three days, so a
 * subscriber who leaves the app for a weekend comes back to a dead one. The connection is reopened from the credentials
 * the keystore kept: it is the same subscriber, so the reading is asked again under the new token and they never see it
 * happen. Reopened once between the readings that failed together, not once each.
 *
 * When there is nothing to reopen with, or the service refuses the credentials — a password changed since — the token
 * is forgotten instead. `expired` is a cause another try can answer differently, because by then the token it failed
 * under is gone and the request goes out as anybody's: the reader sees a page load, not a wall, and the screens that
 * ask whether anyone is signed in say no, which by then is true.
 */
export const forgettingDeadTokens = (api: ContentApi, reader: Reader): ContentApi => {
  const throughExpiry = async <Value>(read: () => Promise<Value>): Promise<Value> => {
    try {
      return await read();
    } catch (reason: unknown) {
      if (reason instanceof ContentApiError && reason.code === 'expired') {
        if (await reader.reopen()) {
          // Reopened under the same subscriber: ask again, once. A second expiry is left to propagate rather than
          // reopen anew — a fresh token cannot already be dead, so a second one is a loop, not a retry.
          return read();
        }
        reader.signOut();
      }
      throw reason;
    }
  };
  return {
    getSections: async () => throughExpiry(async () => api.getSections()),
    getFeed: async (query) => throughExpiry(async () => api.getFeed(query)),
    getLiveFeed: async (query) => throughExpiry(async () => api.getLiveFeed(query)),
    getArticle: async (id) => throughExpiry(async () => api.getArticle(id)),
    getRecording: async (id) => throughExpiry(async () => api.getRecording(id)),
    findArticle: async (page) => throughExpiry(async () => api.findArticle(page)),
    search: async (query) => throughExpiry(async () => api.search(query)),
  };
};

/**
 * One step of the walk to a token over the platform's network, with the abort and the timer the deadline needs.
 *
 * It goes through Expo's `fetch` and not the global one, for the one thing only the first does: hand back a
 * redirection rather than follow it. React Native's own follows every one of them, to the address of the app the
 * walk ends on, which no network can reach — and the token written in it would be lost with the error. Cookies are
 * the walk's to carry, by hand, from one step to the next: the phone's own jar would keep a session at the accounts'
 * host that no sign-out of this app could reach.
 *
 * The other two ports are the ones the read client is handed, and for the same reason: the platform bounds nothing,
 * so a login to a host that takes the request and never answers would never come back — and the screen waiting on it
 * holds the only button that could sign the reader in.
 */
const HOPPING: Hopping<AbortSignal> = {
  hop: async (address, { headers, body, signal }) => {
    const reply = await fetchByHops(address, {
      ...(body === undefined ? { method: 'GET' } : { method: 'POST', body }),
      headers,
      signal,
      redirect: 'manual',
      credentials: 'omit',
    });
    return { status: reply.status, header: (name) => reply.headers.get(name) };
  },
  abortable: () => new AbortController(),
  after: (delay, then) => {
    const timer = setTimeout(then, delay);
    return () => {
      clearTimeout(timer);
    };
  },
};

/**
 * The reader of this build: the platform's network, for a build that reads the service and no other, and the phone's
 * own keystore.
 *
 * The token and the credentials both go to the keystore and not to the store the rest of the app writes to. The rest
 * is a preference or a page of the paper, and a phone that loses either loses nothing anyone wanted; these two are
 * what prove a subscription belongs to whoever is holding the phone, and reopen it when its token dies.
 */
export const READER: Reader = createReader(
  CONTENT_SOURCE === 'service' ? HOPPING : undefined,
  keychain,
  keychainCredentials,
);
