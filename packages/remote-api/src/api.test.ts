import { ARTICLE_ID, ContentApiError, QUESTION, SECTION_ID } from '@huma/contracts';
import type { ContentErrorCode, SetAside } from '@huma/contracts';
import { expect, test } from 'vitest';
import { createRemoteApi, LINK_DEADLINE } from './api.ts';
import type { Client } from './api.ts';
import { replayed, reply } from './bench.ts';
import { DEADLINE } from './deadline.ts';
import { RECORDED } from './recorded.ts';
import { routeAt, SERVICE, SERVICE_ROOT } from './routes.ts';
import type { RouteName } from './routes.ts';
import type { Reply } from './transport.ts';

/** A reply of the service holding `body`, written as the JSON it arrives as. */
const json = async (status: number, body: unknown): Promise<Reply> => reply(status, JSON.stringify(body));

/**
 * A client over a replay of the capture, which `answer` may take a route of over; every address asked, every header
 * sent, every deadline set and every item set aside is kept for the test to read.
 */
const replaying = (answer?: (route: RouteName, query: string) => Promise<Reply> | undefined, reader?: string) => {
  const asked: string[] = [];
  const carried: Readonly<Record<string, string>>[] = [];
  const waited: number[] = [];
  const setAside: (readonly [RouteName, readonly SetAside[]])[] = [];
  const client: Client<number> = {
    fetch: async (address, init) => {
      asked.push(address);
      carried.push(init.headers);
      const at = routeAt(address);
      return (at === undefined ? undefined : answer?.(at.route, at.query)) ?? replayed(address);
    },
    abortable: () => ({ signal: 0, abort: () => undefined }),
    after: (delay) => {
      waited.push(delay);
      return () => undefined;
    },
    setAside: (route, items) => {
      setAside.push([route, items]);
    },
    token: () => reader,
  };
  return { api: createRemoteApi(client), asked, carried, waited, setAside };
};

/** The cause a read failed with, or `null` when it answered or failed with no cause of the contract's. */
const failedWith = async (read: Promise<unknown>): Promise<ContentErrorCode | null> =>
  read.then(
    () => null,
    (error: unknown) => (error instanceof ContentApiError ? error.code : null),
  );

/** Where every route of the service lives, as an address begins. */
const ROOT = `${SERVICE}${SERVICE_ROOT}`;

/** The ids of the items a recorded list holds, as the domain writes them. */
const idsOf = (items: readonly Readonly<{ id: number }>[]): readonly string[] => items.map((item) => String(item.id));

test('the sections are the menu’s, in its order, the slug for an id', async () => {
  const { api, asked } = replaying();
  const sections = await api.getSections();
  expect(sections.map((section) => section.id).slice(0, 3)).toEqual(['politique', 'social-et-economie', 'societe']);
  expect(sections).toHaveLength(13);
  expect(asked).toEqual([`${ROOT}/wp/menus`]);
});

test('the front is one answer, and no page follows it', async () => {
  const { api, asked } = replaying();
  const front = await api.getFeed({});
  expect(front.items.length).toBeGreaterThan(0);
  expect(front.nextCursor).toBeNull();
  expect(asked).toEqual([`${ROOT}/wp/editions/current`]);
});

test('a section is asked under its own slug, without asking for the menu first', async () => {
  const { api, asked } = replaying();
  const own = await api.getFeed({ section: SECTION_ID.parse('feminisme') });
  expect(asked).toEqual([`${ROOT}/wp/posts?page=1&section=feminisme`]);
  expect(own.items.map((item) => item.id)).toEqual(idsOf(RECORDED.section.answer.items));
});

/** The service counts what a list holds, and says which page of it this is: a page follows until the count is read. */
test('a page of a section opens the next while the count is not read, and the last one ends the list', async () => {
  const { items } = RECORDED.section.answer;
  const { api, asked } = replaying((route, query): Promise<Reply> | undefined =>
    route === 'section'
      ? json(200, { items, pagination: { page: query.includes('page=1') ? 1 : 2, per_page: 20, total: 26 } })
      : undefined,
  );
  const section = SECTION_ID.parse('monde');
  const one = await api.getFeed({ section });
  expect(one.nextCursor).toBe('2');
  const two = await api.getFeed({ section, cursor: one.nextCursor ?? '' });
  expect(asked.at(-1)).toBe(`${ROOT}/wp/posts?page=2&section=monde`);
  expect(two.nextCursor).toBeNull();
});

test('the wire is asked page by page, every section together', async () => {
  const { api, asked } = replaying();
  const one = await api.getLiveFeed({});
  expect(one.items.map((item) => item.id)).toEqual(idsOf(RECORDED.wire.answer.items));
  await api.getLiveFeed({ cursor: one.nextCursor ?? '' });
  expect(asked).toEqual([`${ROOT}/wp/posts?page=1`, `${ROOT}/wp/posts?page=2`]);
});

/** What the service answers of a section it does not know: 200, and nothing in it, as of a page past the last. */
const NOTHING = { items: [], pagination: { page: 1, per_page: 20, total: 0 } };

test('a section the service knows nothing of is not found; a page past its last is a page with nothing in it', async () => {
  const { api } = replaying((route): Promise<Reply> | undefined =>
    route === 'section' ? json(200, NOTHING) : undefined,
  );
  const section = SECTION_ID.parse('sport');
  expect(await failedWith(api.getFeed({ section }))).toBe('not-found');
  expect(await api.getFeed({ section, cursor: '9' })).toEqual({ items: [], nextCursor: null });
});

/** An app updated over an older one holds the cursors that one minted, and an address can hold any word at all. */
test('a cursor this client never minted, and an article of the corpus, are not found — and never asked', async () => {
  const { api, asked } = replaying();
  for (const cursor of ['', '0', '-1', '1.5', 'abc', '2026-12-23T10:54:20+00:00']) {
    expect(await failedWith(api.getLiveFeed({ cursor }))).toBe('not-found');
    expect(await failedWith(api.getFeed({ section: SECTION_ID.parse('monde'), cursor }))).toBe('not-found');
  }
  expect(await failedWith(api.getArticle(ARTICLE_ID.parse('pol-a1')))).toBe('not-found');
  expect(asked).toEqual([]);
});

test('an article is read whole by the number it was filed under', async () => {
  const { api, asked } = replaying();
  const [kept] = Object.values(RECORDED.articles).filter((each) => !each.answer.paywalled);
  const id = String(kept?.answer.id);
  const article = await api.getArticle(ARTICLE_ID.parse(id));
  expect(article.id).toBe(id);
  expect(article.body.kind).toBe('open');
  expect(asked).toEqual([`${ROOT}/wp/posts/${id}`]);
});

/** What the service answers a reader who may listen, as it was read on 23/12/2026. */
const HEARD = {
  id: 4033081,
  duration_seconds: 482,
  url: 'https://www.humanite.fr/wp-content/uploads/2026/12/01MAFEQES2G1GCH9J41CZ7C6VP.mp3',
};

test('a recording is asked for under its article, as the reader who listens', async () => {
  const { api, asked, carried } = replaying(
    (route): Promise<Reply> | undefined => (route === 'recording' ? json(200, HEARD) : undefined),
    'jeton-de-labonne',
  );
  expect(await api.getRecording(ARTICLE_ID.parse('4033081'))).toEqual({ url: HEARD.url, seconds: 482 });
  expect(asked).toEqual([`${ROOT}/wp/posts/4033081/audio`]);
  expect(carried.map((headers) => headers['authorization'])).toEqual(['Bearer jeton-de-labonne']);
});

/** Refused to a reader who has not subscribed, whom it must not sign out; and to nobody, for want of a sign-in. */
test('a recording kept for subscribers is refused, and a dead token is not mistaken for it', async () => {
  const id = ARTICLE_ID.parse('4033081');
  for (const [status, reader, cause] of [
    [403, 'jeton-de-labonne', 'refused'],
    [403, undefined, 'refused'],
    [401, 'jeton-mort', 'expired'],
  ] as const) {
    const { api } = replaying(
      (route): Promise<Reply> | undefined => (route === 'recording' ? json(status, { error: true }) : undefined),
      reader,
    );
    expect(await failedWith(api.getRecording(id))).toBe(cause);
  }
  const { api, asked } = replaying();
  expect(await failedWith(api.getRecording(ARTICLE_ID.parse('pol-a1')))).toBe('not-found');
  expect(asked).toEqual([]);
});

test('a search asks its question without the blanks around it, and says the page it wants', async () => {
  const { api, asked } = replaying();
  const found = await api.search({ text: QUESTION.parse('  école  ') });
  expect(asked).toEqual([`${ROOT}/wp/search?q=%C3%A9cole&page=1`]);
  expect(found.items.map((item) => item.id)).toEqual(idsOf(RECORDED.search.answer.articles.items));
  expect(found.nextCursor).toBe('2');
});

/** An odd item costs the list itself, and it is told to the door rather than dropped in silence. */
test('what a reading sets aside is told, by the route it came from', async () => {
  const { items, pagination } = RECORDED.wire.answer;
  const [first, ...rest] = items;
  const { api, setAside } = replaying((route): Promise<Reply> | undefined =>
    route === 'wire' ? json(200, { items: [{ ...first, published_at: 'hier soir' }, ...rest], pagination }) : undefined,
  );
  const wire = await api.getLiveFeed({});
  expect(wire.items).toHaveLength(rest.length);
  expect(setAside.map(([route, aside]) => [route, aside.map((item) => item.at)])).toEqual([['wire', [0]]]);
});

test('an answer that holds no list is refused as unreadable', async () => {
  const { api } = replaying((route): Promise<Reply> | undefined =>
    route === 'wire' ? json(200, { error: true }) : undefined,
  );
  expect(await failedWith(api.getLiveFeed({}))).toBe('malformed');
});

/** The service grants the right; the client only asks as itself, with the token this reader's own login earned. */
test('a reader who signed in is asked for as themselves, and nobody carries no token at all', async () => {
  for (const [reader, bearer] of [
    ['jeton-de-labonne', 'Bearer jeton-de-labonne'],
    [undefined, undefined],
  ] as const) {
    const { api, asked, carried } = replaying(undefined, reader);
    await api.getFeed({});
    await api.getSections();
    await api.search({ text: QUESTION.parse('école') });
    await api.findArticle(PAGE);
    expect(asked).toHaveLength(4);
    expect(carried.map((headers) => headers['authorization'])).toEqual(asked.map(() => bearer));
  }
});

/** A page of the journal, as the body of an article links to one. */
const PAGE = 'https://www.humanite.fr/monde/afd/elections-en-allemagne-victoire-de-la-gauche-percee-de-lafd';

test('a page of the journal is turned into the article it carries', async () => {
  const { api, asked } = replaying();
  expect(await api.findArticle(PAGE)).toBe(String(RECORDED.link.answer.id));
  expect(asked).toEqual([`${ROOT}/links/resolve?url=${encodeURIComponent(PAGE)}`]);
});

test('an old link to the journal is asked about at the address the site serves it on', async () => {
  const { api, asked } = replaying();
  await api.findArticle(`${PAGE.replace('https://www.', 'http://')}?utm_source=lettre#commentaires`);
  expect(asked).toEqual([`${ROOT}/links/resolve?url=${encodeURIComponent(PAGE)}`]);
});

/** What a body links to outside the journal is the reader's business, and the journal's service is told nothing of it. */
test('an address that is no page of the journal carries no article, and the service is not told of it', async () => {
  const { api, asked } = replaying();
  for (const address of [
    'https://example.org/monde/afd/un-article',
    'https://www.humanite.fr/',
    'https://boutique.humanite.fr/abonnement',
    'https://humanite.fr.example.org/monde/afd/un-article',
  ]) {
    expect(await api.findArticle(address)).toBeNull();
  }
  expect(asked).toEqual([]);
});

test('a page the service finds no article behind carries none', async () => {
  for (const answer of [
    { destination: 'web', reason: 'not_found', url: PAGE, ttl: 60 },
    { destination: 'app', type: 'section', id: 12, slug: 'monde', url: PAGE, params: {}, ttl: 60 },
  ]) {
    const { api } = replaying((route): Promise<Reply> | undefined =>
      route === 'link' ? json(200, answer) : undefined,
    );
    expect(await api.findArticle(PAGE)).toBeNull();
  }
});

/** A finger was just lifted off the link: the reader is told within three seconds, where a list is given fifteen. */
test('a link is given a shorter deadline than a reading', async () => {
  const { api, waited } = replaying();
  await api.findArticle(PAGE);
  await api.getLiveFeed({});
  expect(waited).toEqual([LINK_DEADLINE, DEADLINE]);
});
