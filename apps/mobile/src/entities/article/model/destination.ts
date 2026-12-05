import type { ArticleId } from '@huma/contracts';
import { slugOfPage } from '@huma/contracts';
import type { QueryClient } from '@tanstack/react-query';
import { articleOfPage, articleOfSlug } from '../api/queries';

/** Where an address of the journal takes the reader: an article, read in the app's own reader, or the page itself. */
type Destination = Readonly<{ kind: 'article'; id: ArticleId }> | Readonly<{ kind: 'page'; address: string }>;

/** The destination `find` names for `address`: its article when it names one, and the page whenever it cannot. */
const placed = async (address: string, find: () => Promise<ArticleId | null>): Promise<Destination> => {
  try {
    const id = await find();
    return id === null ? { kind: 'page', address } : { kind: 'article', id };
  } catch {
    return { kind: 'page', address };
  }
};

/**
 * Where the alert that points at `address` takes the reader.
 *
 * The journal's app opens that address in a web view, whatever it is (`HumaniteActivity.java`, `onClick`). This app
 * reads the journal's articles itself, so an address that names one — by the slug that ends an article's page — opens
 * it in its reader, found among what the app has read or among the newsroom's last few (ADR-0043). Anything else it
 * cannot read is opened where it lives: an address naming no article, one naming an article neither carries, and one
 * the journal could not be asked about. The reader always gets what the alert announced, one way or the other.
 */
export const destinationOf = async (cache: QueryClient, address: string): Promise<Destination> => {
  const slug = slugOfPage(address);
  return slug === null ? { kind: 'page', address } : placed(address, async () => articleOfSlug(cache, slug));
};

/**
 * Where a link inside an article, pointing at `address`, takes the reader.
 *
 * A link to another of the journal's articles opens it in the reader, whenever it was published: the site names the
 * piece behind each of its pages, where an alert's newsroom's last ten would miss most of what a body points back at.
 * Anything the app cannot read is opened where it lives — another site, a page of the journal that is no article, and
 * a page the site could not be asked about in time — so a link never does nothing.
 */
export const linkDestinationOf = async (cache: QueryClient, address: string): Promise<Destination> =>
  placed(address, async () => articleOfPage(cache, address));
