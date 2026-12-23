import type { ArticleId } from '@huma/contracts';
import { journalPageOf, slugOfPage } from '@huma/contracts';
import type { QueryClient } from '@tanstack/react-query';
import { articleOfSlug, knownPieceOf } from '../api/queries';

/** Where an address of the journal takes the reader: an article, read in the app's own reader, or the page itself. */
type Destination = Readonly<{ kind: 'article'; id: ArticleId }> | Readonly<{ kind: 'page'; address: string }>;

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
  if (slug === null) {
    return { kind: 'page', address };
  }
  try {
    const id = await articleOfSlug(cache, slug);
    return id === null ? { kind: 'page', address } : { kind: 'article', id };
  } catch {
    return { kind: 'page', address };
  }
};

/**
 * Where a link inside an article takes the reader: an article the app knows of, a page of the journal for the service
 * to name the piece behind, or the page itself.
 */
type LinkDestination = Destination | Readonly<{ kind: 'linked'; page: string }>;

/**
 * Where a link inside an article, pointing at `address`, takes the reader, decided at once (ADR-0046).
 *
 * A link to another of the journal's articles opens it in the reader, whenever it was published. An article the app
 * already knows of — from a list it has read, or from what the service said of the page before — opens as a card opens
 * it. A page of the journal nobody has spoken for yet opens the screen that asks the service, which stands in for the
 * article from the touch: the reader sees the link take them somewhere before anyone has answered, and never waits in
 * front of a link that seems to do nothing. Everything else is opened where it lives — another site, and a page the
 * service has already said carries no piece.
 */
export const linkDestinationOf = (cache: QueryClient, address: string): LinkDestination => {
  const page = journalPageOf(address);
  if (page === null) {
    return { kind: 'page', address };
  }
  const known = knownPieceOf(cache, page);
  if (known === undefined) {
    return { kind: 'linked', page };
  }
  return known === null ? { kind: 'page', address } : { kind: 'article', id: known };
};
