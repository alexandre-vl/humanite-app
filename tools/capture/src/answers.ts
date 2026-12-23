import { STANDFIRST } from '@huma/contracts';
import { routeOf, SERVICE, SERVICE_ROOT } from '@huma/remote-api';
import type { RouteName } from '@huma/remote-api';
import type { UnknownRecord } from '@huma/unknown';
import { isList, isRecord } from '@huma/unknown';
import type { Exchange } from './har.ts';

/**
 * Choosing, from recorded sessions, the few answers worth keeping — and writing them down as a module.
 *
 * A capture holds hundreds of exchanges and most of them say nothing about the journal: telemetry, fonts, a payment
 * form, a video player. What is kept is one answer per route the app reads, and one article per shape of body the
 * journal files. The point is not to archive a session, it is to hold the schemas against what the service really
 * answers, and for that a handful of answers is enough — provided they are the right ones.
 *
 * Two things are trimmed, and both for the same reason: what is written here is tracked by git and pushed to a
 * remote, and the prose of a newspaper belongs to the newspaper. A list keeps one item per distinct shape rather
 * than all twenty, and an article keeps the opening of its body. A shape is what a schema is held against; the rest
 * is somebody's copy.
 *
 * What a future capture adds, it adds by itself: articles are keyed by the shape the service gave them, so a session
 * that opens a kind of article no capture has shown yet lands under a new key, and the tests that walk that table
 * cover it without a line changing.
 *
 * Several sessions are read as one, the first answer to a route winning. The session of the official app comes first,
 * and says what that app asks. What it never asked — on 23/12/2026, a search, and the article behind a link — comes
 * from a session of this client's own requests, saved by a browser like any other.
 *
 * Each answer is kept with the request that asked it — its path under the service's root and its query — so a test can
 * replay it at the address a client asks, and a rule can hold the client's addresses to the ones the service was
 * recorded answering.
 */

/** Where the answers a capture keeps are written down: beside the client of the service they are the answers of. */
export const RECORDED_PATH = 'packages/remote-api/src/recorded.ts';

/**
 * How much of an article's body is kept: enough to read a structure, never enough to read the article.
 *
 * Measured on the 2026-12-23 articles this repository keeps, where the shapes that matter sit at these offsets: a
 * heading at 2,140 of one and 2,348 of another, the place of a block at 1,026, 2,842 and 3,411, a second heading and a
 * second block at 4,858 and 6,172. A budget of seven thousand signs holds two of each.
 *
 * It is the budget of a text the journal shows to anyone. One it gives only to who bought it is kept as far as the
 * opening it shows everyone, and no further: this repository is public, and what is sold is not its to hand out.
 */
const BODY_SIGNS = 7000;

/** How much of a box is kept, whose text the service sends beside the body: a paragraph or two of it. */
const BOX_SIGNS = 1500;

/**
 * The fields left out of every answer, at whatever depth: none is read, and together they are half of its weight — 48
 * thousand signs of the 90 of a list of twenty. A picture comes with the addresses of twelve sizes of it, an author
 * with their portrait, their life and their accounts, an item with its tags, a film with its two posters. `meter` is
 * how many articles the reader who was recorded has left to open, which is theirs and not the journal's.
 */
const LEFT_OUT: ReadonlySet<string> = new Set([
  'sizes',
  'urls',
  'app_image',
  'cover_thumbnail_url',
  'tags',
  'bio',
  'links',
  'thumbnail',
  'thumbnail_vertical',
  'meter',
]);

/** The routes that answer once and are kept one answer each; an article is kept per shape instead. */
type SingleRoute = Exclude<RouteName, 'article'>;

/** Those routes, in the order this repository reads them and writes them down. */
const SINGLES: readonly SingleRoute[] = ['front', 'wire', 'menu', 'section', 'recording', 'search', 'link'];

/** How many items of a list are kept: a list is kept for its shapes, and the wire's first page held six of them. */
const ITEMS = 6;

/** How many items of a strip of the front are kept, a strip being one item among those of its list. */
const STRIP_ITEMS = 2;

/** A body of the service, read far enough to be sorted and trimmed but not modelled: that is the contracts' work. */
type Post = UnknownRecord;
type Body = UnknownRecord;

/** A field of the wire read as the word it is, or the word that says it was not one. */
const wordOf = (value: unknown, absent: string): string => (typeof value === 'string' ? value : absent);

/** Whether the service sent some words under a field, says so without them, or left the field out. */
const saidOf = (value: unknown, name: string): string =>
  value === undefined ? `absent-${name}` : value === null || value === '' ? `no-${name}` : name;

/** A value of the wire without the fields no reading reads, at whatever depth they sit. */
const lightened = (value: unknown): unknown => {
  if (isList(value)) {
    return value.map(lightened);
  }
  if (!isRecord(value)) {
    return value;
  }
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, held]) => (LEFT_OUT.has(key) ? [] : [[key, lightened(held)] as const])),
  );
};

/**
 * What makes one item of a list tell a reader something another does not: the format the journal gave it, whether it
 * is reserved, how many signed it, and which of the fields it may leave out it actually carries. Two items of the same
 * shape hold a schema to the same thing; a free item and a reserved one do not, the reserved one being where a body can
 * be kept back.
 */
const shapeOf = (post: Post): string => {
  const cover = isRecord(post['cover']) ? post['cover'] : {};
  const signed = isList(post['signature']) ? post['signature'].length : 0;
  return [
    wordOf(post['article_format'], 'none'),
    post['is_premium'] === true ? 'premium' : 'free',
    signed > 1 ? 'signatures' : signed === 1 ? 'signature' : 'no-signature',
    saidOf(cover['credit'], 'credit'),
    saidOf(cover['legend'], 'legend'),
    saidOf(post[STANDFIRST], 'standfirst'),
    saidOf(post['main_video'] ?? post['source_url'], 'film'),
    typeof post['id'],
  ].join('/');
};

/** The items a strip of the front sets side by side, or `null` for an item that is no strip. */
const stripOf = (item: Post): readonly unknown[] | null => {
  const items: unknown = item['items'];
  return isList(items) ? items : null;
};

/**
 * One item per distinct shape, in the order the service sent them, up to `most`: the formats first come first, then
 * what else sets two items of a format apart. A strip is kept beside them whatever their number, its own items chosen
 * the same way.
 */
const varied = (items: readonly unknown[], most: number): readonly Post[] => {
  const posts = items.flatMap((item): readonly Post[] => (isRecord(item) ? [item] : []));
  const singles = posts.filter((post) => stripOf(post) === null);
  const first = (name: (post: Post) => string): readonly Post[] => {
    const seen = new Set<string>();
    return singles.filter((post) => {
      const shape = name(post);
      const fresh = !seen.has(shape);
      seen.add(shape);
      return fresh;
    });
  };
  const chosen = new Set(
    [...new Set([...first((post) => wordOf(post['article_format'], 'none')), ...first(shapeOf)])].slice(0, most),
  );
  return posts.flatMap((post): readonly Post[] => {
    const strip = stripOf(post);
    if (strip !== null) {
      return [{ ...post, items: varied(strip, STRIP_ITEMS) }];
    }
    return chosen.has(post) ? [post] : [];
  });
};

/** `body` with the list it holds under `items` cut to one item per shape. */
const shortened = (body: Body): Body =>
  isList(body['items']) ? { ...body, items: varied(body['items'], ITEMS) } : body;

/**
 * What is kept of the answer of a route. The two paged lists and the front hold their items at the top; a search holds
 * its articles and its films in a list each; the menu, a recording and a link hold no prose, and are kept as they came.
 */
const TRIMS: Readonly<Record<SingleRoute, (body: Body) => Body>> = {
  front: shortened,
  wire: shortened,
  section: shortened,
  search: (body) =>
    Object.fromEntries(Object.entries(body).map(([key, held]) => [key, isRecord(held) ? shortened(held) : held])),
  menu: (body) => body,
  recording: (body) => body,
  link: (body) => body,
};

/** The opening of a body, cut after a paragraph so the sample stays whole. */
const opening = (html: string, most: number): string => {
  if (html.length <= most) {
    return html;
  }
  const stop = html.lastIndexOf('</p>', most);
  return `${html.slice(0, stop > 0 ? stop + '</p>'.length : most)}\n<!-- … corps tronqué … -->`;
};

/** How the kind of a node says it is a block of its own rather than an element of the text. */
const BLOCK_KIND = 'block:';

const isBlock = (node: Post): boolean => wordOf(node['type'], '').startsWith(BLOCK_KIND);

/** A block of a body's tree, with the text it holds cut to `most` signs, as the body's own is. */
const cutBlock = (block: Post, most: number): Post => {
  const attributes: unknown = block['attrs'];
  if (!isRecord(attributes) || typeof attributes['content_html'] !== 'string') {
    return block;
  }
  return { ...block, attrs: { ...attributes, content_html: opening(attributes['content_html'], most) } };
};

/**
 * The tree of a body cut to the blocks it holds, each where it sat: the rest of it is the text a second time. Every
 * block is kept, those of the text left out included, because a place in the text names its block by its rank.
 */
const pruned = (nodes: readonly unknown[], most: number): readonly Post[] =>
  nodes.flatMap((node): readonly Post[] => {
    if (!isRecord(node)) {
      return [];
    }
    if (isBlock(node)) {
      return [cutBlock(node, most)];
    }
    const held = isList(node['children']) ? pruned(node['children'], most) : [];
    return held.length === 0 ? [] : [{ type: node['type'], children: held }];
  });

/**
 * What an article answer is trimmed of: the end of each of its two texts, and the text of each of its two trees.
 *
 * `visible_content_html` is what the service shows anyone, `full_content_html` what it gives who bought the article.
 * The second is cut where the first ends — a paragraph short of it, the service ending its opening mid-sentence — and
 * its boxes keep their title without their text, nothing saying which of them the opening showed.
 */
const trimArticle = (body: Body): Body => {
  const shown = wordOf(body['visible_content_html'], '').length;
  return Object.fromEntries(
    Object.entries(body).map(([key, held]) => {
      switch (key) {
        case 'visible_content_html':
          return [key, typeof held === 'string' ? opening(held, BODY_SIGNS) : held];
        case 'full_content_html':
          return [key, typeof held === 'string' ? opening(held, Math.min(shown, BODY_SIGNS)) : held];
        case 'visible_content':
          return [key, isList(held) ? pruned(held, BOX_SIGNS) : held];
        case 'full_content':
          return [key, isList(held) ? pruned(held, 0) : held];
        default:
          return [key, held];
      }
    }),
  );
};

/** The kinds of the blocks a tree holds, without the word every one of them starts with. */
const blocksIn = (nodes: readonly unknown[]): readonly string[] =>
  nodes.flatMap((node) => {
    if (!isRecord(node)) {
      return [];
    }
    return isBlock(node)
      ? [wordOf(node['type'], '').slice(BLOCK_KIND.length)]
      : blocksIn(isList(node['children']) ? node['children'] : []);
  });

/** Whom the service gave the body to: nobody who had not bought it, one who had, or anyone. */
const rightOf = (body: Body): string =>
  body['paywalled'] === true ? 'withheld' : typeof body['full_content_html'] === 'string' ? 'bought' : 'open';

/**
 * What makes one article hold a reading to something another does not: its format, whom its body was given to, and the
 * kinds of the blocks its text left a place for — `opinion/open/debater/footnote_ref`.
 */
const articleShape = (body: Body): string => {
  const tree: unknown = body['full_content'] ?? body['visible_content'];
  const kinds = [...new Set(blocksIn(isList(tree) ? tree : []))].toSorted((left, right) => left.localeCompare(right));
  return [wordOf(body['article_format'], 'unknown'), rightOf(body), ...kinds].join('/');
};

/** An answer kept, with the request that asked it: the path under the service's root, and the query as it was sent. */
type Kept = Readonly<{ path: string; query: string; answer: Body }>;

/** What a reading of a capture chose, and what it could not find. */
export type Chosen = Readonly<{
  answers: Readonly<Partial<Record<SingleRoute, Kept>>>;
  articles: Readonly<Record<string, Kept>>;
  missing: readonly string[];
}>;

/** The address every route of the service lives under. */
const ROOT = `${SERVICE}${SERVICE_ROOT}`;

/** Whether an exchange is a reading of the journal's service, answered in JSON, that went through. */
const served = (exchange: Exchange): boolean =>
  exchange.method === 'GET' &&
  exchange.url.startsWith(`${ROOT}/`) &&
  exchange.status === 200 &&
  exchange.mime === 'application/json' &&
  exchange.responseBody !== null;

const bodyOf = (exchange: Exchange): Body | null => {
  try {
    const parsed: unknown = lightened(JSON.parse(exchange.responseBody ?? ''));
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

/**
 * Whether the answer to a route is worth more than the one already kept. The first is, a capture often asking twice and
 * the first answer being the one the app acted on — but for a link, where one that leads to an article is: the app
 * asks about articles, and the official one asks where the home page leads each time it starts.
 */
const isBetter = (route: SingleRoute, body: Body, kept: Kept | undefined): boolean =>
  kept === undefined || (route === 'link' && body['type'] === 'article' && kept.answer['type'] !== 'article');

/**
 * The answers worth writing down, out of everything the sessions recorded.
 *
 * An article is taken per shape, and the fullest of that shape wins: a session may open the same article twice, once
 * before the reader signed in.
 */
export const chooseAnswers = (exchanges: readonly Exchange[]): Chosen => {
  const answers: Partial<Record<SingleRoute, Kept>> = {};
  const articles: Record<string, Kept> = {};
  const sizes: Record<string, number> = {};
  for (const exchange of exchanges) {
    const path = exchange.path.slice(SERVICE_ROOT.length);
    const route = routeOf(path, exchange.query);
    const body = route !== undefined && served(exchange) ? bodyOf(exchange) : null;
    if (body === null || route === undefined) {
      continue;
    }
    const request = { path, query: exchange.query };
    if (route === 'article') {
      const shape = articleShape(body);
      const size = JSON.stringify(body).length;
      if (size > (sizes[shape] ?? 0)) {
        sizes[shape] = size;
        articles[shape] = { ...request, answer: trimArticle(body) };
      }
      continue;
    }
    if (isBetter(route, body, answers[route])) {
      answers[route] = { ...request, answer: TRIMS[route](body) };
    }
  }
  const missing = [
    ...SINGLES.filter((route) => answers[route] === undefined),
    ...(Object.keys(articles).length === 0 ? ['article'] : []),
  ];
  return { answers, articles, missing };
};

/**
 * The module a reading writes, ready to be formatted and tracked.
 *
 * Keys are laid out in the order this repository reads the routes, and articles in the order of their shape, never
 * in the order a session happened to record them. Two readings of one capture then write the same bytes, and a
 * reading of the next capture moves only what actually changed instead of reshuffling the file.
 */
export const moduleOf = (chosen: Chosen): string => {
  const shapes = Object.keys(chosen.articles).toSorted((left, right) => left.localeCompare(right));
  const table = {
    ...Object.fromEntries(
      SINGLES.flatMap((route) => {
        const kept = chosen.answers[route];
        return kept === undefined ? [] : [[route, kept] as const];
      }),
    ),
    articles: Object.fromEntries(shapes.map((shape) => [shape, chosen.articles[shape]] as const)),
  };
  const written = JSON.stringify(table, null, 2).replaceAll(`"${STANDFIRST}":`, '[STANDFIRST]:');
  return `/**
 * Real answers of the journal's service, each with the request that asked it, so a reading is held against what the
 * service sends and a client against the addresses it answers. Written by \`pnpm capture:read\`; never edited by hand.
 *
 * Bodies are trimmed to their opening, and the tree beside each to the blocks it holds: the prose is the journal's to
 * publish, so only enough of it is kept to read a structure, and none that it does not show to anyone. A list keeps
 * one item of each shape, and every answer leaves out the fields no reading reads. Nothing here is ever served to a
 * reader.
 *
 * Articles are keyed by the shape the service gave them: a format, whom the body was given to, and the blocks its text
 * leaves a place for. These sessions held:
 *
${shapes.length === 0 ? ' * none.' : shapes.map((shape) => ` * - \`${shape}\``).join('\n')}
 *
 * A session that opens a shape no capture has shown yet lands under a new key, and the tests that walk this table
 * cover it without a line changing.
 */

import { STANDFIRST } from '@huma/contracts';

export const RECORDED = ${written} as const;
`;
};
