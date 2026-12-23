import { FILED_ID, SECTION_ID } from '@huma/contracts';
import { expect, test } from 'vitest';
import { RECORDED } from './recorded.ts';
import { addressOf, ROUTES, routeAt, routeOf } from './routes.ts';

test('the front is asked at the current edition, whatever its date', () => {
  expect(addressOf(ROUTES.front.request())).toBe('https://api.humanite.fr/v1/wp/editions/current');
});

test('a section’s own list is asked under its slug, page by page', () => {
  expect(addressOf(ROUTES.section.request(SECTION_ID.parse('social-et-economie'), 2))).toBe(
    'https://api.humanite.fr/v1/wp/posts?page=2&section=social-et-economie',
  );
});

/** What a reader types holds anything at all, and an address holds only what is encoded for it. */
test('a question travels in the query as itself, whatever it holds', () => {
  expect(addressOf(ROUTES.search.request('écologie & “sociale” ?', 1))).toBe(
    'https://api.humanite.fr/v1/wp/search?q=%C3%A9cologie%20%26%20%E2%80%9Csociale%E2%80%9D%20%3F&page=1',
  );
});

test('a page of the journal is asked about whole, as one value of the query', () => {
  expect(addressOf(ROUTES.link.request('https://www.humanite.fr/monde/afd/un-article'))).toBe(
    'https://api.humanite.fr/v1/links/resolve?url=https%3A%2F%2Fwww.humanite.fr%2Fmonde%2Fafd%2Fun-article',
  );
});

test('an article is asked by the number the journal filed it under, and its recording under it', () => {
  const id = FILED_ID.parse('3860965');
  expect(ROUTES.article.request(id)).toEqual({ path: '/wp/posts/3860965', query: [] });
  expect(ROUTES.recording.request(id)).toEqual({ path: '/wp/posts/3860965/audio', query: [] });
  expect(routeOf('/wp/posts/3860965', '')).toBe('article');
  expect(routeOf('/wp/posts/3860965/audio', '')).toBe('recording');
});

/** The capture sorts its answers through the same table: each answer it kept is filed under the route it answers. */
test('every recorded answer is answered by the route it is filed under', () => {
  const { articles, ...single } = RECORDED;
  for (const [route, kept] of Object.entries(single)) {
    expect(routeOf(kept.path, kept.query)).toBe(route);
  }
  for (const kept of Object.values(articles)) {
    expect(routeOf(kept.path, kept.query)).toBe('article');
  }
});

/** One path answers the wire and every section's list: only the query says which was asked. */
test('the wire and a section’s list share a path, and are told apart by the section the query names', () => {
  expect(routeOf('/wp/posts', 'page=3')).toBe('wire');
  expect(routeOf('/wp/posts', '?section=monde&page=3')).toBe('section');
});

test('a path the app never asks is no route of its own', () => {
  for (const path of ['/wp/posts/batch', '/wp/posts/4045301/related', '/wp/posts/', '/wp/editions', '/me/profile']) {
    expect(routeOf(path, '')).toBeUndefined();
  }
});

test('an address is read back as the route it asks, and one anywhere else as none', () => {
  expect(routeAt('https://api.humanite.fr/v1/wp/posts?page=2&section=monde')).toEqual({
    route: 'section',
    path: '/wp/posts',
    query: 'page=2&section=monde',
  });
  expect(routeAt('https://api.humanite.fr/v2/wp/posts?page=2')).toBeUndefined();
  expect(routeAt('https://example.org/v1/wp/posts?page=2')).toBeUndefined();
});
