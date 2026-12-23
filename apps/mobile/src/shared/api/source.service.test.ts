import { PICTURE } from '@huma/contracts';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { READER } from './reader';
import { SOURCE as CORPUS } from './source';
import { SOURCE } from './source.service';

/** The first page of a wire that holds nothing, as the service writes it. */
const nothing = (): Response =>
  new Response(JSON.stringify({ items: [], pagination: { page: 1, per_page: 20, total: 0 } }), { status: 200 });

afterEach(() => {
  jest.restoreAllMocks();
});

describe('SOURCE, variante de service', () => {
  /** The door hands the client the platform's own network, and speaks for no session: no cookie leaves with a request. */
  it('demande le service par le réseau de la plateforme, sans cookie et sous son propre nom', async () => {
    const asked = jest.spyOn(globalThis, 'fetch').mockResolvedValue(nothing());
    const wire = await SOURCE.content.getLiveFeed({});
    expect(wire).toEqual({ items: [], nextCursor: null });
    const [address, init] = asked.mock.calls[0] ?? [];
    expect(address).toBe('https://api.humanite.fr/v1/wp/posts?page=1');
    expect(init).toMatchObject({
      credentials: 'omit',
      headers: { 'user-agent': 'humanite-lecteur (client non officiel)' },
    });
  });

  it('nomme hors ligne une requête que la plateforme n’a pas pu faire', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed: java.net.UnknownHostException'));
    await expect(SOURCE.content.getLiveFeed({})).rejects.toMatchObject({ code: 'offline' });
  });

  /** The build that bundles this variant carries no corpus, so a key the corpus draws draws nothing here. */
  it('ne dessine aucune image du corpus, et se nomme service', () => {
    const picture = PICTURE.parse({ kind: 'corpus', key: 'pol-a5-hero' });
    if (picture.kind !== 'corpus') {
      throw new Error('la clé ne se lit pas comme une image du corpus : le test ne vérifierait rien');
    }
    expect(CORPUS.corpusPicture(picture.key, 480)).not.toBeNull();
    expect(SOURCE.corpusPicture(picture.key, 480)).toBeNull();
    expect(SOURCE.name).toBe('service');
  });

  /**
   * The port is asked at every request, the client being built long before a login: a token read once would leave a
   * reader who has just signed in asking as nobody until the app was closed.
   */
  it('demande le service sous le jeton de l’abonné dès qu’il en a un, et sans jeton d’ici là', async () => {
    const asked = jest.spyOn(globalThis, 'fetch').mockImplementation(async () => Promise.resolve(nothing()));
    const token = jest.spyOn(READER, 'token').mockReturnValue(undefined);
    await SOURCE.content.getLiveFeed({});
    token.mockReturnValue('jeton-de-labonne');
    await SOURCE.content.getLiveFeed({});
    const [before, since] = asked.mock.calls.map(([, init]) => init?.headers);
    expect(before).not.toHaveProperty('authorization');
    expect(since).toMatchObject({ authorization: 'Bearer jeton-de-labonne' });
  });
});
