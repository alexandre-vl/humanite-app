import { z } from 'zod';
import { SECONDS } from './recording.ts';

/**
 * What the journal's own service sends, written as it arrives and not as we would have liked it.
 *
 * These are wire shapes, not domain types: the keys are the service's, snake_case and French where it writes French,
 * and nothing here is branded. A reading turns one of these into the domain types the app knows, and that reading is
 * the only place the two vocabularies meet. Modelling the wire separately is what lets the service change without a
 * screen changing: a field that moves is caught here, by a parse that fails at a named place. In December 2026 the
 * journal moved its app to a service of its own, `api.humanite.fr`, every key of which differs from the one before
 * it, and this module and the reading beside it are where that ends.
 *
 * Every shape below was measured on the 924 items of a capture of the official app (2026-12-23), or on an answer the
 * service gave this client the same day, never guessed.
 */

/** An id, which the service writes as a number. Read as a string, because that is what an address takes it as. */
const REMOTE_ID = z
  .number()
  .int()
  .positive()
  .transform((value) => String(value));

/**
 * The shapes the service gives an item. The list stays closed rather than falling back to the most common one: a new
 * shape is news, and a parse that names it is how it is heard of. `magazine` and `critique` were heard of on
 * 23/12/2026, 22 items of 1,800 between them. `live` — the journal's running coverage of an event — is
 * kept from the service before, no event running on the day of the capture: this one has a list of its own for them.
 */
const REMOTE_FORMAT = z.enum(['classic', 'opinion', 'video', 'serie', 'magazine', 'critique', 'live']);
export type RemoteFormat = z.infer<typeof REMOTE_FORMAT>;

/**
 * The picture over an item. The service sends one for nearly every item — four of 1,800 came without — with its
 * address and the two lines that go under it, either of which may be empty.
 */
const REMOTE_COVER = z.object({
  source_url: z.string().nullish(),
  credit: z.string().nullish(),
  legend: z.string().nullish(),
});
export type RemoteCover = z.infer<typeof REMOTE_COVER>;

/**
 * The key an item carries its standfirst under, the journal's own word for one. Written as a string and used through
 * this name, so that no identifier of this repo is spelt in French.
 */
export const STANDFIRST = 'chapo_html';

/**
 * An item as any list of the service carries it, and as an article answers it.
 *
 * It holds the keys a reading reads, and no other. The service sends forty-odd — a title for the site beside the one
 * for the app, its sections and its tags, a reading time — and a schema that held those to a type would let a change
 * to a key nobody reads cost the reader every item of a list. An object schema drops the keys it does not name, which
 * is what they are owed.
 *
 * `slug` is read — it is how an alert of the journal finds its article (ADR-0043) — and read so that it can cost
 * nothing: whatever the service sends under it, or does not, the item passes, and a slug that is not a string reads
 * as none.
 *
 * `published_at` says its own zone, `2026-12-23T11:01:43+00:00`, or `…Z` on a video that came from Dailymotion.
 *
 * A film's address sits in either of two places: under `main_video` on an article opened by its id, and beside the
 * title on an item of the front that is a film before it is an article. A film in any other list carries neither, and
 * its address is known once it is opened.
 */
export const REMOTE_POST = z.object({
  id: REMOTE_ID,
  slug: z.string().nullish().catch(null),
  published_at: z.iso.datetime({ offset: true }),
  title: z.string(),
  [STANDFIRST]: z.string().nullish(),
  excerpt: z.string().nullish(),
  cover: REMOTE_COVER.nullish(),
  signature: z.array(z.object({ name: z.string() })).nullish(),
  article_format: REMOTE_FORMAT,
  is_premium: z.boolean(),
  main_video: z.object({ source_url: z.string().nullish() }).nullish(),
  source_url: z.string().nullish(),
});
export type RemotePost = z.infer<typeof REMOTE_POST>;

/**
 * Whether the service keeps an article's body back from the reader who asked for it. It is on an article opened by
 * its id and on no item of a list, and it is the service's word and the only one: `is_premium` says the journal sells
 * the article to someone, `paywalled` that this reader has not bought it.
 */
export const REMOTE_RIGHT = z.object({ paywalled: z.boolean() });

/**
 * What an article says of the recording the journal made of it: how long it lasts, and nothing of where it is. 90 of the
 * 100 newest articles had one on 23/12/2026, the freshest filed 38 minutes before; none of 42 articles of 2015 and
 * before did. An article without one says `null`.
 *
 * It is read so that it can cost nothing: an odd shape reads as no recording, and the article is still an article.
 */
export const REMOTE_AUDIO = z.object({ audio: z.object({ duration_seconds: SECONDS }).nullish().catch(null) });

/**
 * What the service answers of an article's recording, to a reader who has the right to it: where it is, and how long
 * it lasts. Anyone else is answered 403, `not_entitled`, whatever the article — one free to all, or one with no
 * recording at all.
 */
export const REMOTE_RECORDING = z.object({ url: z.string(), duration_seconds: z.number() });

/**
 * A node of the tree the service sends beside a body's text, read for the one thing the reading needs of it: the kind
 * it is, and the nodes it holds. An element of the text is a node of its own name, `p` or `strong`; a block the service
 * took out of the text is one of a `block:` name.
 */
export const REMOTE_NODE = z.object({ type: z.string(), children: z.array(z.unknown()).nullish() });

/**
 * The blocks the service takes out of a body's text that belong to the article, each leaving a place in the text: a
 * speaker of a debate, a box, a picture set beside some text. Two more are seen and not named here: the headline of
 * another article, and a post of another network.
 */
export const REMOTE_BLOCK = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('block:debater'),
    attrs: z.object({ name: z.string().min(1), function: z.string().nullish() }),
  }),
  z.object({
    type: z.literal('block:encadre'),
    attrs: z.object({ title: z.string().nullish(), subtitle: z.string().nullish(), content_html: z.string() }),
  }),
  z.object({
    type: z.literal('block:media_text'),
    attrs: z.object({
      image: z.object({ url: z.string(), legend: z.string().nullish() }).nullish(),
      content_html: z.string(),
    }),
  }),
]);
export type RemoteBlock = z.infer<typeof REMOTE_BLOCK>;

/** A note of an article: the figure its mark carries in the text, and what it says. */
const REMOTE_NOTE = z.object({ number: z.number(), content_html: z.string() });
export type RemoteNote = z.infer<typeof REMOTE_NOTE>;

/**
 * The body an article answer carries: one string, the article as WordPress rendered it, and beside it the tree of the
 * same text, where the blocks taken out of it are, and its notes.
 *
 * `visible_content_html` is what the service shows anyone. On an article free to all it is the whole of it; on a
 * reserved one it is the opening — 1,379 signs of 9,225 on one of the capture — and the whole comes beside it, under
 * `full_content_html`, to a reader who has the right to it. A film carries an empty one.
 *
 * The text is what an article cannot do without. A tree or notes sent in a shape this does not know cost the article a
 * box or a note and not the article, so each reads as absent rather than refusing the whole.
 */
export const REMOTE_BODY = z.object({
  visible_content_html: z.string(),
  visible_content: z.array(z.unknown()).nullish().catch(null),
  full_content_html: z.string().nullish(),
  full_content: z.array(z.unknown()).nullish().catch(null),
  footnotes: z.array(REMOTE_NOTE).nullish().catch(null),
});

/**
 * How many items each list of the service answers at once, measured on 23/12/2026.
 *
 * The front is one edition and comes whole: twelve items and the five the desk set in a strip of its own, once its
 * strip of shorts is left out. Every other list is paged, twenty at a time, and says itself how many there are: no
 * client counts on these. Only a source that stands in for the service, laying out its own paper at the paper's
 * geometry, needs them.
 */
export const SERVICE_PAGES = { front: 17, wire: 20, section: 20, search: 20 } as const;

/** Where a page stands in its list: which one it is, how many items a page holds, and how many the list does. */
const REMOTE_PAGING = z.object({ page: z.number(), per_page: z.number(), total: z.number() });

/**
 * What every paged list of the service answers — the wire, and a section's own list: its items, each left unread here,
 * and where the page stands.
 *
 * The envelope is read whole and the items one by one. An envelope that held its items to `REMOTE_POST` would refuse
 * a list of twenty for one odd item, which is exactly what a reading of the service must not do: the items are read
 * by the reading, which serves what it can and names what it cannot.
 *
 * A section the service does not know, and a page past the last, both answer an empty list of a total of zero.
 */
export const REMOTE_LIST = z.object({ items: z.array(z.unknown()), pagination: REMOTE_PAGING });

/**
 * What a search answers: the articles it reached, apart from the films it reached, which the app does not show. The
 * list says whether another page follows: a question that reaches more than ten thousand articles is answered for the
 * first ten thousand, and a page past them is refused.
 */
export const REMOTE_RESULTS = z.object({
  articles: z.object({ items: z.array(z.unknown()), pagination: z.object({ has_more: z.boolean() }) }),
});

/**
 * The front, an edition the journal's desk lays out three times a day: its items in the desk's order, some of them
 * set side by side in a strip.
 */
export const REMOTE_EDITION = z.object({ items: z.array(z.unknown()) });

/** A strip of the front: items the desk set side by side, and what it set them there as. */
export const REMOTE_STRIP = z.object({
  type: z.literal('slider'),
  style: z.string(),
  items: z.array(z.unknown()),
});

/**
 * The style of the strip that holds the journal's shorts: films of a minute that are on Dailymotion and nowhere else.
 * They look like items and are none: each has a number, and the service answers 404 to it.
 */
export const SHORTS_STYLE = 'shorts';

/** The menus of the service, each a list of entries left unread here, under the key it is known by. */
export const REMOTE_MENUS = z.object({
  menus: z.array(z.object({ key: z.string(), items: z.array(z.unknown()) })),
});

/** The key of the menu that lists the journal's sections, all of them and in the newsroom's order. */
export const SECTIONS_MENU = 'explorer';

/** The kind of an entry of a menu. A menu mixes them: thirteen sections and, among them, a link to the investigations. */
export const REMOTE_ENTRY = z.object({ type: z.string() });

/** The kind of an entry that opens a section. */
export const SECTION_ENTRY = 'section';

/**
 * A section as the menu lists it: the name it prints, and the slug the app knows it by, which is also the one the
 * service files its list under.
 */
export const REMOTE_SECTION = z.object({ label: z.string(), ref: z.object({ slug: z.string() }) });

/**
 * What the service says an address of the journal's site leads to: a screen of the app — an article, and then its
 * number, or a section, an author, a tag — or the web, for a page it does not know and for one no app opens.
 */
export const REMOTE_LINK = z.object({
  destination: z.string(),
  type: z.string().nullish(),
  id: REMOTE_ID.nullish(),
});

/** The kind of a link that leads to an article, a film among them. */
export const ARTICLE_LINK = 'article';
