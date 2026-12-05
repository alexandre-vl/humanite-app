import { ARTICLE_ID, ContentApiError, journalPageOf } from '@huma/contracts';
import type { ArticleId } from '@huma/contracts';
import { beforeDeadline } from './deadline.ts';
import type { Ports } from './transport.ts';
import { causeOf, CLIENT_NAME } from './transport.ts';

/**
 * How long a page of the site is given to say which piece it carries: three seconds.
 *
 * A reader is waiting on it with a finger just lifted, not a screen loading. Asked on 05/12/2026, the site answered the
 * headers of three of its articles in 0.16 to 0.81 s; past three seconds the page is opened as it is, rather than the
 * reader left in front of a link that did nothing.
 */
export const SITE_DEADLINE = 3000;

/**
 * The number the site files a page's piece under, read off the reply's `Link` header.
 *
 * The journal's site is WordPress, which hands every article page's short address in a header — measured on
 * 05/12/2026: `link: <https://www.humanite.fr/?p=3861029>; rel=shortlink`, the number the service files the same piece
 * under. Only that address is read, with the site's own host and nothing after the number, so no other header and no
 * other site can name a piece.
 */
const SHORT_ADDRESS = /<https:\/\/(?:www\.)?humanite\.fr\/\?p=(?<id>\d+)>;\s*rel="?shortlink"?/u;

/**
 * The number of the piece the page at `address` carries, asked of the journal's site, or `null` for a page that names
 * none: an address that is no page of the journal, a page the site no longer has, and a page whose reply names no
 * piece — a section, a tag, an author.
 *
 * Only a page of the journal is asked, as `journalPageOf` writes it — over https, which a phone may insist on, and at
 * the host the site answers on — so no other address leaves the phone from here, and an old link is followed by the
 * site's own redirect to the page it is now. It is asked for its headers alone — the page itself is two hundred
 * kilobytes the reader is about to read in the app — and as nobody: no token and no cookie, since what the page
 * carries does not depend on who asks, and under this client's own name. A failure names its cause as a read of the
 * service does, for the caller to open the page.
 */
export const pieceOfPage = async <Signal>(ports: Ports<Signal>, address: string): Promise<ArticleId | null> => {
  const page = journalPageOf(address);
  if (page === null) {
    return null;
  }
  const reply = await beforeDeadline(
    ports,
    () => new ContentApiError('timeout', `${page} : aucune réponse en ${String(SITE_DEADLINE / 1000)} s`),
    async (signal) => {
      try {
        return await ports.fetch(page, { headers: { 'user-agent': CLIENT_NAME }, signal, method: 'HEAD' });
      } catch {
        throw new ContentApiError('offline', `${page} : le site n’a pas été atteint`);
      }
    },
    SITE_DEADLINE,
  );
  const cause = causeOf(reply.status, false);
  if (cause === 'not-found') {
    return null;
  }
  if (cause !== undefined) {
    throw new ContentApiError(cause, `${page} : statut ${String(reply.status)}`);
  }
  const piece = ARTICLE_ID.safeParse(SHORT_ADDRESS.exec(reply.header('link') ?? '')?.groups?.['id']);
  return piece.success ? piece.data : null;
};
