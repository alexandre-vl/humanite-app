import { ARTICLE_ID, ARTICLE_SLUG, ContentApiError } from '@huma/contracts';
import type { ArticleId, ArticleSummary, Page } from '@huma/contracts';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { QueryClient } from '@tanstack/react-query';
import type { InfiniteData } from '@tanstack/react-query';
import { content } from '#api';
import { questionOf } from '../model/search';
import {
  articleOfSlug,
  articleQuery,
  feedQuery,
  idleArticleQuery,
  isReaderKey,
  knownPieceOf,
  linkedArticleQuery,
  searchQuery,
} from './queries';

describe('questionOf', () => {
  /** The blank at either end is the reader's typing, not their question, and is read off once, here. */
  it('pose les mots du lecteur sans le blanc qui les entoure', () => {
    expect(questionOf('  climat ')).toBe('climat');
  });

  it('ne pose pas de question tant que le texte n’en est pas une', () => {
    expect(questionOf('')).toBeNull();
    expect(questionOf('   ')).toBeNull();
    expect(questionOf(' c ')).toBeNull();
  });
});

describe('searchQuery', () => {
  it('ne demande rien au contenu sans question, et le demande dès qu’il y en a une', () => {
    expect(searchQuery(questionOf('c')).enabled).toBe(false);
    expect(searchQuery(questionOf('climat')).enabled).toBe(true);
  });
});

describe('isReaderKey', () => {
  /** A question the reader typed is theirs, and stays off the disk; a reading of the paper is kept there. */
  it('reconnaît une question du lecteur, et elle seule', () => {
    expect(isReaderKey(searchQuery(questionOf('climat')).queryKey)).toBe(true);
    expect(isReaderKey(feedQuery.queryKey)).toBe(false);
    expect(isReaderKey(articleQuery(ARTICLE_ID.parse('pol-a1')).queryKey)).toBe(false);
  });
});

describe('articleOfSlug', () => {
  const SLUG = ARTICLE_SLUG.parse('elections-en-allemagne-victoire-de-la-gauche');

  // A cache holds a timer for each reading it keeps, which would hold the bench open after the last test.
  const caches: QueryClient[] = [];
  const cacheOf = (): QueryClient => {
    const cache = new QueryClient();
    caches.push(cache);
    return cache;
  };

  /** A cache holding the front's first page, its first article renamed as the journal's site would name it. */
  const seeded = async (): Promise<Readonly<{ cache: QueryClient; id: ArticleId }>> => {
    const [first] = (await content.getFeed({})).items;
    if (first === undefined) {
      throw new Error('le corpus n’a servi aucun article à la une');
    }
    const cache = cacheOf();
    const page: Page<ArticleSummary> = { items: [{ ...first, slug: SLUG }], nextCursor: null };
    cache.setQueryData(feedQuery.queryKey, { pages: [page], pageParams: [''] });
    return { cache, id: first.id };
  };

  afterEach(() => {
    jest.restoreAllMocks();
    for (const cache of caches.splice(0)) {
      cache.clear();
    }
  });

  it('trouve l’article parmi ce que l’app a lu, sans rien demander au journal', async () => {
    const { cache, id } = await seeded();
    const asked = jest.spyOn(content, 'getLiveFeed');
    expect(await articleOfSlug(cache, SLUG)).toBe(id);
    expect(asked).not.toHaveBeenCalled();
  });

  it('le cherche parmi les derniers articles du fil quand rien de lu ne le porte', async () => {
    const { cache, id } = await seeded();
    const justFiled = cache.getQueryData<InfiniteData<Page<ArticleSummary>>>(feedQuery.queryKey)?.pages[0];
    jest.spyOn(content, 'getLiveFeed').mockResolvedValue(justFiled ?? { items: [], nextCursor: null });
    expect(await articleOfSlug(cacheOf(), SLUG)).toBe(id);
  });

  it('ne nomme aucun article quand ni la lecture ni le fil ne portent ce nom', async () => {
    const { cache } = await seeded();
    expect(await articleOfSlug(cache, ARTICLE_SLUG.parse('un-article-plus-ancien'))).toBeNull();
  });
});

describe('the article a link names', () => {
  const SLUG = ARTICLE_SLUG.parse('elections-en-allemagne-victoire-de-la-gauche');
  const PAGE = `https://www.humanite.fr/monde/afd/${SLUG}`;

  const caches: QueryClient[] = [];
  const cacheOf = (retry: number | false = false): QueryClient => {
    const cache = new QueryClient({ defaultOptions: { queries: { retry, retryDelay: 0 } } });
    caches.push(cache);
    return cache;
  };

  /** The corpus's first article on the front: one the service reads, and will name behind a page of the site. */
  const firstOnTheFront = async (): Promise<ArticleSummary> => {
    const [first] = (await content.getFeed({})).items;
    if (first === undefined) {
      throw new Error('le corpus n’a servi aucun article à la une');
    }
    return first;
  };

  afterEach(() => {
    jest.restoreAllMocks();
    for (const cache of caches.splice(0)) {
      cache.clear();
    }
  });

  describe('knownPieceOf', () => {
    it('trouve l’article parmi ce que l’app a lu, sans rien demander au site', async () => {
      const first = await firstOnTheFront();
      const cache = cacheOf();
      const page: Page<ArticleSummary> = { items: [{ ...first, slug: SLUG }], nextCursor: null };
      cache.setQueryData(feedQuery.queryKey, { pages: [page], pageParams: [''] });
      const asked = jest.spyOn(content, 'findArticle');
      expect(knownPieceOf(cache, PAGE)).toBe(first.id);
      expect(asked).not.toHaveBeenCalled();
    });

    it('ne sait rien d’une page dont personne n’a encore parlé', () => {
      expect(knownPieceOf(cacheOf(), PAGE)).toBeUndefined();
    });

    /** What the service said of a page before stands, the number behind a page never changing. */
    it('se souvient de ce que le service a dit d’une page, article ou non', async () => {
      const first = await firstOnTheFront();
      const cache = cacheOf();
      jest.spyOn(content, 'findArticle').mockResolvedValueOnce(first.id).mockResolvedValueOnce(null);
      await cache.query(linkedArticleQuery(PAGE));
      expect(knownPieceOf(cache, PAGE)).toBe(first.id);
      const section = 'https://www.humanite.fr/monde';
      await expect(cache.query(linkedArticleQuery(section))).rejects.toThrow(ContentApiError);
      expect(knownPieceOf(cache, section)).toBeNull();
    });
  });

  describe('linkedArticleQuery', () => {
    /** A body points back at older pieces, which no list the app read holds: the service names them all. */
    it('lit l’article que le service nomme derrière la page, et le range aussi sous son numéro', async () => {
      const first = await firstOnTheFront();
      const cache = cacheOf();
      const asked = jest.spyOn(content, 'findArticle').mockResolvedValue(first.id);
      const article = await cache.query(linkedArticleQuery(PAGE));
      expect(article.id).toBe(first.id);
      expect(asked).toHaveBeenCalledWith(PAGE);
      expect(cache.getQueryData(articleQuery(first.id).queryKey)?.id).toBe(first.id);
    });

    it('échoue comme un article introuvable pour une page qui n’en porte aucun, sans rien demander au service', async () => {
      const read = jest.spyOn(content, 'getArticle');
      jest.spyOn(content, 'findArticle').mockResolvedValue(null);
      const failure = await cacheOf()
        .query(linkedArticleQuery(PAGE))
        .catch((error: unknown) => error);
      expect(failure).toBeInstanceOf(ContentApiError);
      expect(failure instanceof ContentApiError ? failure.code : null).toBe('not-found');
      expect(read).not.toHaveBeenCalled();
    });

    /** The reading retries as any other; a step that retried inside it would multiply what the reader waits through. */
    it('ne redemande le service qu’autant de fois que la lecture elle-même réessaie', async () => {
      const asked = jest.spyOn(content, 'findArticle').mockRejectedValue(new ContentApiError('offline', 'hors ligne'));
      await expect(cacheOf(1).query(linkedArticleQuery(PAGE))).rejects.toThrow(ContentApiError);
      expect(asked).toHaveBeenCalledTimes(2);
    });
  });

  describe('idleArticleQuery', () => {
    it('ne demande jamais rien', () => {
      expect(idleArticleQuery.enabled).toBe(false);
    });
  });
});
