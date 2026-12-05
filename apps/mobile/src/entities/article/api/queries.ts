import type {
  Article,
  ArticleId,
  ArticleSlug,
  ArticleSummary,
  FeedQuery,
  Page,
  PageQuery,
  Question,
  SearchQuery,
  SectionId,
} from '@huma/contracts';
import { ContentApiError, slugOfPage } from '@huma/contracts';
import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { content } from '#api';
import type { Reach, StreamPage, StreamStep } from '../model/reach';
import { nextStepOf, oldestOf } from '../model/reach';

/** The root every article key starts with: one entity, one namespace in the cache the app persists. */
const ARTICLES = 'articles';

/**
 * The branch a reading of the reader's own making is filed under: what they asked for.
 *
 * It is named apart from the rest because the app asks about it: such a reading is worth answering from memory while
 * the reader is still on the screen, and not worth keeping on disk after — see the persistence options, which read
 * this and nothing else about a key.
 */
const SEARCH = 'search';

/** The branch one article is filed under, apart from every branch that holds a list of them. */
const ONE = 'one';

/** Where the article a link names is read, by the page it points at, apart from any read by its id. */
const LINKED = 'linked';

/** Where the reading that is never asked for is filed: no article, no page, nothing. */
const IDLE = 'idle';

/**
 * The branch the whole paper in the order it was filed is put under: every section read down to the same day, merged.
 *
 * Apart from `section` and not under it because it holds something none of those holds — a run over all of them at
 * once, with a floor saying how far down that run may be trusted.
 */
const STREAM = 'stream';

/**
 * The shape of the steps that run is read in, named in its key.
 *
 * A step carried one floor and one cursor for all eleven sections until 25/09/2026, and a phone that ran that build
 * holds steps of that shape in the cache it wrote to disk, which the contracts' hash does not see change: nothing in
 * the contracts did. Filed under a key that names the new shape, they are never read as steps of this one, and go
 * when the cache lets them.
 */
const STEPS = 'par-rubrique';

/** The root the menu of sections is filed under: one namespace in the cache the app persists. */
const SECTIONS = 'sections';

/**
 * No cursor at all: the content serves the first page to a query that asks for none. It is an empty string rather than
 * `null` because the cursor type is read off this value — `null` would fix it to `null` and the cursors the content
 * mints would no longer fit.
 */
const FIRST = '';

/** The query that reads the page `cursor` opens, a cursor staying an opaque string the content alone mints. */
const at = (cursor: string): PageQuery => (cursor === FIRST ? {} : { cursor });

/**
 * The key of every reading of articles, minted here and nowhere else. Two screens asking for the same pages under two
 * hand-written keys would each hold their own copy, and neither would see what the other had already read.
 */
const KEYS = {
  feed: (): readonly string[] => [ARTICLES, 'feed'],
  section: (section: SectionId): readonly string[] => [ARTICLES, 'section', section],
  stream: (sections: readonly SectionId[]): readonly string[] => [ARTICLES, STREAM, STEPS, sections.join(' ')],
  search: (text: string): readonly string[] => [ARTICLES, SEARCH, text],
  one: (id: ArticleId): readonly string[] => [ARTICLES, ONE, id],
  linked: (page: string): readonly string[] => [ARTICLES, ONE, LINKED, page],
  idle: (): readonly string[] => [ARTICLES, ONE, IDLE],
} as const;

/**
 * A feed read page by page: the key it is filed under, the reading that turns a cursor into a page, and whether it is
 * to be read at all. Where the pages come from is nearly all that separates the four below, so it is nearly all they
 * state.
 */
const paged = (
  queryKey: readonly string[],
  read: (query: PageQuery) => Promise<Page<ArticleSummary>>,
  enabled = true,
) =>
  infiniteQueryOptions({
    queryKey,
    queryFn: async ({ pageParam }) => read(at(pageParam)),
    initialPageParam: FIRST,
    getNextPageParam: (page) => page.nextCursor,
    enabled,
  });

/**
 * The options of a paged feed of articles: a screen composes them, it never writes them. The type is read off the
 * factory rather than off one of the four feeds, so naming it never ties every reader to what that one feed happens
 * to do today.
 */
export type PagedFeed = ReturnType<typeof paged>;

/** The front, in the order its source lays it out: what the À la une screen reads. */
export const feedQuery = paged(KEYS.feed(), async (query) => content.getFeed(query));

/**
 * The articles of one section, newest first, by pages. The section is part of the key, so each one keeps the pages it
 * has already read, and coming back to a section does not throw away what another one is holding.
 */
export const sectionFeedQuery = (section: SectionId): PagedFeed =>
  paged(KEYS.section(section), async (query) => {
    const filtered: FeedQuery = { ...query, section };
    return content.getFeed(filtered);
  });

/**
 * Every section the newsroom publishes, which the bar shows in the order they carry. It is drawn from the cache at
 * once and read again once stale, like any other reading.
 *
 * It was kept for good, in a cache that lasts a day. A menu the newsroom changed overnight was still the bar's the
 * next morning, while the client finds a section's list through the menu it has read itself since the app started: a
 * section dropped from one and kept in the other opened on a failure that said it was not there.
 *
 * It is filed beside the articles rather than under the front screen that first asked for it. Two screens read the
 * menu now — the front turns a page per section, the wire prints a block per section — and a reading a page owns is
 * a reading no other page may ask for.
 */
export const sectionsQuery = queryOptions({
  queryKey: [SECTIONS],
  queryFn: async () => content.getSections(),
});

/** A page holding nothing, and nothing after it: what a reading that was not asked for answers with. */
const NOTHING: Page<ArticleSummary> = { items: [], nextCursor: null };

/** The options of one run over the whole paper: the type is read off the factory, where the library writes it. */
export type ArticleStream = ReturnType<typeof stream>;

/** The first step: every section from its first page, and the wire's own route with them. */
const firstStep = (sections: readonly SectionId[]): StreamStep => ({
  wire: true,
  reads: sections.map((section) => ({ section, cursor: FIRST })),
});

/**
 * The whole paper, step by step across its sections: what the En continu screen reads below its last hours.
 *
 * The wire's own route answers ten items and pages no further — asked for a second page on 25/09/2026 it served the
 * same ten — so a screen that read only it held two hours and a half of one morning. Every section's list does page,
 * thirty at a time, and eleven of them read together are the paper. One step of eleven readings brought back 308
 * articles and could vouch for 102 of them over three days.
 *
 * Each section keeps a cursor of its own after that first step, and the next step reads only the sections that
 * stand above the day it completes (`nextStepOf`). The floor means the same thing whatever depth each section was
 * read to — the newest of the oldest items of those with a page left — so nothing is gained by reading them all to
 * the same depth, and the rarely-run ones cost the most: their deeper pages are the ones the service has to build.
 *
 * `read` is everything a step brought back, section by section and unsorted: the merge is the model's, because it
 * has every step and a step has one.
 */
const stream = (sections: readonly SectionId[]) =>
  infiniteQueryOptions({
    queryKey: KEYS.stream(sections),
    queryFn: async ({ pageParam }): Promise<StreamPage> => {
      // The wire's own route goes with the first step and with no other: it answers the newsroom's last few whatever
      // section filed them, it pages no further, and one of its ten was in no section's first page on 25/09/2026.
      // Read here, nothing just filed can fall through the sections' own lists. It constrains no floor — everything
      // on it is of today, which is above any floor eleven sections can set.
      const [justFiled, ...pages] = await Promise.all([
        pageParam.wire ? content.getLiveFeed({}) : Promise.resolve(NOTHING),
        ...pageParam.reads.map(async ({ section, cursor }) => content.getFeed({ ...at(cursor), section })),
      ]);
      return {
        read: [...justFiled.items, ...pages.flatMap((page) => [...page.items])],
        reached: pageParam.reads.map(({ section }, index): Reach => {
          const page = pages[index] ?? NOTHING;
          return { section, next: page.nextCursor, oldest: oldestOf(page.items) };
        }),
      };
    },
    initialPageParam: firstStep(sections),
    getNextPageParam: (last, steps) => nextStepOf(steps),
    // A menu that has not answered names no section, and eleven readings of nothing are still eleven readings.
    enabled: sections.length > 0,
  });

/** The run itself, as a screen composes it. */
export const streamQuery = (sections: readonly SectionId[]): ArticleStream => stream(sections);

/**
 * The articles a reader's question reaches, in the order the source ranks them, by pages. The content is asked only
 * once there is a question: an empty field or a single letter would ask for very nearly the whole paper, and until
 * then the reading stands idle under a key of its own.
 */
export const searchQuery = (question: Question | null): PagedFeed =>
  question === null
    ? paged(KEYS.search(''), async () => Promise.resolve(NOTHING), false)
    : paged(
        KEYS.search(question),
        async (query) => {
          const asked: SearchQuery = { ...query, text: question };
          return content.search(asked);
        },
        true,
      );

/** Whether a key in the cache is a reading of the reader's own making rather than a reading of the paper. */
export const isReaderKey = (key: readonly unknown[]): boolean => key[0] === ARTICLES && key[1] === SEARCH;

/** One article, body and all, under the key of its id. */
const one = (id: ArticleId) =>
  queryOptions({ queryKey: KEYS.one(id), queryFn: async (): Promise<Article> => content.getArticle(id) });

/**
 * The options of one article's reading, whichever way it is reached: a screen composes them, and the reading screen
 * and the screen around it read the same options, so the article is asked for once. The type is read off the factory,
 * which is where the library writes it.
 */
export type ArticleReading = ReturnType<typeof one>;

/** The reading of the article the reader touched: by its id, which the card they touched carried. */
export const articleQuery = (id: ArticleId): ArticleReading => one(id);

/**
 * Every summary the app is already holding, from every list it has read — the front, each section, the wire, and
 * whatever a question turned up, whether they are on screen now or came off the disk at the last start.
 *
 * Only the lists. An article read whole is filed under its own key and is not a list of anything, so it is left out
 * rather than flattened past: the predicate is the one place that says so, and the type that follows it would be a
 * lie for that branch.
 */
const summariesRead = (cache: QueryClient): readonly ArticleSummary[] => [
  ...cache
    .getQueriesData<InfiniteData<Page<ArticleSummary>>>({
      queryKey: [ARTICLES],
      predicate: ({ queryKey }) => queryKey[1] !== ONE && queryKey[1] !== STREAM,
    })
    .flatMap(([, read]) => read?.pages.flatMap((page) => [...page.items]) ?? []),
  // The merged run of the whole paper, whose pages carry a floor beside their items and are therefore shaped apart.
  ...cache
    .getQueriesData<InfiniteData<StreamPage>>({ queryKey: [ARTICLES, STREAM] })
    .flatMap(([, read]) => read?.pages.flatMap((page) => [...page.read]) ?? []),
];

/**
 * What the app already knows of one article, from the lists it has read, or nothing when it knows none of it.
 *
 * A reader reaches an article by touching a card, and that card was drawn from a summary — a title, a standfirst, a
 * signature, an hour, a picture. All of it is the article's own: `ARTICLE` is `ARTICLE_SUMMARY` with a body added.
 * So the screen that opens has, before it asks the service anything, every field of the article but the one that
 * takes the longest to fetch, and the head of the page can be drawn at once instead of standing in for itself.
 *
 * It answers from what is in the cache at the moment it is called, and does not watch for more: an article opened
 * from a list is known, one opened from a link is not, and neither changes on the way in.
 */
export const summaryAmongRead = (cache: QueryClient, id: ArticleId): ArticleSummary | null =>
  summariesRead(cache).find((summary) => summary.id === id) ?? null;

/**
 * The article the journal's site names by `slug`, from the lists the app has read or else from the newsroom's last
 * few, or `null` when neither carries it.
 *
 * It is how an alert of the journal finds its article (ADR-0043). An alert points at the article's page, and the page
 * names it by a slug that none of the service's routes takes; every item the service lists carries it, so the article
 * is the item that carries this one. What the app has read is looked at first, and it answers at once when it can.
 * An alert is news, and news is what the wire lists: its own route answers the newsroom's last ten, whatever section
 * filed them, and is asked when nothing read yet carries the slug. Nothing is asked further back than that — an
 * alert about an older article opens its page, where it lives.
 */
export const articleOfSlug = async (cache: QueryClient, slug: ArticleSlug): Promise<ArticleId | null> => {
  const known = summariesRead(cache).find((summary) => summary.slug === slug);
  if (known !== undefined) {
    return known.id;
  }
  const justFiled = await content.getLiveFeed({});
  return justFiled.items.find((summary) => summary.slug === slug)?.id ?? null;
};

/** The key the site's answers about its pages are filed under, apart from the articles: none of them is a list. */
const PAGES = 'pages';

/**
 * The number of the piece a page of the journal's site carries, asked of the site (`findArticle`), or `null` for a
 * page that carries none. It is kept under the page for as long as the cache lasts, on disk included, since the number
 * of a page never changes: a link touched again, even after the app was closed, is not asked about twice.
 */
const pieceOf = (page: string) =>
  queryOptions({
    queryKey: [PAGES, page],
    queryFn: async (): Promise<ArticleId | null> => content.findArticle(page),
    staleTime: Infinity,
  });

/**
 * What the app already knows of the article a page of the journal carries, without asking anyone: its id, from a list
 * it has read or from what the site said of the page before, `null` when the site said it carries none, and
 * `undefined` when nobody has said either yet.
 *
 * It answers at once, so the screen a link is touched on can decide where it goes before the finger has left the
 * glass: an article the app knows of is opened as a card opens it, and only a page nobody has spoken for yet is left
 * for the site to name (`linkedArticleQuery`).
 */
export const knownPieceOf = (cache: QueryClient, page: string): ArticleId | null | undefined => {
  const slug = slugOfPage(page);
  const listed = slug === null ? undefined : summariesRead(cache).find((summary) => summary.slug === slug);
  return listed?.id ?? cache.getQueryData(pieceOf(page).queryKey);
};

/**
 * The reading of the article a link inside another one points at, by the page it names (ADR-0046).
 *
 * A body points back at older pieces as often as at the news, and no route of the service takes the address of one:
 * the site names the piece behind each of its pages, and the service then reads it by that number. Both are one
 * reading, so the screen that opened on the link stands in for the article from the touch until the article is there,
 * and says, in the reading's own words, why when it cannot be. A page the site names no piece behind fails as an
 * article the service does not have, `not-found`: either way it is not one the app can read, and it lives on the site.
 *
 * The two steps are asked without retrying, each on its own: this reading retries as every other one does, and a step
 * that retried inside it would multiply the attempts the reader waits through. Each answer lands under its own key —
 * the site's under the page, the article under its id — so what one link found serves the next.
 */
export const linkedArticleQuery = (page: string): ArticleReading =>
  queryOptions({
    queryKey: KEYS.linked(page),
    queryFn: async ({ client }): Promise<Article> => {
      const id = await client.query({ ...pieceOf(page), retry: false });
      if (id === null) {
        throw new ContentApiError('not-found', `${page} : la page ne porte aucun article`);
      }
      return client.query({ ...one(id), retry: false });
    },
  });

/**
 * A reading never asked for, which stands pending for as long as it is read: what a screen on its way out stands on,
 * when what it was waiting for turned out to live elsewhere and the reader is already being taken there.
 */
export const idleArticleQuery: ArticleReading = queryOptions({
  queryKey: KEYS.idle(),
  queryFn: async (): Promise<Article> => Promise.reject(new Error('une lecture jamais demandée')),
  enabled: false,
});

/**
 * Asks for an article before anyone has asked to read it, and keeps quiet about how it goes.
 *
 * A finger resting on a card is a reading about to be asked for: the press, the lift and the screen sliding in are
 * together a few hundred milliseconds, and the service answers an article it has not served lately in about as long
 * (mesuré le 24/09/2026 : 743 ms au plus froid, 25 ms une fois chaud). Started when the finger lands rather than
 * when the screen mounts, the two run at once and the body is usually there before the page has finished arriving.
 *
 * A fresh answer is not asked for twice: the library holds the reading to the same staleness as any other, so a card
 * pressed again inside the minute costs nothing. A failure is swallowed, because nobody asked for this yet — the
 * screen that does ask will raise it, in its own place, with its own words.
 */
export const prefetchArticle = (cache: QueryClient, id: ArticleId): void => {
  cache.query(articleQuery(id)).catch(() => undefined);
};
