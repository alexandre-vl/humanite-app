import {
  blocksOf,
  PICTURE,
  readArticle,
  readFront,
  readLink,
  readList,
  readMenu,
  readPlain,
  readResults,
  readSummaries,
  STANDFIRST,
  textOf,
} from '@huma/contracts';
import type { Article, Listing, Read } from '@huma/contracts';
import type { UnknownRecord } from '@huma/unknown';
import { isList, isRecord } from '@huma/unknown';
import { expect, test } from 'vitest';
import { RECORDED } from './recorded.ts';

/**
 * The readings of the contracts, held against what the journal's service actually answered.
 *
 * The contracts hold each reading to its rule on samples written for the purpose; these hold them to the answers a
 * capture recorded, which is a measurement and not a rule — and the measurement is what a new capture moves, so the
 * answers are walked rather than counted, and a route or a shape no capture has shown yet is read by every case
 * below without a line changing here. They live beside the client because the answers do: they are the answers of the
 * service this package asks.
 */

/** The records a list of an answer holds, whatever else sits among them. */
const recordsIn = (list: unknown): readonly UnknownRecord[] =>
  isList(list) ? list.flatMap((item): readonly UnknownRecord[] => (isRecord(item) ? [item] : [])) : [];

/** The items a front puts on it: its own, those of a strip where the strip stood, and none of the strip of shorts. */
const laidOut = recordsIn(RECORDED.front.answer.items).flatMap((entry) =>
  entry['type'] === 'slider' ? (entry['style'] === 'shorts' ? [] : recordsIn(entry['items'])) : [entry],
);

/** Every list the capture kept, by the route that answered it, with the items it sent and what a reading makes of it. */
const LISTS: readonly Readonly<{ route: string; sent: readonly UnknownRecord[]; read: Read<Listing> }>[] = [
  { route: 'front', sent: laidOut, read: readFront(RECORDED.front.answer) },
  { route: 'wire', sent: recordsIn(RECORDED.wire.answer.items), read: readList(RECORDED.wire.answer) },
  { route: 'section', sent: recordsIn(RECORDED.section.answer.items), read: readList(RECORDED.section.answer) },
  {
    route: 'search',
    sent: recordsIn(RECORDED.search.answer.articles.items),
    read: readResults(RECORDED.search.answer),
  },
];

/** Every item of every list, as the service sent it. */
const SENT = LISTS.flatMap(({ sent }) => sent);

/** What a reading made, or the reason it refused, thrown so a case that expected an item says why it has none. */
const made = <Item>(read: Read<Item>): Item => {
  if ('refused' in read) {
    throw new Error(read.refused);
  }
  return read.item;
};

/** Every article the capture holds, by the shape the service gave it. */
const ARTICLES: readonly Readonly<{ shape: string; answer: UnknownRecord }>[] = Object.entries(RECORDED.articles).map(
  ([shape, kept]) => ({ shape, answer: kept.answer }),
);

/** The first article recorded whose shape says all of `parts`, as the service answered it. */
const recorded = (...parts: readonly string[]): UnknownRecord => {
  const kept = ARTICLES.find(({ shape }) => parts.every((part) => shape.split('/').includes(part)));
  if (kept === undefined) {
    throw new Error(`aucun article enregistré n’est ${parts.join(' et ')}`);
  }
  return kept.answer;
};

/** Every value held under one of `keys`, at whatever depth of whatever answer holds it. */
const fieldsOf = (value: unknown, keys: readonly string[]): readonly string[] => {
  if (isList(value)) {
    return value.flatMap((item) => fieldsOf(item, keys));
  }
  if (!isRecord(value)) {
    return [];
  }
  const own = keys.flatMap((key) => {
    const text = value[key];
    return typeof text === 'string' && text !== '' ? [text] : [];
  });
  return [...own, ...Object.values(value).flatMap((child: unknown) => fieldsOf(child, keys))];
};

/** What a screen puts on a line rather than in a paragraph, whichever answer of the service carries it. */
const LINES = fieldsOf(RECORDED, ['title', STANDFIRST, 'excerpt', 'legend', 'credit', 'name', 'label']);

/** What a reading made of an article's body, one line to a block. */
const linesOf = (article: Article): readonly string[] => blocksOf(article).map(textOf);

/** Markup, or an entity, that a reading should have turned into the words it stands for. */
const MARKUP = /<[^>]*>|&[a-z]+;|&#\d+;/iu;

test('the capture holds lists, bodies and short fields to read', () => {
  expect(ARTICLES.length).toBeGreaterThan(4);
  expect(LINES.length).toBeGreaterThan(50);
});

test.each(LISTS)('$route: every item the service answered is read, in its order, and none is set aside', (list) => {
  const { intake } = made(list.read);
  expect(intake.setAside).toEqual([]);
  expect(intake.kept.map((summary) => summary.id)).toEqual(list.sent.map((item) => String(item['id'])));
});

test('the front is whole, and every paged list says another page follows', () => {
  const followed = LISTS.map(({ route, read }) => [route, made(read).followed]);
  expect(Object.fromEntries(followed)).toEqual({ front: false, wire: true, section: true, search: true });
});

/** The front sets its shorts in a strip: they look like items, and the service answers 404 to each. */
test('the shorts of the front are not among its articles', () => {
  const shorts = recordsIn(RECORDED.front.answer.items).filter((entry) => entry['style'] === 'shorts');
  const ids = shorts.flatMap((strip) => recordsIn(strip['items'])).map((item) => String(item['id']));
  expect(ids.length).toBeGreaterThan(0);
  expect(made(readFront(RECORDED.front.answer)).intake.kept.filter((summary) => ids.includes(summary.id))).toEqual([]);
});

test('no title, standfirst or name reaches the domain carrying the journal’s markup', () => {
  const lines = readSummaries(SENT).kept.flatMap(({ title, standfirst, excerpt, byline }) => [
    title,
    standfirst ?? '',
    excerpt ?? '',
    byline ?? '',
  ]);
  expect(lines.filter((line) => MARKUP.test(line))).toEqual([]);
});

/** The service gives a credit a line of its own, and the desk writes its « © » on it: a reading keeps the two apart. */
test('a credit is read as the journal prints one, and no caption keeps a mark of it', () => {
  const heroes = readSummaries(SENT).kept.flatMap(({ hero }) => (hero === undefined ? [] : [hero]));
  const credits = heroes.flatMap(({ credit }) => (credit === undefined ? [] : [credit]));
  expect(credits.length).toBeGreaterThan(0);
  expect(credits.filter((credit) => !credit.startsWith('©\u00A0'))).toEqual([]);
  expect(heroes.filter(({ caption }) => (caption ?? '').includes('©'))).toEqual([]);
  expect(heroes.filter(({ caption }) => MARKUP.test(caption ?? ''))).toEqual([]);
});

test('the menu is read whole, in the newsroom’s order, each section under the slug its list is filed under', () => {
  const explorer = recordsIn(RECORDED.menu.answer.menus).find((menu) => menu['key'] === 'explorer');
  const sections = recordsIn(explorer?.['items']).filter((entry) => entry['type'] === 'section');
  const { kept, setAside } = made(readMenu(RECORDED.menu.answer));
  expect(setAside).toEqual([]);
  expect(kept).toHaveLength(sections.length);
  expect(kept[0]).toEqual({ id: 'politique', label: 'Politique' });
});

test('a date of the service is read as the instant it names, on the offset it writes', () => {
  const [first] = RECORDED.wire.answer.items;
  const [read] = readSummaries(RECORDED.wire.answer.items).kept;
  expect(first.published_at).toBe('2026-12-23T10:54:20+00:00');
  expect(Date.parse(read?.publishedAt ?? '')).toBe(Date.UTC(2026, 11, 23, 10, 54, 20));
});

/** Every cover of an article is the journal's, whose address the contracts take as the app draws it. */
test('every cover the journal served is one the contracts read as the journal’s', () => {
  const covers = SENT.flatMap((item) => fieldsOf(item['cover'], ['source_url']));
  expect(covers.length).toBeGreaterThan(10);
  expect(covers.filter((url) => !PICTURE.safeParse({ kind: 'journal', url }).success)).toEqual([]);
});

test('no short field of the service reaches a screen carrying a tag, an entity or a blank at its edges', () => {
  expect(LINES.filter((html) => MARKUP.test(readPlain(html)))).toEqual([]);
  expect(LINES.filter((html) => readPlain(html) !== readPlain(html).trim())).toEqual([]);
});

test('the space the journal writes so a line will not break there survives the reading', () => {
  const spaced = LINES.filter((html) => html.includes('&nbsp;'));
  expect(spaced.length).toBeGreaterThan(0);
  expect(spaced.filter((html) => !readPlain(html).includes('\u00A0'))).toEqual([]);
});

/** The service says who may read a body, and `is_premium` says only that the journal sells it to someone. */
test.each(ARTICLES)(
  '$shape: the article is read, its body open to whom the service gave it and to no one else',
  (kept) => {
    const article = made(readArticle(kept.answer));
    expect(article.body.kind).toBe(kept.shape.split('/').includes('withheld') ? 'withheld' : 'open');
    expect(article.title).toBe(readPlain(String(kept.answer['title'])));
  },
);

test.each(ARTICLES)(
  '$shape: nothing written for a browser, and no other article’s headline, survives',
  ({ answer }) => {
    const article = made(readArticle(answer));
    const words = article.body.kind === 'open' ? linesOf(article).join('\n') : '';
    expect(words).not.toMatch(MARKUP);
    expect(words).not.toContain('corps tronqué');
    expect(words).not.toMatch(/\p{Ll}\p{Lu}\p{Ll}/u);
    const trees = [answer['visible_content'], answer['full_content']].map(recordsIn);
    const headlines = trees
      .flat()
      .filter((node) => node['type'] === 'block:related_article')
      .flatMap((node) => (isRecord(node['attrs']) ? [readPlain(String(node['attrs']['title']))] : []));
    expect(headlines.filter((headline) => words.includes(headline))).toEqual([]);
  },
);

/**
 * A reserved article a reader bought comes with both texts, the opening anyone sees and the whole of it. The recording
 * keeps of the whole what the opening shows, this repository being public, so its end is written here.
 */
test('a reader who bought an article is given the whole of it, and not the opening anyone sees', () => {
  const bought = recorded('bought');
  const opening = String(bought['visible_content_html']);
  expect(String(bought['full_content_html']).length).toBeLessThan(opening.length + 40);
  const whole = { ...bought, full_content_html: `${String(bought['full_content_html'])}<p>La fin, vendue.</p>` };
  const lines = linesOf(made(readArticle(whole)));
  expect(lines.at(-1)).toBe('La fin, vendue.');
  expect(lines.join('\n')).not.toContain('...');
  expect(linesOf(made(readArticle({ ...bought, full_content_html: null, full_content: null }))).at(-1)).toMatch(
    /\.\.\.$/u,
  );
});

/** A speaker is introduced in one line — the name in bold, then what they do — as the journal writes it. */
test('the box introducing a speaker is read as one line, where the text left a place for it', () => {
  const lines = linesOf(made(readArticle(recorded('debater'))));
  expect(lines[0]).toBe('Par Meriem Ghenim, avocate');
});

test('a box is read where it stood, its title as a heading and its text after it', () => {
  const blocks = blocksOf(made(readArticle(recorded('encadre'))));
  const at = blocks.findIndex((block) => textOf(block) === 'Les signataires');
  expect(blocks[at]?.type).toBe('heading');
  expect(blocks[at + 1]?.type).toBe('paragraph');
});

/** A mark without its note would be a stray figure at the end of a word. */
test('a note is read under the mark the text gives it, after the text', () => {
  const lines = linesOf(made(readArticle(recorded('debater', 'footnote_ref'))));
  expect(lines.at(-1)).toMatch(/^\(1\) Cass\. crim\./u);
  expect(lines.slice(0, -1).filter((line) => line.includes('\u00A0(1)'))).toHaveLength(1);
});

test('a link of a body keeps where it points', () => {
  const linked = blocksOf(made(readArticle(recorded('classic', 'open')))).flatMap((block) =>
    block.type === 'paragraph' ? block.spans.flatMap((span) => (span.type === 'link' ? [span.url] : [])) : [],
  );
  expect(linked.length).toBeGreaterThan(0);
  expect(linked.filter((url) => !url.startsWith('https://'))).toEqual([]);
});

test('a video of the journal is read as a video, with its film and its body open', () => {
  const article = made(readArticle(recorded('video')));
  expect(article.format).toBe('video');
  expect(article.film?.url).toBe('https://dai.ly/xbzizmm');
  expect(article.body.kind).toBe('open');
});

/**
 * A film is what a video item links to, and a link that is no film of the journal costs the item that link and nothing
 * else, as a picture from elsewhere costs it its picture.
 */
test.each([
  { sent: 'as null', film: null },
  { sent: 'as an address that is no film of the journal', film: { source_url: 'https://example.org/video' } },
])('a video whose film is sent $sent is kept, without a film', ({ film }) => {
  const article = made(readArticle({ ...recorded('video'), main_video: film }));
  expect(article.format).toBe('video');
  expect(article.film).toBeUndefined();
});

/**
 * What the service shows anyone of an article it keeps back is its opening, and on a list nothing says whose it is.
 * Reading that opening, or a whole sent beside the refusal, would hand a reader an article that stops mid-way, or one
 * they have not bought.
 */
test.each([
  { shape: 'the opening beside it, as the service answers it', over: {} },
  { shape: 'the whole beside it', over: { full_content_html: '<p>Le corps entier.</p>' } },
])('an article kept back is withheld, with $shape', ({ over }) => {
  const article = made(readArticle({ ...recorded('withheld'), ...over }));
  expect(article.body).toEqual({ kind: 'withheld' });
  expect(JSON.stringify(article)).not.toContain('paragraph');
});

/** One odd item costs the list nothing but itself: set aside where it sat, with its reason, the rest served. */
test('an item the schemas cannot read is set aside where it sat, and the rest are served', () => {
  const [first] = SENT;
  const intake = readSummaries([
    first,
    { ...first, id: 3_999_997, article_format: 'podcast' },
    { ...first, id: 3_999_998, published_at: 'hier matin' },
    { ...first, id: 3_999_999 },
  ]);
  expect(intake.setAside.map((aside) => aside.at)).toEqual([1, 2]);
  expect(intake.setAside[0]?.says).toMatch(/^article_format : .* \(reçu « podcast »\)$/u);
  expect(intake.setAside[1]?.says).toContain('hier matin');
  expect(intake.kept.map((summary) => summary.id)).toEqual([String(first?.['id']), '3999999']);
});

/**
 * The name the journal's site gives an article is how an alert finds it (ADR-0043): every item the capture recorded
 * keeps its own, as the service sent it.
 */
test('every item the service listed keeps the slug the service gave it', () => {
  expect(readSummaries(SENT).kept.map((summary) => summary.slug)).toEqual(SENT.map((item) => item['slug']));
});

/** A slug nothing prints costs nothing but itself: sent as null, as a number or as no slug at all, the item stays. */
test('a slug the contracts cannot read costs the item its slug, and not the item', () => {
  const [first = {}] = SENT;
  const unnamed = Object.fromEntries(Object.entries(first).filter(([field]) => field !== 'slug'));
  const intake = readSummaries([
    { ...first, slug: null },
    { ...first, slug: 3_861_029 },
    { ...first, slug: 'Élections en Allemagne' },
    unnamed,
  ]);
  expect(intake.setAside).toEqual([]);
  expect(intake.kept.map((summary) => summary.slug)).toEqual([undefined, undefined, undefined, undefined]);
});

test('a list of which no item could be read is refused, and says why; an empty one is a list holding nothing', () => {
  const { pagination } = RECORDED.wire.answer;
  const unread = readList({ items: SENT.map((item) => ({ ...item, published_at: 'hier soir' })), pagination });
  expect('refused' in unread && unread.refused).toContain('hier soir');
  const past = made(readList({ items: [], pagination: { ...pagination, total: 0 } }));
  expect(past).toEqual({ intake: { kept: [], setAside: [] }, followed: false });
});

/** The opening is there on every article, and the right to the rest too: a body without either is not one it sends. */
test.each([
  {
    shape: 'a body that is not the service’s',
    field: 'visible_content_html',
    value: ['une liste'],
    received: 'une liste',
  },
  { shape: 'no body', field: 'visible_content_html', value: undefined, received: 'rien' },
  { shape: 'no word of who may read it', field: 'paywalled', value: undefined, received: 'rien' },
])('an article with $shape is refused with its reason, not read as an empty one', ({ field, value, received }) => {
  const read = readArticle({ ...recorded('classic', 'open'), [field]: value });
  expect('refused' in read && read.refused).toContain(field);
  expect('refused' in read && read.refused).toContain(`(reçu ${received})`);
});

/**
 * The head of an article is drawn twice — once from what a list knew, once from the article itself — and a reader
 * sees one head, so the two must be the same: an article filed without a standfirst has none in either, and the start
 * of its text is kept apart, under its own name.
 */
test('an article filed without a standfirst carries none, its body given or withheld', () => {
  for (const kept of [recorded('open'), recorded('withheld')]) {
    const article = made(readArticle({ ...kept, [STANDFIRST]: '' }));
    expect(article.standfirst).toBeUndefined();
    expect(article.excerpt).toBe(readPlain(String(kept['excerpt'])));
  }
});

test('the link the service was asked about leads to the article of that page', () => {
  const listed = readSummaries(SENT).kept.find((summary) => summary.slug === RECORDED.link.answer.slug);
  expect(listed).toBeDefined();
  expect(made(readLink(RECORDED.link.answer))).toBe(listed?.id);
});
