import {
  ContentApiError,
  FILED_ID,
  journalPageOf,
  readArticle,
  readFront,
  readLink,
  readList,
  readMenu,
  readRecording,
  readResults,
} from '@huma/contracts';
import type {
  Article,
  ArticleId,
  ArticleSummary,
  ContentApi,
  FeedQuery,
  FiledId,
  Listing,
  Page,
  PageQuery,
  Read,
  Recording,
  SearchQuery,
  Section,
  SetAside,
} from '@huma/contracts';
import { ROUTES } from './routes.ts';
import type { Request, RouteName } from './routes.ts';
import { ask } from './transport.ts';
import type { Ports } from './transport.ts';

/**
 * What the client is handed: the platform's ports, and where what a reading set aside is told.
 *
 * A reading names every item it could not read, and the client serves the rest — it never waits on a name to serve a
 * list — so the names go to whoever the door says: the one place in the app that can show them, where a console is
 * refused everywhere.
 */
export type Client<Signal> = Ports<Signal> &
  Readonly<{ setAside: (route: RouteName, setAside: readonly SetAside[]) => void }>;

/**
 * How long the service is given to say which article a page of the journal carries: three seconds.
 *
 * A reader is waiting on it with a finger just lifted, not a screen loading. Past three seconds the screen says the
 * service did not answer, rather than hold the reader in front of a link that seems dead.
 */
export const LINK_DEADLINE = 3000;

/** The page a cursor opens. No cursor is the first; a cursor is the number of the page it opens, minted below. */
const pageOf = (cursor: string | undefined): number => {
  if (cursor === undefined) {
    return 1;
  }
  if (!/^[1-9]\d*$/u.test(cursor)) {
    throw new ContentApiError('not-found', `curseur inconnu du service : ${cursor}`);
  }
  return Number(cursor);
};

/** A page of a list as the app reads it: what the reading kept, and the cursor of the page after it, if one follows. */
const paged = (page: number, { intake, followed }: Listing): Page<ArticleSummary> => ({
  items: intake.kept,
  nextCursor: followed ? String(page + 1) : null,
});

/** The number the service files an article under. An id of any other shape names an article of another source. */
const filedOf = (id: ArticleId): FiledId => {
  const filed = FILED_ID.safeParse(id);
  if (!filed.success) {
    throw new ContentApiError('not-found', `article inconnu du service : ${id}`);
  }
  return filed.data;
};

/** Whether the service sent nothing at all in a page: neither an item read, nor one set aside. */
const isEmpty = ({ intake }: Listing): boolean => intake.kept.length + intake.setAside.length === 0;

/**
 * The content the journal's service serves, read through the contracts, as the app's door reads it.
 *
 * It holds nothing between two questions: a section's list is asked under the slug the app knows the section by. It
 * shelves no numéros: the journal's are the pages of a publisher's own reader, which hold no list of pieces, and a
 * method answering none would be a newsstand saying it is empty.
 */
export const createRemoteApi = <Signal>(client: Client<Signal>): ContentApi => {
  /** What `reading` makes of the answer to `request`, or the refusal of an answer it could read nothing of. */
  const answered = async <Item>(
    request: Request,
    reading: (answer: unknown) => Read<Item>,
    within?: number,
  ): Promise<Item> => {
    const read = reading(await ask(client, request, within));
    if ('refused' in read) {
      throw new ContentApiError('malformed', `${request.path} : ${read.refused}`);
    }
    return read.item;
  };

  /** Tells the client what a reading of `route` set aside, when it set anything aside. */
  const report = (route: RouteName, setAside: readonly SetAside[]): void => {
    if (setAside.length > 0) {
      client.setAside(route, setAside);
    }
  };

  /** A list of the service, read, and what the reading set aside told. */
  const listed = async (
    route: RouteName,
    request: Request,
    reading: (answer: unknown) => Read<Listing>,
  ): Promise<Listing> => {
    const listing = await answered(request, reading);
    report(route, listing.intake.setAside);
    return listing;
  };

  return {
    getSections: async (): Promise<readonly Section[]> => {
      const intake = await answered(ROUTES.menu.request(), readMenu);
      report('menu', intake.setAside);
      return intake.kept;
    },

    /**
     * A section the service does not know is answered with an empty list and no word of it, as a page past the last is.
     * Every section the menu names has articles, so a first page with nothing in it is a section that is not there.
     */
    getFeed: async ({ section, cursor }: FeedQuery): Promise<Page<ArticleSummary>> => {
      if (section === undefined) {
        return paged(1, await listed('front', ROUTES.front.request(), readFront));
      }
      const page = pageOf(cursor);
      const listing = await listed('section', ROUTES.section.request(section, page), readList);
      if (page === 1 && isEmpty(listing)) {
        throw new ContentApiError('not-found', `rubrique inconnue du service : ${section}`);
      }
      return paged(page, listing);
    },

    getLiveFeed: async ({ cursor }: PageQuery): Promise<Page<ArticleSummary>> => {
      const page = pageOf(cursor);
      return paged(page, await listed('wire', ROUTES.wire.request(page), readList));
    },

    getArticle: async (id: ArticleId): Promise<Article> => answered(ROUTES.article.request(filedOf(id)), readArticle),

    getRecording: async (id: ArticleId): Promise<Recording> =>
      answered(ROUTES.recording.request(filedOf(id)), readRecording),

    /**
     * Only a page of the journal is asked about, as `journalPageOf` writes it — so no other address leaves the phone
     * from here, and none leaves with the query or the fragment a body wrote after it.
     */
    findArticle: async (address: string): Promise<ArticleId | null> => {
      const page = journalPageOf(address);
      return page === null ? null : answered(ROUTES.link.request(page), readLink, LINK_DEADLINE);
    },

    search: async ({ text, cursor }: SearchQuery): Promise<Page<ArticleSummary>> => {
      const page = pageOf(cursor);
      return paged(page, await listed('search', ROUTES.search.request(text, page), readResults));
    },
  };
};
