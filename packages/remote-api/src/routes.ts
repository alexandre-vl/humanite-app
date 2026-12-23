import { FILED_PATTERN } from '@huma/contracts';
import type { FiledId, SectionId } from '@huma/contracts';

/**
 * The routes of the journal's service the app reads, written once: how each request is made, and which recorded
 * request answers it. The client asks through the first; the capture sorts a recorded session through the second; so
 * neither can drift from the other, and a route no recording answers is a route the tests have no answer for.
 */

/** Where the service answers: the host the journal moved its app to in December 2026. */
export const SERVICE = 'https://api.humanite.fr';

/** The path every route of the service lives under: the version of its interface. */
export const SERVICE_ROOT = '/v1';

/** A request of the service: the path under its root, and the query it carries, in the order it is written. */
export type Request = Readonly<{ path: string; query: readonly (readonly [string, string])[] }>;

/** A list of the wire or of a section, which one path answers: the query says which of the two is asked for. */
const LISTED = '/wp/posts';

/** The name a request says which section's list it wants under. Without it, the list is the wire. */
const SECTION = 'section';

/**
 * The routes, each as the request that asks it, the pattern of the paths that answer it, and, for the two lists that
 * share a path, whether a query naming a section is this route's or the other's.
 *
 * The wire is every section's items together, the newest first; a section's own list is the same path with its slug.
 * A link is a page of the journal's site, which the service says the article of. A recording is an article's own, under
 * the article's path. Nothing asks for the articles of a list by their ids, or for the pieces related to one, which
 * live under paths of their own.
 */
export const ROUTES = {
  front: {
    request: (): Request => ({ path: '/wp/editions/current', query: [] }),
    answers: (path: string): boolean => path.endsWith('/wp/editions/current'),
  },
  wire: {
    request: (page: number): Request => ({ path: LISTED, query: [['page', String(page)]] }),
    answers: (path: string, names: ReadonlySet<string>): boolean => path.endsWith(LISTED) && !names.has(SECTION),
  },
  menu: {
    request: (): Request => ({ path: '/wp/menus', query: [] }),
    answers: (path: string): boolean => path.endsWith('/wp/menus'),
  },
  section: {
    request: (section: SectionId, page: number): Request => ({
      path: LISTED,
      query: [
        ['page', String(page)],
        [SECTION, section],
      ],
    }),
    answers: (path: string, names: ReadonlySet<string>): boolean => path.endsWith(LISTED) && names.has(SECTION),
  },
  article: {
    request: (id: FiledId): Request => ({ path: `/wp/posts/${id}`, query: [] }),
    answers: (path: string): boolean => new RegExp(`/wp/posts/${FILED_PATTERN}$`, 'u').test(path),
  },
  recording: {
    request: (id: FiledId): Request => ({ path: `/wp/posts/${id}/audio`, query: [] }),
    answers: (path: string): boolean => new RegExp(`/wp/posts/${FILED_PATTERN}/audio$`, 'u').test(path),
  },
  search: {
    request: (text: string, page: number): Request => ({
      path: '/wp/search',
      query: [
        ['q', text],
        ['page', String(page)],
      ],
    }),
    answers: (path: string): boolean => path.endsWith('/wp/search'),
  },
  link: {
    request: (page: string): Request => ({ path: '/links/resolve', query: [['url', page]] }),
    answers: (path: string): boolean => path.endsWith('/links/resolve'),
  },
} as const satisfies Readonly<
  Record<
    string,
    Readonly<{
      request: (...args: never[]) => Request;
      answers: (path: string, names: ReadonlySet<string>) => boolean;
    }>
  >
>;

/** A route of the service the app reads. */
export type RouteName = keyof typeof ROUTES;

/** The routes, in the order the app reads them: a list and not a key lookup, so nothing is narrowed by assertion. */
const NAMES: readonly RouteName[] = ['front', 'wire', 'menu', 'section', 'article', 'recording', 'search', 'link'];

/** The names a query carries, whatever their order, without the empty one a leading `?` or a doubled `&` leaves. */
export const namesOf = (query: string): ReadonlySet<string> =>
  new Set(
    query
      .replace(/^\?/u, '')
      .split('&')
      .filter((pair) => pair !== '')
      .map((pair) => pair.split('=')[0] ?? ''),
  );

/** The route a path of the service answers under `query`, or `undefined` for one the app never asks. */
export const routeOf = (path: string, query: string): RouteName | undefined => {
  const names = namesOf(query);
  return NAMES.find((name) => ROUTES[name].answers(path, names));
};

/** The address a request is sent to: the service, its root, the path, and the query if it has one, each part encoded. */
export const addressOf = (request: Request): string => {
  const query = request.query
    .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`)
    .join('&');
  return `${SERVICE}${SERVICE_ROOT}${request.path}${query === '' ? '' : `?${query}`}`;
};

/**
 * What an address of the service asks, the other way round from `addressOf`: the path under the service's root, and
 * the query as it was written. `null` for an address anywhere else, which no request of this client is.
 */
const partsOf = (address: string): Readonly<{ path: string; query: string }> | null => {
  const root = `${SERVICE}${SERVICE_ROOT}`;
  if (!address.startsWith(`${root}/`)) {
    return null;
  }
  const [path = '', query = ''] = address.slice(root.length).split('?');
  return { path, query };
};

/**
 * The route an address of the service asks, with the path and the query it asks it with: `undefined` for an address
 * anywhere else, or for a path no route of this client answers. What a replay or a judge reads of an address it did
 * not build, in one place.
 */
export const routeAt = (address: string): Readonly<{ route: RouteName; path: string; query: string }> | undefined => {
  const parts = partsOf(address);
  const route = parts === null ? undefined : routeOf(parts.path, parts.query);
  return parts === null || route === undefined ? undefined : { route, ...parts };
};
