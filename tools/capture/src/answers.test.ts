import { STANDFIRST } from '@huma/contracts';
import type { UnknownRecord } from '@huma/unknown';
import { isList, isRecord } from '@huma/unknown';
import { expect, test } from 'vitest';
import { chooseAnswers, moduleOf } from './answers.ts';
import type { Exchange } from './har.ts';

/** An exchange of the service, as the reading of a capture hands it over: only what the choosing reads is varied. */
const exchange = (path: string, query: string, answer: unknown, over: Partial<Exchange> = {}): Exchange => ({
  at: '2026-12-23T11:00:00.000Z',
  method: 'GET',
  url: `https://api.humanite.fr${path}${query}`,
  host: 'api.humanite.fr',
  path,
  query,
  status: 200,
  mime: 'application/json',
  requestBody: null,
  responseBody: JSON.stringify(answer),
  ...over,
});

/** An item of a list, of a format and a reservation of its own. */
const post = (id: number, format: string, premium: boolean): UnknownRecord => ({
  id,
  article_format: format,
  is_premium: premium,
  [STANDFIRST]: 'Un chapeau.',
  tags: [{ id: 1, title: 'un mot-clé' }],
  signature: [{ name: 'La rédaction', bio: 'une vie', image: { sizes: {} } }],
  cover: { source_url: 'https://www.humanite.fr/une.jpg', credit: '', legend: '', urls: { banner: 'une adresse' } },
});

const PARAGRAPH = `<p>${'Une phrase du journal. '.repeat(40)}</p>`;

/** An article as the service answers one, `over` making it another. */
const article = (over: UnknownRecord): UnknownRecord => ({
  id: 4_022_793,
  article_format: 'opinion',
  is_premium: false,
  paywalled: false,
  visible_content_html: PARAGRAPH,
  visible_content: [{ type: 'p', children: [{ type: '#text', value: 'Une phrase du journal.' }] }],
  footnotes: [],
  meter: { status: 'can_unlock', used: 2 },
  ...over,
});

const RECORDING = 'https://www.humanite.fr/wp-content/uploads/2026/12/01MAFEQES2G1GCH9J41CZ7C6VP.mp3';

const PAGING = { page: 1, per_page: 20, total: 90 };

const FRONT = {
  id: '2026-12-23_noon',
  items: [
    post(1, 'classic', true),
    post(2, 'classic', true),
    post(3, 'classic', false),
    { type: 'slider', style: 'shorts', items: [post(10, 'video', false), post(11, 'video', false)] },
    post(4, 'serie', true),
  ],
};

const CAPTURE: readonly Exchange[] = [
  exchange('/v1/wp/posts', '?page=1', '<html>Redirecting</html>', { status: 301 }),
  exchange('/v1/wp/editions/current', '', FRONT),
  exchange('/v1/wp/editions/current', '', { id: '2026-12-23_evening', items: [post(9, 'video', true)] }),
  exchange('/v1/wp/menus', '', { menus: [{ key: 'explorer', items: [{ type: 'section' }, { type: 'section' }] }] }),
  exchange('/v1/wp/posts', '?page=1&section=monde', { items: [post(5, 'classic', true)], pagination: PAGING }),
  exchange('/v1/links/resolve', '?url=https%3A%2F%2Fwww.humanite.fr%2F', { type: 'home', id: null }),
  exchange('/v1/wp/posts/4022793', '', article({})),
  exchange('/v1/wp/posts/4022793/audio', '', { id: 4_022_793, duration_seconds: 482, url: RECORDING }),
  exchange('/v1/me/profile', '', { email: 'quelquun' }),
];

/** The ids of the items an answer kept, in their order; an item with none, as a strip has none, by its style. */
const idsOf = (answer: UnknownRecord | undefined): readonly unknown[] => {
  const items = answer?.['items'];
  return isList(items) ? items.map((item) => (isRecord(item) ? (item['id'] ?? item['style']) : null)) : [];
};

test('each route keeps the first answer it was given, with the request that asked it, under the service’s root', () => {
  const { answers } = chooseAnswers(CAPTURE);
  expect(answers.front?.path).toBe('/wp/editions/current');
  expect(answers.front?.query).toBe('');
  expect(answers.front?.answer['id']).toBe('2026-12-23_noon');
  expect(answers.menu?.path).toBe('/wp/menus');
});

/** The wire and a section share a path, and only the query says which of the two was asked for. */
test('a section’s list and the wire are told apart by their query', () => {
  const { answers } = chooseAnswers(CAPTURE);
  expect(answers.section?.query).toBe('?page=1&section=monde');
  expect(answers.wire).toBeUndefined();
});

/** A list is kept for its shapes: one item per format and reservation, a free item never lost behind reserved ones. */
test('a list keeps one item per shape, a free one and a strip among them, in the order the service sent them', () => {
  const front = chooseAnswers(CAPTURE).answers.front?.answer;
  expect(idsOf(front)).toEqual([1, 3, 'shorts', 4]);
  const items = front?.['items'];
  const strip: unknown = isList(items) ? items[2] : undefined;
  expect(isRecord(strip) ? idsOf(strip) : []).toEqual([10]);
});

/** Seven formats and six places: a format first met at the end of a page is worth more than a second classic. */
test('a list too long for its shapes keeps its formats before anything else that sets two items apart', () => {
  const unsigned = { ...post(2, 'classic', false), signature: [] };
  const items = [post(1, 'classic', false), unsigned, post(3, 'classic', true)].concat(
    ['serie', 'critique', 'video', 'opinion', 'magazine'].map((format, at) => post(10 + at, format, false)),
  );
  const { answers } = chooseAnswers([exchange('/v1/wp/posts', '?page=1', { items, pagination: PAGING })]);
  expect(idsOf(answers.wire?.answer)).toEqual([1, 10, 11, 12, 13, 14]);
});

test('a search keeps the shapes of its articles and of its films, each in the list the service sent them in', () => {
  const { answers } = chooseAnswers([
    exchange('/v1/wp/search', '?q=climat&page=1', {
      query: 'climat',
      articles: { items: [post(1, 'classic', true), post(2, 'classic', true)], pagination: PAGING },
      videos: { items: [post(3, 'video', false), post(4, 'video', false)] },
    }),
  ]);
  const { articles, videos, query } = answers.search?.answer ?? {};
  expect(query).toBe('climat');
  expect(isRecord(articles) ? idsOf(articles) : []).toEqual([1]);
  expect(isRecord(videos) ? idsOf(videos) : []).toEqual([3]);
});

test('the menu is kept whole: its sections are its shape', () => {
  const menus = chooseAnswers(CAPTURE).answers.menu?.answer['menus'];
  expect(menus).toEqual([{ key: 'explorer', items: [{ type: 'section' }, { type: 'section' }] }]);
});

/** An article and its recording share the start of a path, and neither may be taken for the other. */
test('the recording of an article is kept as it came, under a path of its own', () => {
  const { answers, articles } = chooseAnswers(CAPTURE);
  expect(answers.recording).toEqual({
    path: '/wp/posts/4022793/audio',
    query: '',
    answer: { id: 4_022_793, duration_seconds: 482, url: RECORDING },
  });
  expect(Object.values(articles).map(({ path }) => path)).toEqual(['/wp/posts/4022793']);
});

/** The official app asks where the home page leads each time it starts, and this one asks about articles. */
test('a link that leads to an article is kept over one that leads elsewhere, whichever came first', () => {
  const led = exchange('/v1/links/resolve', '?url=https%3A%2F%2Fwww.humanite.fr%2Fmonde%2Fun-article', {
    type: 'article',
    id: 4_022_793,
  });
  expect(chooseAnswers(CAPTURE).answers.link?.answer['type']).toBe('home');
  expect(chooseAnswers([...CAPTURE, led]).answers.link?.answer['type']).toBe('article');
  expect(chooseAnswers([led, ...CAPTURE]).answers.link?.answer['type']).toBe('article');
});

test('nothing keeps the fields no reading reads, nor what the service counts of the reader who was recorded', () => {
  const written = moduleOf(chooseAnswers(CAPTURE));
  for (const left of ['un mot-clé', 'une vie', 'une adresse', 'meter', 'can_unlock']) {
    expect(written).not.toContain(left);
  }
  expect(written).toContain('https://www.humanite.fr/une.jpg');
});

/** A body is kept long enough to read a structure and never whole. */
test('an article is kept with its prose cut short after a paragraph', () => {
  const { articles } = chooseAnswers([
    exchange('/v1/wp/posts/4022793', '', article({ visible_content_html: PARAGRAPH.repeat(30) })),
  ]);
  const kept = articles['opinion/open'];
  const body = kept?.answer['visible_content_html'];
  expect(kept?.path).toBe('/wp/posts/4022793');
  expect(typeof body === 'string' ? body.length : 0).toBeLessThan(7100);
  expect(typeof body === 'string' ? body : '').toMatch(/<\/p>\n<!-- … corps tronqué … -->$/u);
});

/** This repository is public: of an article the journal sells, it holds what the journal shows to anyone. */
test('an article given to who bought it is kept no further than the opening the service shows everyone', () => {
  const sold = '<p>Ce que seul un abonné lit.</p>';
  const box = { type: 'block:encadre', attrs: { title: 'Un encadré', content_html: sold } };
  const { articles } = chooseAnswers([
    exchange(
      '/v1/wp/posts/4022793',
      '',
      article({
        is_premium: true,
        visible_content_html: `${PARAGRAPH}<p>Un début...</p>`,
        full_content_html: `${PARAGRAPH}<p>Un début de phrase, puis sa fin.</p>${sold.repeat(9)}`,
        full_content: [{ type: 'div', children: [box] }],
      }),
    ),
  ]);
  const kept = articles['opinion/bought/encadre']?.answer;
  expect(kept?.['full_content_html']).toBe(`${PARAGRAPH}\n<!-- … corps tronqué … -->`);
  expect(kept?.['full_content']).toMatchObject([
    { type: 'div', children: [{ type: 'block:encadre', attrs: { title: 'Un encadré' } }] },
  ]);
  expect(JSON.stringify(kept)).not.toContain('Ce que seul un abonné lit');
});

/** The tree is the text a second time, but for the blocks the text leaves a place for, each named by its rank. */
test('the tree beside a body keeps its blocks where they sat, and none of the text it repeats', () => {
  const debater = { type: 'block:debater', attrs: { name: 'Une oratrice', function: 'sociologue' } };
  const box = { type: 'block:encadre', attrs: { title: 'Un encadré', content_html: PARAGRAPH.repeat(9) } };
  const note = { type: 'block:footnote_ref', attrs: { number: 1 } };
  const { articles } = chooseAnswers([
    exchange(
      '/v1/wp/posts/4022793',
      '',
      article({
        visible_content: [
          { type: 'p', children: [{ type: '#text', value: 'Du texte.' }, note] },
          debater,
          { type: 'p', children: [{ type: '#text', value: 'Du texte encore.' }] },
          { type: 'div', children: [box] },
        ],
      }),
    ),
  ]);
  const kept = articles['opinion/open/debater/encadre/footnote_ref'];
  const written = JSON.stringify(kept?.answer['visible_content']);
  expect(written).not.toContain('Du texte');
  expect(written.length).toBeLessThan(2000);
  expect(kept?.answer['visible_content']).toMatchObject([
    { type: 'p', children: [note] },
    debater,
    { type: 'div', children: [{ type: 'block:encadre', attrs: { title: 'Un encadré' } }] },
  ]);
});

/** The same article twice, once before the reader signed in: what each hold a reading to is not the same thing. */
test('an article kept back, one bought and one open to all are three shapes, and the fullest of each is kept', () => {
  const { articles } = chooseAnswers([
    exchange('/v1/wp/posts/1', '', article({ paywalled: true })),
    exchange('/v1/wp/posts/1', '', article({ full_content_html: PARAGRAPH.repeat(4), full_content: [] })),
    exchange('/v1/wp/posts/2', '', article({})),
    exchange('/v1/wp/posts/3', '', article({ visible_content_html: PARAGRAPH.repeat(2) })),
  ]);
  expect(Object.keys(articles)).toEqual(['opinion/withheld', 'opinion/bought', 'opinion/open']);
  expect(articles['opinion/open']?.path).toBe('/wp/posts/3');
});

test('what did not go through, or is not a reading of the service, is not kept, and what is lacking is named', () => {
  const list = { items: [post(1, 'classic', true)], pagination: PAGING };
  const chosen = chooseAnswers([
    ...CAPTURE,
    exchange('/v1/wp/posts', '?page=1', list, { method: 'POST' }),
    exchange('/v1/wp/posts', '?page=1', list, { url: 'https://example.org/v1/wp/posts?page=1' }),
    exchange('/v1/wp/posts', '?page=1', list, { mime: 'text/html' }),
  ]);
  expect(chosen.missing).toEqual(['wire', 'search']);
  expect(moduleOf(chosen)).not.toContain('quelquun');
});

test('the module a reading writes names the service’s word for a standfirst through the contracts’ constant', () => {
  const written = moduleOf(chooseAnswers(CAPTURE));
  expect(written).toContain("import { STANDFIRST } from '@huma/contracts';");
  expect(written).toContain('[STANDFIRST]:');
  expect(written).not.toContain(`"${STANDFIRST}"`);
  expect(written).toContain(' * - `opinion/open`');
});
