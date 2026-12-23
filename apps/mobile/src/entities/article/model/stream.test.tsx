import type { ArticleSummary, Instant, Page, PageQuery } from '@huma/contracts';
import { ARTICLE_ID, ContentApiError, instantAt, instantOf, SERVICE_PAGES } from '@huma/contracts';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { focusManager } from '@tanstack/react-query';
import { act, waitFor } from '@testing-library/react-native';
import { content } from '#api';
import { everyArticle, renderHookWithCache } from '#lib/testing';
import { useArticleStream } from './stream';

/** A Paris hour as the newsroom writes one, read as the instant it names. */
const paris = (stamp: string): Instant => {
  const instant = instantAt(stamp);
  if (instant === null) {
    throw new Error(`aucun instant ne s’écrit ${stamp}`);
  }
  return instant;
};

const HOUR = 60 * 60 * 1000;

/** The last item filed, at the top of the wire's first page. */
const NEWEST = paris('2026-12-23 18:00');

/** The hour `count` items below the top of the wire. */
const after = (count: number): Instant => instantOf(Date.parse(NEWEST) - count * HOUR);

const PAGE = SERVICE_PAGES.wire;

/** The wire's own order: the corpus's items filed one an hour, over two pages and a half. */
const LENGTH = PAGE * 2 + PAGE / 2;

let wire: readonly ArticleSummary[] = [];

/** A page of the wire as the service pages it: the items from the offset the cursor names. */
const pageOf = (items: readonly ArticleSummary[], query: PageQuery): Page<ArticleSummary> => {
  const offset = query.cursor === undefined ? 0 : Number(query.cursor);
  const next = offset + PAGE;
  return { items: items.slice(offset, next), nextCursor: next < items.length ? String(next) : null };
};

const served = async (query: PageQuery): Promise<Page<ArticleSummary>> => Promise.resolve(pageOf(wire, query));

/** A reading that never answers: a page caught on its way. */
const never = async (): Promise<Page<ArticleSummary>> => new Promise(() => undefined);

beforeEach(async () => {
  wire = (await everyArticle(content)).slice(0, LENGTH).map((item, index) => ({ ...item, publishedAt: after(index) }));
  expect(wire).toHaveLength(LENGTH);
  jest.spyOn(content, 'getLiveFeed').mockImplementation(served);
  jest.spyOn(content, 'getFeed');
});

afterEach(() => {
  jest.restoreAllMocks();
});

/** Runs the stream and waits for its first page to land. */
const firstPageRead = async () => {
  const rendered = await renderHookWithCache(() => useArticleStream());
  await waitFor(() => {
    expect(rendered.result.current.items.length).toBeGreaterThan(0);
  });
  return rendered;
};

/** Asks for the next page, as the list does when its end comes near. */
const reachEnd = async (onEndReached: (() => void) | undefined): Promise<void> => {
  await act(async () => {
    onEndReached?.();
    await Promise.resolve();
  });
};

describe('useArticleStream', () => {
  /**
   * Every page the wire holds is read again when the app comes back to the front with them stale, and the platform's
   * spinner turned at the top of the wire the whole time, for a reader who had pulled nothing (25/09/2026).
   */
  it('ne fait tourner l’indicateur que pour la relecture que le lecteur a demandée', async () => {
    const { result } = await firstPageRead();
    jest.mocked(content.getLiveFeed).mockImplementation(never);
    await act(async () => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(content.getLiveFeed).toHaveBeenCalledTimes(2);
    expect(result.current.refreshing).toBe(false);
    focusManager.setFocused(undefined);
    await act(async () => {
      result.current.readAgain();
      await Promise.resolve();
    });
    expect(result.current.refreshing).toBe(true);
  });

  /** It took a page of every section's list to make the wire, eleven requests before the first article. */
  it('ouvre le fil en une seule requête, et ne lit la liste d’aucune rubrique', async () => {
    const { result } = await firstPageRead();
    expect(result.current.items.map((item) => item.id)).toEqual(wire.slice(0, PAGE).map((item) => item.id));
    expect(content.getLiveFeed).toHaveBeenCalledTimes(1);
    expect(content.getFeed).not.toHaveBeenCalled();
  });

  it('lit le journal jusqu’au bout, page après page, chaque article une fois', async () => {
    const { result } = await firstPageRead();
    for (const shown of [PAGE * 2, LENGTH, LENGTH]) {
      await reachEnd(result.current.onEndReached);
      await waitFor(() => {
        expect(result.current.items).toHaveLength(shown);
      });
    }
    expect(result.current.items.map((item) => item.id)).toEqual(wire.map((item) => item.id));
    expect(result.current.foot).toEqual({ kind: 'none' });
    expect(content.getLiveFeed).toHaveBeenCalledTimes(3);
  });

  /** An article filed between two readings pushes the last of the first page to the head of the second. */
  it('ne rend qu’une fois l’article qu’une parution a poussé sur la page suivante', async () => {
    const { result } = await firstPageRead();
    const [first] = wire;
    if (first === undefined) {
      throw new Error('le fil est vide : le test ne vérifierait rien');
    }
    const justFiled = { ...first, id: ARTICLE_ID.parse('3999999'), publishedAt: after(-1) };
    const shifted = [justFiled, ...wire];
    jest.mocked(content.getLiveFeed).mockImplementation(async (query) => Promise.resolve(pageOf(shifted, query)));
    await reachEnd(result.current.onEndReached);
    await waitFor(() => {
      expect(result.current.items).toHaveLength(PAGE * 2 - 1);
    });
    expect(new Set(result.current.items.map((item) => item.id)).size).toBe(PAGE * 2 - 1);
  });

  /**
   * An item listed out of its hour is older than the last one of its page: drawn at once, it would slide down the
   * list when the next page landed, under the eyes of a reader who had already scrolled past.
   */
  it('retient un article plus ancien que la fin de sa page, jusqu’à ce que la suivante lui donne sa place', async () => {
    const early = 3;
    const late = PAGE + 4;
    wire = wire.map((item, index) => (index === early ? { ...item, publishedAt: after(late + 0.5) } : item));
    const held = wire[early]?.id;
    const { result } = await firstPageRead();
    expect(result.current.items).toHaveLength(PAGE - 1);
    expect(result.current.items.some((item) => item.id === held)).toBe(false);
    const before = result.current.items.map((item) => item.id);
    await reachEnd(result.current.onEndReached);
    await waitFor(() => {
      expect(result.current.items).toHaveLength(PAGE * 2);
    });
    const drawn = result.current.items;
    expect(drawn.slice(0, before.length).map((item) => item.id)).toEqual(before);
    expect(drawn.some((item) => item.id === held)).toBe(true);
    const instants = drawn.map((item) => item.publishedAt);
    expect(instants).toEqual([...instants].sort((left, right) => right.localeCompare(left)));
  });

  /**
   * The list asks again whenever its end comes near, and that is not a sign the page it asked for before has landed:
   * asked twice, the second asking would drop the first on its way and send its reading out again.
   */
  it('ne redemande pas la page qui est en route', async () => {
    const { result } = await firstPageRead();
    jest.mocked(content.getLiveFeed).mockClear();
    jest.mocked(content.getLiveFeed).mockImplementation(never);
    await reachEnd(result.current.onEndReached);
    await waitFor(() => {
      expect(result.current.foot.kind).toBe('coming');
    });
    await reachEnd(result.current.onEndReached);
    expect(content.getLiveFeed).toHaveBeenCalledTimes(1);
  });

  /** The page on its way picks up where the last one stopped, on the day of the last item shown. */
  it('nomme au pied la journée où la page en route reprend', async () => {
    const { result } = await firstPageRead();
    expect(result.current.foot).toEqual({ kind: 'none' });
    jest.mocked(content.getLiveFeed).mockImplementation(never);
    await reachEnd(result.current.onEndReached);
    await waitFor(() => {
      expect(result.current.foot).toEqual({ kind: 'coming', day: after(PAGE - 1) });
    });
  });

  /**
   * A part that failed left the reader at the last item for good: the list asks again only once it has grown. The
   * foot says why, the items above it stay, and asking again from it reads the page anew.
   */
  it('dit au pied pourquoi la suite n’est pas venue, et la redemande', async () => {
    const { result } = await firstPageRead();
    jest.mocked(content.getLiveFeed).mockRejectedValue(new ContentApiError('offline', 'hors ligne'));
    await reachEnd(result.current.onEndReached);
    await waitFor(() => {
      expect(result.current.foot).toEqual({ kind: 'failed', failure: 'offline' });
    });
    expect(result.current.items).toHaveLength(PAGE);
    jest.mocked(content.getLiveFeed).mockImplementation(served);
    await reachEnd(result.current.onEndReached);
    await waitFor(() => {
      expect(result.current.items).toHaveLength(PAGE * 2);
    });
    expect(result.current.foot).toEqual({ kind: 'none' });
  });

  /** Asked again, the page is on its way again, and the foot says so rather than the failure it is answering. */
  it('redit que la suite vient quand on la redemande après un échec', async () => {
    const { result } = await firstPageRead();
    jest.mocked(content.getLiveFeed).mockRejectedValue(new ContentApiError('offline', 'hors ligne'));
    await reachEnd(result.current.onEndReached);
    await waitFor(() => {
      expect(result.current.foot.kind).toBe('failed');
    });
    jest.mocked(content.getLiveFeed).mockImplementation(never);
    await reachEnd(result.current.onEndReached);
    await waitFor(() => {
      expect(result.current.foot.kind).toBe('coming');
    });
  });

  it('dit pourquoi le fil n’est pas venu du tout', async () => {
    jest.mocked(content.getLiveFeed).mockRejectedValue(new ContentApiError('offline', 'hors ligne'));
    const { result } = await renderHookWithCache(() => useArticleStream());
    await waitFor(() => {
      expect(result.current.state).toEqual({ kind: 'failed', failure: 'offline' });
    });
    expect(result.current.items).toEqual([]);
  });
});
