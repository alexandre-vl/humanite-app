import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { QueryClient } from '@tanstack/react-query';
import { content } from '#api';
import { linkedArticleQuery } from '../api/queries';
import { linkDestinationOf } from './destination';

describe('linkDestinationOf', () => {
  const PAGE = 'https://www.humanite.fr/monde/afd/elections-en-allemagne';

  const caches: QueryClient[] = [];
  const cacheOf = (): QueryClient => {
    const cache = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    caches.push(cache);
    return cache;
  };

  afterEach(() => {
    jest.restoreAllMocks();
    for (const cache of caches.splice(0)) {
      cache.clear();
    }
  });

  it('confie au site une page du journal dont personne n’a encore parlé, à l’adresse où il la sert', () => {
    const asked = jest.spyOn(content, 'findArticle');
    expect(linkDestinationOf(cacheOf(), 'http://humanite.fr/monde/afd/elections-en-allemagne#fin')).toEqual({
      kind: 'linked',
      page: PAGE,
    });
    expect(asked).not.toHaveBeenCalled();
  });

  it('ouvre où il vit tout lien hors du journal, tel qu’il est écrit', () => {
    for (const address of [
      'https://example.org/un-article',
      'https://www.humanite.fr/',
      'mailto:lecteurs@humanite.fr',
    ]) {
      expect(linkDestinationOf(cacheOf(), address)).toEqual({ kind: 'page', address });
    }
  });

  /** What the service said of a page before is answered at once: the article it named, or the page it said is none. */
  it('décide sur-le-champ d’une page dont le service a déjà parlé', async () => {
    const [first] = (await content.getFeed({})).items;
    if (first === undefined) {
      throw new Error('le corpus n’a servi aucun article à la une');
    }
    const cache = cacheOf();
    jest.spyOn(content, 'findArticle').mockResolvedValueOnce(first.id).mockResolvedValueOnce(null);
    await cache.query(linkedArticleQuery(PAGE));
    expect(linkDestinationOf(cache, PAGE)).toEqual({ kind: 'article', id: first.id });
    const section = 'https://www.humanite.fr/monde';
    await cache.query(linkedArticleQuery(section)).catch(() => undefined);
    expect(linkDestinationOf(cache, section)).toEqual({ kind: 'page', address: section });
  });
});
