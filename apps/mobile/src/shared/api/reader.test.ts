import { ARTICLE_ID, ContentApiError, QUESTION } from '@huma/contracts';
import type { ContentApi } from '@huma/contracts';
import { SessionError } from '@huma/remote-api';
import type { Hop, Hopping } from '@huma/remote-api';
import { describe, expect, it } from '@jest/globals';
import type { StateStorage } from '../lib/storage';
import { createReader, forgettingDeadTokens, refusalOf } from './reader';

/** A disk that holds one string in memory, and says what it was asked to write. */
const disk = (initial?: string): StateStorage & { held: () => string | null } => {
  let held = initial ?? null;
  return {
    held: () => held,
    getItem: () => held,
    setItem: (...[, value]) => {
      held = value;
    },
    removeItem: () => {
      held = null;
    },
  };
};

/** Where the walk to a token ends when the journal opened a connection, and where it ends when it refused one. */
const arrivingWith = (token: string): string => `humanite://auth/callback?access_token=${token}&token_type=Bearer`;
const REFUSED = 'https://api.humanite.fr/v1/qiota/callback?error=bad_credential';

/** A walk to a token that ends, one login after another, at the addresses handed in; past them, the network is out. */
const hopping = (ends: readonly string[]): Hopping<number> => {
  const queue = [...ends];
  return {
    abortable: () => ({ signal: 0, abort: () => undefined }),
    after: () => () => undefined,
    hop: async (): Promise<Hop> => {
      const next = queue.shift();
      if (next === undefined) {
        throw new Error('la sonde a été envoyée sans réponse en réserve');
      }
      return Promise.resolve({ status: 302, header: (name) => (name === 'location' ? next : null) });
    },
  };
};

const OPENED = [arrivingWith('jeton-de-labonne')];

/** A connection reopened once: the sign-in earns one token, the reopen a different one, so the reopen is visible. */
const REOPENED = [...OPENED, arrivingWith('jeton-rouvert')];

describe('createReader', () => {
  it('n’a aucun jeton tant que personne ne s’est connecté', () => {
    expect(createReader(hopping([]), disk(), disk()).token()).toBeUndefined();
  });

  it('rouvre sur le jeton que le téléphone gardait', () => {
    expect(createReader(hopping([]), disk('jeton-garde'), disk()).token()).toBe('jeton-garde');
  });

  it('tient le jeton et garde les identifiants, en mémoire et sur le disque', async () => {
    const kept = disk();
    const credentials = disk();
    const reader = createReader(hopping(OPENED), kept, credentials);
    await reader.signIn({ login: 'lecteur@example.org', password: 'un-mot-de-passe' });
    expect(reader.token()).toBe('jeton-de-labonne');
    expect(kept.held()).toBe('jeton-de-labonne');
    // Kept so the connection can be reopened when the token dies (ADR-0042); at the keystore, never in the clear store.
    expect(JSON.parse(credentials.held() ?? 'null')).toEqual({
      login: 'lecteur@example.org',
      password: 'un-mot-de-passe',
    });
  });

  it('oublie le jeton et les identifiants à la déconnexion', async () => {
    const kept = disk();
    const credentials = disk();
    const reader = createReader(hopping(OPENED), kept, credentials);
    await reader.signIn({ login: 'lecteur@example.org', password: 'un-mot-de-passe' });
    reader.signOut();
    expect(reader.token()).toBeUndefined();
    expect(kept.held()).toBeNull();
    expect(credentials.held()).toBeNull();
  });

  /** A refusal of the service reaches the screen as it was said, and a password the service rejected is never kept. */
  it('rend le refus du service tel qu’il l’a dit, et ne garde pas un mot de passe refusé', async () => {
    const credentials = disk();
    const reader = createReader(hopping([REFUSED]), disk(), credentials);
    const failed: unknown = await reader
      .signIn({ login: 'lecteur@example.org', password: 'faux' })
      .catch((reason: unknown) => reason);
    expect(failed).toBeInstanceOf(SessionError);
    if (!(failed instanceof SessionError)) {
      throw new Error('attendu une SessionError');
    }
    expect(failed.code).toBe('refused');
    expect(reader.token()).toBeUndefined();
    expect(credentials.held()).toBeNull();
  });

  /** A build that reads the simulated corpus has no service to open a connection to, and nothing to half-open. */
  it('refuse d’ouvrir une connexion quand la build ne lit pas le service', async () => {
    const reader = createReader(undefined, disk(), disk());
    await expect(reader.signIn({ login: 'lecteur@example.org', password: 'x' })).rejects.toMatchObject({
      code: 'unavailable',
    });
  });

  it('n’offre la connexion que dans une build qui lit le service', () => {
    expect(createReader(hopping([]), disk(), disk()).offered()).toBe(true);
    expect(createReader(undefined, disk(), disk()).offered()).toBe(false);
  });
});

describe('reopen', () => {
  const CREDENTIALS = { login: 'lecteur@example.org', password: 'un-mot-de-passe' };

  /**
   * Past three days a login is what earns a new token (ADR-0048), so the connection is reopened from the credentials the
   * keystore kept. It is the same subscriber, one token later, so it tells no watcher — what watches the token drops
   * the paper, and the paper is still theirs.
   */
  it('rouvre la connexion avec les identifiants gardés, sans prévenir personne', async () => {
    const reader = createReader(hopping(REOPENED), disk(), disk());
    await reader.signIn(CREDENTIALS);
    let changes = 0;
    reader.watch(() => {
      changes += 1;
    });
    expect(await reader.reopen()).toBe(true);
    expect(reader.token()).toBe('jeton-rouvert');
    expect(changes).toBe(0);
  });

  it('échoue, sans rien changer, quand aucun identifiant n’a été gardé', async () => {
    const reader = createReader(hopping([]), disk(), disk());
    expect(await reader.reopen()).toBe(false);
    expect(reader.token()).toBeUndefined();
  });

  /** A password changed since sign-in: the reopen fails, the old token is left for the door to forget. */
  it('échoue quand le service refuse les identifiants gardés', async () => {
    const refusing = [...OPENED, REFUSED];
    const reader = createReader(hopping(refusing), disk(), disk());
    await reader.signIn(CREDENTIALS);
    expect(await reader.reopen()).toBe(false);
    expect(reader.token()).toBe('jeton-de-labonne');
  });

  /** Several readings fail 401 at once; the connection is reopened once between them, not once each. */
  it('ne rouvre qu’une fois quand plusieurs lectures échouent ensemble', async () => {
    const reader = createReader(hopping(REOPENED), disk(), disk());
    await reader.signIn(CREDENTIALS);
    const results = await Promise.all([reader.reopen(), reader.reopen(), reader.reopen()]);
    expect(results).toEqual([true, true, true]);
    expect(reader.token()).toBe('jeton-rouvert');
  });

  /** The walk takes a second, and the button that signs out is there all along: what it earns must not undo it. */
  it('ne reconnecte pas un lecteur qui s’est déconnecté pendant la reconnexion', async () => {
    const tokens = disk();
    const reader = createReader(hopping(REOPENED), tokens, disk());
    await reader.signIn(CREDENTIALS);
    const reopened = reader.reopen();
    reader.signOut();
    expect(await reopened).toBe(false);
    expect(reader.token()).toBeUndefined();
    expect(tokens.held()).toBeNull();
  });
});

describe('refusalOf', () => {
  /** A wrong password is something to correct; everything else is something to wait out. */
  it('distingue le refus du service de son silence, et range le reste avec le silence', () => {
    expect(refusalOf(new SessionError('refused', 'le journal ne connaît pas ces identifiants'))).toBe('refused');
    expect(refusalOf(new SessionError('unavailable', 'le service a répondu 503'))).toBe('unavailable');
    expect(refusalOf(new SessionError('malformed', 'forme inattendue'))).toBe('unavailable');
    expect(refusalOf(new Error('la requête n’est jamais partie'))).toBe('unavailable');
    expect(refusalOf('rien du tout')).toBe('unavailable');
  });
});

describe('watch', () => {
  /** A token can go without anyone pressing anything, so whoever shows the connection follows it rather than copies it. */
  it('prévient à chaque changement du jeton, et se tait une fois qu’on ne l’écoute plus', async () => {
    const reader = createReader(hopping([...OPENED, ...OPENED]), disk(), disk());
    let changes = 0;
    const stop = reader.watch(() => {
      changes += 1;
    });
    await reader.signIn({ login: 'lecteur@example.org', password: 'un-mot-de-passe' });
    reader.signOut();
    expect(changes).toBe(2);
    stop();
    await reader.signIn({ login: 'lecteur@example.org', password: 'un-mot-de-passe' });
    expect(changes).toBe(2);
  });

  /** Signing out twice is one change, not two: what did not move is not news. */
  it('ne prévient de rien quand le jeton ne bouge pas', () => {
    const reader = createReader(hopping([]), disk(), disk());
    let changes = 0;
    reader.watch(() => {
      changes += 1;
    });
    reader.signOut();
    reader.signOut();
    expect(changes).toBe(0);
  });
});

describe('forgettingDeadTokens', () => {
  /** A content read whose answer never fails, so only the failing one below is doing anything. */
  const reading = (fails: ContentApiError | null): ContentApi => ({
    getSections: async () => (fails === null ? [] : Promise.reject(fails)),
    getFeed: async () => (fails === null ? { items: [], nextCursor: null } : Promise.reject(fails)),
    getLiveFeed: async () => (fails === null ? { items: [], nextCursor: null } : Promise.reject(fails)),
    getArticle: async () => Promise.reject(fails ?? new ContentApiError('not-found', 'rien')),
    getRecording: async () => Promise.reject(fails ?? new ContentApiError('not-found', 'rien')),
    findArticle: async () => (fails === null ? null : Promise.reject(fails)),
    search: async () => (fails === null ? { items: [], nextCursor: null } : Promise.reject(fails)),
  });

  /** Signed in, with a walk whose queue is exhausted, so a reopen has no reply and must fail. */
  const signedIn = async (): Promise<ReturnType<typeof createReader>> => {
    const reader = createReader(hopping(OPENED), disk(), disk());
    await reader.signIn({ login: 'lecteur@example.org', password: 'un-mot-de-passe' });
    return reader;
  };

  /**
   * The service answers 401 to a token it no longer honours, whatever article it is asked for, so a token left in
   * place costs a subscriber the free articles with the ones they pay for. With no reopen possible — here the walk is
   * spent — the token is forgotten and the reader signed out.
   */
  it('oublie le jeton quand la reconnexion échoue, faute de pouvoir la rouvrir', async () => {
    const reader = await signedIn();
    const door = forgettingDeadTokens(reading(new ContentApiError('expired', 'statut 401')), reader);
    await expect(door.getFeed({})).rejects.toMatchObject({ code: 'expired' });
    expect(reader.token()).toBeUndefined();
  });

  /**
   * The case this whole feature exists for: a subscriber comes back after a week, the token is dead, and the app
   * reopens from the kept credentials and serves the reading — they never see the dead token. The reader stays signed
   * in, under the token the reopen earned.
   */
  it('rouvre la connexion et sert la lecture quand le jeton a expiré', async () => {
    const reader = createReader(hopping(REOPENED), disk(), disk());
    await reader.signIn({ login: 'lecteur@example.org', password: 'un-mot-de-passe' });
    let calls = 0;
    const readingThenServing: ContentApi = {
      ...reading(null),
      getFeed: async () => {
        calls += 1;
        return calls === 1
          ? Promise.reject(new ContentApiError('expired', 'statut 401'))
          : Promise.resolve({ items: [], nextCursor: null });
      },
    };
    const door = forgettingDeadTokens(readingThenServing, reader);
    expect(await door.getFeed({})).toEqual({ items: [], nextCursor: null });
    expect(calls).toBe(2);
    expect(reader.token()).toBe('jeton-rouvert');
  });

  it('oublie le jeton quelle que soit la lecture qui a échoué', async () => {
    const reads: readonly ((door: ContentApi) => Promise<unknown>)[] = [
      async (door) => door.getSections(),
      async (door) => door.getLiveFeed({}),
      async (door) => door.findArticle('https://www.humanite.fr/monde/un-article'),
      async (door) => door.getRecording(ARTICLE_ID.parse('4033081')),
      async (door) => door.search({ text: QUESTION.parse('climat') }),
      async (door) => door.getFeed({}),
    ];
    for (const read of reads) {
      const reader = await signedIn();
      const door = forgettingDeadTokens(reading(new ContentApiError('expired', 'statut 401')), reader);
      await expect(read(door)).rejects.toMatchObject({ code: 'expired' });
      expect(reader.token()).toBeUndefined();
    }
  });

  /** A withheld article is not a dead connection: the reader stays signed in, and the wall is the right answer. */
  it('garde le jeton quand le service refuse pour toute autre raison', async () => {
    const reader = await signedIn();
    const door = forgettingDeadTokens(reading(new ContentApiError('refused', 'réservé')), reader);
    await expect(door.getFeed({})).rejects.toMatchObject({ code: 'refused' });
    expect(reader.token()).toBe('jeton-de-labonne');
  });

  it('laisse passer ce qui a réussi, sans rien oublier', async () => {
    const reader = await signedIn();
    const door = forgettingDeadTokens(reading(null), reader);
    expect(await door.getSections()).toEqual([]);
    expect(reader.token()).toBe('jeton-de-labonne');
  });
});
