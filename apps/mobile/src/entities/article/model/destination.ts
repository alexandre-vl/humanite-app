import type { ArticleId } from '@huma/contracts';
import { slugOfPage } from '@huma/contracts';
import type { QueryClient } from '@tanstack/react-query';
import { articleOfSlug } from '../api/queries';

/** Where a link that points at a page of the journal takes the reader: an article of the app, or the page itself. */
type Destination = Readonly<{ kind: 'article'; id: ArticleId }> | Readonly<{ kind: 'page'; address: string }>;

/**
 * Where the link that points at `address` takes the reader.
 *
 * An address that names one of the journal's articles — by the slug that ends the article's page — opens in the
 * reader, found among what the app has read or among the newsroom's last few. Anything else opens where it lives:
 * an address naming no article, one naming an article neither carries, and one the service could not be asked
 * about. The rule is the same whether the address came from an alert (ADR-0043) or from a link inside an article,
 * so a reader always reaches the same place from the same page, whichever hand touched it.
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
