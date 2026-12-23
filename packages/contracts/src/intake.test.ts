import { describe, expect, test } from 'vitest';
import {
  judgeIntake,
  readArticle,
  readFront,
  readLink,
  readList,
  readMenu,
  readRecording,
  readResults,
  readSummaries,
} from './index.ts';
import type { ArticleSummary, Read } from './index.ts';
import { STANDFIRST } from './remote.ts';

/**
 * The judging answers whether a reading holds the rule, on a sample written for the purpose. What the reading makes
 * of the answers the journal's service actually sent is measured beside the client that asks for them, in the
 * package that keeps those answers.
 */
test('the reading of this module serves what it reads, all of it, in order, and names the rest', () => {
  expect(judgeIntake(readSummaries)).toEqual([]);
});

/** An item as the service sends one, with whatever a test says of it. */
const post = (over: Readonly<Record<string, unknown>> = {}): Readonly<Record<string, unknown>> => ({
  id: 4047006,
  slug: 'un-article',
  published_at: '2026-12-23T11:01:43+00:00',
  title: 'Un titre',
  [STANDFIRST]: 'Un chapô.',
  excerpt: 'Un chapô.',
  cover: null,
  signature: [{ name: 'La rédaction' }],
  article_format: 'classic',
  is_premium: false,
  ...over,
});

const summary = (over: Readonly<Record<string, unknown>>): ArticleSummary => {
  const [item] = readSummaries([post(over)]).kept;
  if (item === undefined) {
    throw new Error('l’item n’a pas été lu');
  }
  return item;
};

const itemOf = <Item>(read: Read<Item>): Item => {
  if ('refused' in read) {
    throw new Error(read.refused);
  }
  return read.item;
};

describe('an item', () => {
  test('is dated by the instant it names, whatever zone it names it in', () => {
    expect(summary({}).publishedAt).toBe('2026-12-23T11:01:43.000Z');
    expect(summary({ published_at: '2026-12-23T12:01:43+01:00' }).publishedAt).toBe('2026-12-23T11:01:43.000Z');
    expect(summary({ published_at: '2026-12-22T16:00:00Z' }).publishedAt).toBe('2026-12-22T16:00:00.000Z');
  });

  test.each([
    { signature: [{ name: 'Emilio Meslet' }], byline: 'Emilio Meslet' },
    { signature: [{ name: 'Emilio Meslet' }, { name: 'Anthony Cortes' }], byline: 'Emilio Meslet et Anthony Cortes' },
    { signature: [{ name: 'A' }, { name: ' ' }, { name: 'B' }, { name: 'C' }], byline: 'A, B et C' },
    { signature: [{ name: 'Maurice Midena' }, { name: 'Avec l’AFP' }], byline: 'Maurice Midena avec l’AFP' },
    { signature: [{ name: 'Avec l’AFP' }], byline: 'Avec l’AFP' },
    { signature: [], byline: undefined },
    { signature: null, byline: undefined },
  ])('is signed by every name the service gives, as $byline', ({ signature, byline }) => {
    expect(summary({ signature }).byline).toBe(byline);
  });

  test.each([
    { filed: 'classic', format: 'article' },
    { filed: 'critique', format: 'article' },
    { filed: 'magazine', format: 'article' },
    { filed: 'opinion', format: 'column' },
    { filed: 'video', format: 'video' },
    { filed: 'serie', format: 'series' },
    { filed: 'live', format: 'live' },
  ])('filed as $filed is known as $format', ({ filed, format }) => {
    expect(summary({ article_format: filed }).format).toBe(format);
  });

  test('carries its picture with the credit the service gives it, or else the one its caption ends on', () => {
    const url = 'https://www.humanite.fr/wp-content/uploads/2026/12/LBD.jpg';
    const heroOf = (credit: string, legend: string): unknown =>
      summary({ cover: { source_url: url, credit, legend } }).hero;
    const picture = { kind: 'journal', url };
    expect(heroOf('©AFP', 'À Tours.')).toEqual({ picture, caption: 'À Tours.', credit: '©\u00A0AFP' });
    expect(heroOf('', 'À Tours. ©ABACA')).toEqual({ picture, caption: 'À Tours.', credit: '©\u00A0ABACA' });
    expect(heroOf('©AFP', 'À Tours. ©ABACA')).toEqual({ picture, caption: 'À Tours.', credit: '©\u00A0AFP' });
    expect(heroOf('', '')).toEqual({ picture });
  });

  test('keeps its place without the picture of a film, which the journal does not hold', () => {
    const cover = { source_url: 'https://s2.dmcdn.net/v/abc/x480', credit: '', legend: '' };
    expect(summary({ article_format: 'video', cover }).hero).toBeUndefined();
  });

  test('links its film from the article it is set in, or from itself on the front', () => {
    const url = 'https://dai.ly/xbzizmm';
    expect(summary({ main_video: { source_url: url } }).film).toEqual({ url });
    expect(summary({ source_url: url }).film).toEqual({ url });
    expect(summary({ source_url: 'https://www.humanite.fr/une-page' }).film).toBeUndefined();
  });

  test('loses a slug the site would never write, and nothing else', () => {
    expect(summary({ slug: 'un-article' }).slug).toBe('un-article');
    expect(summary({ slug: 12 }).slug).toBeUndefined();
    expect(summary({ slug: 'Un Article' }).slug).toBeUndefined();
  });
});

describe('a page of a list', () => {
  const listed = (page: number, total: number): boolean =>
    itemOf(readList({ items: [post()], pagination: { page, per_page: 20, total } })).followed;

  test('is followed by another while the service says there is more, however few items this one holds', () => {
    expect(listed(1, 21)).toBe(true);
    expect(listed(2, 40)).toBe(false);
    expect(listed(1, 1)).toBe(false);
  });

  test('with nothing in it is a list with nothing in it, and one no item of which can be read is refused', () => {
    const empty = { items: [], pagination: { page: 9, per_page: 20, total: 0 } };
    expect(itemOf(readList(empty))).toEqual({ intake: { kept: [], setAside: [] }, followed: false });
    expect(readList({ ...empty, items: [{}, {}] })).toHaveProperty('refused');
    expect(readList({ items: 'non' })).toHaveProperty('refused');
  });
});

test('a search is read off the articles it reached, and its own word for another page', () => {
  const answer = (more: boolean): unknown => ({
    articles: { items: [post()], pagination: { page: 1, per_page: 20, total: 10_000, has_more: more } },
    videos: { items: [{ id: 1 }] },
  });
  expect(itemOf(readResults(answer(true))).followed).toBe(true);
  expect(itemOf(readResults(answer(false))).intake.kept).toHaveLength(1);
  expect(itemOf(readResults(answer(false))).followed).toBe(false);
});

test('the front lays the articles of a strip where the strip stands, and leaves the shorts out', () => {
  const front = itemOf(
    readFront({
      id: '2026-12-23_noon',
      items: [
        post({ id: 1 }),
        { type: 'slider', style: 'shorts', items: [post({ id: 8 }), post({ id: 9 })] },
        { type: 'slider', style: 'thematic', items: [post({ id: 2 }), post({ id: 3 })] },
        post({ id: 4 }),
      ],
    }),
  );
  expect(front.intake.kept.map((item) => item.id)).toEqual(['1', '2', '3', '4']);
  expect(front.intake.setAside).toEqual([]);
  expect(front.followed).toBe(false);
});

describe('the menu', () => {
  const entry = (type: string, slug: string): unknown => ({ id: 1, label: 'Une&nbsp;rubrique', type, ref: { slug } });

  test('is the sections of the one that lists them, in their order, less what opens something else', () => {
    const menu = itemOf(
      readMenu({
        menus: [
          { key: 'topics_bar', items: [entry('section', 'ailleurs')] },
          {
            key: 'explorer',
            items: [entry('section', 'politique'), entry('surtitre', 'enquete'), entry('section', 'sport')],
          },
        ],
      }),
    );
    expect(menu.kept).toEqual([
      { id: 'politique', label: 'Une\u00A0rubrique' },
      { id: 'sport', label: 'Une\u00A0rubrique' },
    ]);
    expect(menu.setAside).toEqual([]);
  });

  test('names the entry it cannot read, and is refused when it is not there', () => {
    const menus = [{ key: 'explorer', items: [entry('section', 'politique'), entry('section', 'Pas Un Slug')] }];
    expect(itemOf(readMenu({ menus })).setAside).toHaveLength(1);
    expect(readMenu({ menus: [{ key: 'services', items: [] }] })).toHaveProperty('refused');
  });
});

describe('a link', () => {
  test('leads to the article whose number it gives, and to none otherwise', () => {
    expect(itemOf(readLink({ destination: 'app', type: 'article', id: 4046943 }))).toBe('4046943');
    expect(itemOf(readLink({ destination: 'app', type: 'section', id: 8 }))).toBeNull();
    expect(itemOf(readLink({ destination: 'web', reason: 'not_found', type: null, id: null }))).toBeNull();
  });

  test('to an article with no number is an answer nothing can be made of', () => {
    expect(readLink({ destination: 'app', type: 'article', id: null })).toHaveProperty('refused');
    expect(readLink('non')).toHaveProperty('refused');
  });
});

describe('an article', () => {
  const opened = (over: Readonly<Record<string, unknown>>): unknown =>
    itemOf(readArticle({ ...post(), paywalled: false, visible_content_html: '<p>Un.</p>', ...over })).body;
  const speaker = { type: 'block:debater', attrs: { name: 'Ékoué' } };
  const place = '<figure data-lh-block="0"></figure>';

  test('fills the places of the text it reads from the tree of that text, and not of the other', () => {
    const lines = (body: unknown): string => JSON.stringify(body);
    expect(lines(opened({ visible_content_html: place, visible_content: [speaker] }))).toContain('Ékoué');
    const whole = { full_content_html: place, full_content: [speaker], visible_content: [] };
    expect(lines(opened(whole))).toContain('Ékoué');
  });

  test('opens without its boxes and its notes when they come in a shape nobody knows', () => {
    expect(opened({ visible_content: 'non', footnotes: [{ note: 1 }] })).toEqual({
      kind: 'open',
      blocks: [{ type: 'paragraph', spans: [{ type: 'text', text: 'Un.' }] }],
    });
  });

  test('is kept back when the service says so, and refused when the service says nothing of it', () => {
    expect(opened({ paywalled: true })).toEqual({ kind: 'withheld' });
    expect(readArticle({ ...post(), visible_content_html: '<p>Un.</p>' })).toHaveProperty('refused');
  });

  const heard = (over: Readonly<Record<string, unknown>>): number | undefined =>
    itemOf(readArticle({ ...post(), paywalled: false, visible_content_html: '<p>Un.</p>', ...over })).audioSeconds;

  test('says how long its recording lasts, its body given or kept back', () => {
    expect(heard({ audio: { duration_seconds: 482 } })).toBe(482);
    expect(heard({ audio: { duration_seconds: 482 }, paywalled: true })).toBe(482);
  });

  /** The journal records most of its articles and not all, and what it says of one is no reason to lose the article. */
  test.each([null, undefined, {}, 'non', { duration_seconds: '482' }, { duration_seconds: 0 }])(
    'has no recording, and is still an article, where the service says %j of one',
    (audio) => {
      expect(heard({ audio })).toBeUndefined();
    },
  );
});

describe('a recording', () => {
  const url = 'https://www.humanite.fr/wp-content/uploads/2026/12/01MAFEQES2G1GCH9J41CZ7C6VP.mp3';

  test('is a file of the journal, and how long it lasts', () => {
    expect(itemOf(readRecording({ id: 4033081, duration_seconds: 482, url }))).toEqual({ url, seconds: 482 });
  });

  test.each([
    { answer: { duration_seconds: 482, url: url.replace('www.humanite.fr', 'example.org') }, why: 'another host' },
    {
      answer: { duration_seconds: 482, url: url.replace('www.humanite.fr', 'www.humanite.fr.example.org') },
      why: 'a host that begins as the journal’s does',
    },
    {
      answer: { duration_seconds: 482, url: url.replace('https', 'http') },
      why: 'an address anyone on the way can answer',
    },
    { answer: { duration_seconds: 0, url }, why: 'no length' },
    { answer: { duration_seconds: 482 }, why: 'no address' },
    { answer: null, why: 'nothing' },
  ])('is refused with $why', ({ answer }) => {
    expect(readRecording(answer)).toHaveProperty('refused');
  });
});
