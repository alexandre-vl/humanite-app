import { isList } from '@huma/unknown';
import type { z } from 'zod';
import type { Article, ArticleSummary, HeroInput, SummaryInput } from './article.ts';
import { ARTICLE, ARTICLE_SUMMARY, blocksOf, FILM, textOf } from './article.ts';
import { instantOf } from './clock.ts';
import type { Section } from './content.ts';
import { SECTION } from './content.ts';
import type { ArticleFormat } from './enums.ts';
import type { Finding } from './finding.ts';
import type { ArticleId } from './ids.ts';
import { ARTICLE_ID, ARTICLE_SLUG } from './ids.ts';
import { PICTURE } from './picture.ts';
import { readCredit, readLegend, readPlain, readProse } from './prose.ts';
import type { Recording } from './recording.ts';
import { RECORDING } from './recording.ts';
import type { RemoteCover, RemoteFormat, RemotePost } from './remote.ts';
import {
  ARTICLE_LINK,
  REMOTE_AUDIO,
  REMOTE_BODY,
  REMOTE_EDITION,
  REMOTE_ENTRY,
  REMOTE_LINK,
  REMOTE_LIST,
  REMOTE_MENUS,
  REMOTE_POST,
  REMOTE_RECORDING,
  REMOTE_RESULTS,
  REMOTE_RIGHT,
  REMOTE_SECTION,
  REMOTE_STRIP,
  SECTION_ENTRY,
  SECTIONS_MENU,
  SHORTS_STYLE,
  STANDFIRST,
} from './remote.ts';

/**
 * How what the journal's service answers becomes what a screen may show — item by item, and never in silence.
 *
 * A list of the service is read one item at a time rather than as a whole. A whole that failed on one odd item would
 * cost the reader the nineteen others around it, and a service this app does not hold will, sooner or later, send one
 * odd item. So each item is read by the contracts' own schemas, and what cannot be read is not served — that much is
 * what a schema is for — but it is not dropped either: it is set aside, where it sat, with the reason. A list half
 * empty and nothing anywhere saying why is the worst of both: the app has stopped working and no one can tell.
 *
 * What comes out is therefore always two things, what was kept and what was set aside, and a caller that serves the
 * first has the second in hand to count, to report, or to judge the answer by — a list where most items were set
 * aside is not a list the service meant to send.
 */

/** One answer a reading could not make into an item: where it sat in the answer, and what stopped it. */
export type SetAside = Readonly<{ at: number; says: string }>;

/** What a reading of a list kept, in the order the service sent it, and what it set aside, each with its reason. */
export type Intake<Item> = Readonly<{ kept: readonly Item[]; setAside: readonly SetAside[] }>;

/** One answer read: the item it was, or why it was none. */
export type Read<Item> = Readonly<{ item: Item }> | Readonly<{ refused: string }>;

/**
 * The service's words for an article of a series and for a review. Written as strings and used through them, as the
 * wire's other words are, so the table below keeps the service's keys without an identifier of this repo being spelt
 * in French.
 */
const SERIES = 'serie';
const REVIEW = 'critique';

/**
 * The shapes the service gives an item, as the screens know them. Written as a total table over the service's own
 * list, so a shape added to the wire is a type error here before it is anything else.
 *
 * `opinion` is a column: the items the service files under it are the paper's signed pieces — its chroniqueurs, its
 * tribunes and its editorials — and a column is what a card announces its writer on. A review and a piece of the
 * magazine are written articles, set and read as any other, and nothing on a card tells them apart. Every other shape
 * keeps its own name: a chapter of a series and the running coverage of an event are articles a reader is told are one.
 */
const FORMATS = {
  classic: 'article',
  [REVIEW]: 'article',
  magazine: 'article',
  opinion: 'column',
  video: 'video',
  [SERIES]: 'series',
  live: 'live',
} as const satisfies Readonly<Record<RemoteFormat, ArticleFormat>>;

/**
 * What every parse of a reading asks of the schema: to keep, on each issue, the value it refused. A reason that says a
 * format was not one the service is known to send, and not which format it was, is a reason nobody can act on.
 */
const REPORTED = { reportInput: true } as const;

/** A refused value as a line can carry it: a word or a number as the service wrote it, anything larger by its kind. */
const shown = (input: unknown): string => {
  if (typeof input === 'string') {
    return `« ${input.length > 40 ? `${input.slice(0, 40)}…` : input} »`;
  }
  if (typeof input === 'number' || typeof input === 'boolean' || input === null) {
    return String(input);
  }
  if (input === undefined) {
    return 'rien';
  }
  return isList(input) ? 'une liste' : 'un objet';
};

/** Why a schema refused, as the one line a set-aside carries: which field, what was wrong with it, and what came. */
const saysOf = (error: z.ZodError): string =>
  error.issues
    .map((issue) => {
      const where = issue.path.length === 0 ? 'réponse' : issue.path.map(String).join('.');
      const received = 'input' in issue ? ` (reçu ${shown(issue.input)})` : '';
      return `${where} : ${issue.message}${received}`;
    })
    .join(' ; ');

/**
 * The words under a picture, each read from the line the service sends for it: what it shows from `legend`, who took it
 * from `credit`. The desk still writes a credit into the legend now and then, as it always did before the service had
 * a line of its own for one, so a legend is read for its credit too: the service's line is the one printed, and the
 * legend's own only where that line is empty.
 */
const wordsOf = (cover: RemoteCover): Readonly<{ caption: string; credit: string }> => {
  const legend = readLegend(cover.legend ?? '');
  const credit = readCredit(cover.credit ?? '');
  return { caption: legend.caption, credit: credit === '' ? legend.credit : credit };
};

/**
 * The picture an item carries, or nothing. A picture the contract refuses — one served from anywhere but the
 * journal's own pictures, as the stills of the films on Dailymotion are — costs the item its picture and not the item:
 * a story with no photograph is still a story.
 */
const heroOf = (post: RemotePost): HeroInput | undefined => {
  const cover = post.cover ?? {};
  const picture = PICTURE.safeParse({ kind: 'journal', url: cover.source_url ?? '' });
  if (!picture.success) {
    return undefined;
  }
  const { caption, credit } = wordsOf(cover);
  return {
    picture: picture.data,
    ...(caption === '' ? {} : ({ caption } satisfies Partial<HeroInput>)),
    ...(credit === '' ? {} : ({ credit } satisfies Partial<HeroInput>)),
  };
};

/**
 * The film a video item links to, or nothing: from the article the film is set in, or from the film itself where the
 * front lists one. An address that is not a film of the journal costs the item its film and not the item, as a picture
 * from elsewhere costs it its picture.
 */
const filmOf = (post: RemotePost): Readonly<{ url: string }> | undefined => {
  const film = FILM.safeParse({ url: post.main_video?.source_url ?? post.source_url ?? '' });
  return film.success ? film.data : undefined;
};

/** How the journal files an agency an item was written with: as one more signature, « Avec l’AFP ». */
const HELPED = /^avec /iu;

/**
 * Who signed an item, as the journal's own page writes several names: « Emilio Meslet et Anthony Cortes », and a comma
 * between those before the last. The service sends each name apart; one with nothing in it signs nothing, and an agency
 * signs after the names, « Maurice Midena avec l’AFP », as the newsroom writes it where it files the two as one.
 */
const bylineOf = (post: RemotePost): string => {
  const names = (post.signature ?? []).map(({ name }) => readPlain(name)).filter((name) => name !== '');
  const signed = names.filter((name) => !HELPED.test(name));
  const helped = names.filter((name) => HELPED.test(name));
  const last = signed.at(-1) ?? '';
  const line = signed.length < 2 ? last : `${signed.slice(0, -1).join(', ')} et ${last}`;
  return line === '' ? helped.join(' ') : [line, ...helped.map((name) => name.replace(HELPED, 'avec '))].join(' ');
};

/**
 * The name the journal's site gives an item, or nothing. A slug the contract refuses costs the item its slug and not
 * the item, as a picture from elsewhere costs it its picture: nothing prints a slug, and an alert that cannot find the
 * article by it opens its page instead.
 */
const slugOf = (post: RemotePost): string | undefined => {
  const slug = ARTICLE_SLUG.safeParse(post.slug);
  return slug.success ? slug.data : undefined;
};

/**
 * An item of the service as the contracts' schema is handed it. Every field of text is read as the line it is, the
 * date as the instant it names, and the flags as the words the domain uses for them.
 *
 * The standfirst is the journal's `chapo`, which it sets in `chapo_html`; `excerpt` is what the service prints in a
 * list. On 259 of 263 items of a capture the two are the same words, and one never came without the other: each is
 * read into the field of its own name all the same, neither standing in for the other, since which of the two a screen
 * may print is the screen's to decide. An item filed without either — 41 of 304, columns and videos — is an item with
 * neither rather than one with an empty one.
 */
const inputOf = (post: RemotePost): SummaryInput => {
  const standfirst = readPlain(post[STANDFIRST] ?? '');
  const excerpt = readPlain(post.excerpt ?? '');
  const byline = bylineOf(post);
  const slug = slugOf(post);
  const hero = heroOf(post);
  const film = filmOf(post);
  return {
    id: post.id,
    ...(slug === undefined ? {} : ({ slug } satisfies Partial<SummaryInput>)),
    format: FORMATS[post.article_format],
    access: post.is_premium ? 'premium' : 'free',
    title: readPlain(post.title),
    ...(standfirst === '' ? {} : ({ standfirst } satisfies Partial<SummaryInput>)),
    ...(excerpt === '' ? {} : ({ excerpt } satisfies Partial<SummaryInput>)),
    // Written with an offset of its own, which the domain has no use for: an instant is in UTC wherever it is held.
    publishedAt: instantOf(Date.parse(post.published_at)),
    ...(byline === '' ? {} : ({ byline } satisfies Partial<SummaryInput>)),
    ...(hero === undefined ? {} : ({ hero } satisfies Partial<SummaryInput>)),
    ...(film === undefined ? {} : ({ film } satisfies Partial<SummaryInput>)),
  };
};

/** An item the wire's schema has read, read again as the domain's. */
const summaryOf = (post: RemotePost): Read<ArticleSummary> => {
  const summary = ARTICLE_SUMMARY.safeParse(inputOf(post), REPORTED);
  return summary.success ? { item: summary.data } : { refused: saysOf(summary.error) };
};

/** One item of a list of the service, read. */
const readPost = (raw: unknown): Read<ArticleSummary> => {
  const wire = REMOTE_POST.safeParse(raw, REPORTED);
  return wire.success ? summaryOf(wire.data) : { refused: saysOf(wire.error) };
};

/**
 * Items of the service, read one at a time: what could be read, in the order the service sent it, and what could not,
 * each where it sat. Every list the service answers is read this way — its articles and its sections alike.
 */
const intakeOf = <Item>(raws: readonly unknown[], read: (raw: unknown) => Read<Item>): Intake<Item> => {
  const kept: Item[] = [];
  const setAside: SetAside[] = [];
  for (const [at, raw] of raws.entries()) {
    const one = read(raw);
    if ('item' in one) {
      kept.push(one.item);
    } else {
      setAside.push({ at, says: one.refused });
    }
  }
  return { kept, setAside };
};

/**
 * A list of the service, read item by item.
 *
 * The order is kept because it is the newsroom's. The front page of the service comes in the order its desk laid it
 * out and not by date, and a reading that sorted would print another paper than the one the journal made.
 */
export const readSummaries = (posts: readonly unknown[]): Intake<ArticleSummary> => intakeOf(posts, readPost);

/**
 * Why a reading that set everything aside is no reading at all: a list where not one item could be read is an answer
 * the reading did not understand, whatever it holds, and the first reasons say why.
 */
const nothingRead = (setAside: readonly SetAside[]): string =>
  `aucun des ${String(setAside.length)} items n’a pu être lu : ${setAside
    .slice(0, 3)
    .map((each) => `[${String(each.at)}] ${each.says}`)
    .join(' ; ')}`;

/**
 * `whole` as a reading's answer, or the refusal `nothingRead` words when not one of the items sent could be read.
 */
const unlessNothingRead = <Item, Whole>(intake: Intake<Item>, whole: Whole): Read<Whole> =>
  intake.kept.length === 0 && intake.setAside.length > 0 ? { refused: nothingRead(intake.setAside) } : { item: whole };

/** A page of a list as a client reads it: what was kept and what was set aside, and whether another page follows. */
export type Listing = Readonly<{ intake: Intake<ArticleSummary>; followed: boolean }>;

/** Some items of the service as a page of a list, or the refusal of a page not one item of which could be read. */
const listingOf = (items: readonly unknown[], followed: boolean): Read<Listing> => {
  const intake = readSummaries(items);
  return unlessNothingRead(intake, { intake, followed });
};

/**
 * An answer of the service that holds a page of a list — the wire, or a section's own list — read into one.
 *
 * Whether another page follows is read off what the service says of the list, and never off how many items came: a page
 * with an odd item set aside, or one the service sent short, is still a page with another after it. A page the reading
 * kept nothing of, having been sent something, is refused: an answer where no item could be read is not a list with
 * nothing in it.
 */
export const readList = (answer: unknown): Read<Listing> => {
  const envelope = REMOTE_LIST.safeParse(answer, REPORTED);
  if (!envelope.success) {
    return { refused: saysOf(envelope.error) };
  }
  const { items, pagination } = envelope.data;
  return listingOf(items, pagination.page * pagination.per_page < pagination.total);
};

/** What a search answered, read into a page of the articles it reached. */
export const readResults = (answer: unknown): Read<Listing> => {
  const envelope = REMOTE_RESULTS.safeParse(answer, REPORTED);
  if (!envelope.success) {
    return { refused: saysOf(envelope.error) };
  }
  const { items, pagination } = envelope.data.articles;
  return listingOf(items, pagination.has_more);
};

/**
 * What an entry of the front puts on it: itself, or, for a strip, the items the desk set side by side in it, in their
 * order and where the strip stood — an article is read whatever it was set beside. The strip of shorts puts nothing
 * there: what it holds is on Dailymotion alone, and none of it opens as an article.
 */
const laidOut = (entry: unknown): readonly unknown[] => {
  const strip = REMOTE_STRIP.safeParse(entry);
  if (!strip.success) {
    return [entry];
  }
  return strip.data.style === SHORTS_STYLE ? [] : strip.data.items;
};

/** The front, read into one page, in the order the journal's desk laid it out, and whole: no page follows it. */
export const readFront = (answer: unknown): Read<Listing> => {
  const envelope = REMOTE_EDITION.safeParse(answer, REPORTED);
  return envelope.success
    ? listingOf(envelope.data.items.flatMap(laidOut), false)
    : { refused: saysOf(envelope.error) };
};

/** One section of the menu, read: its slug is its id, and its name — markup and all — is read as the line it is. */
const readSection = (raw: unknown): Read<Section> => {
  const wire = REMOTE_SECTION.safeParse(raw, REPORTED);
  if (!wire.success) {
    return { refused: saysOf(wire.error) };
  }
  const section = SECTION.safeParse({ id: wire.data.ref.slug, label: readPlain(wire.data.label) }, REPORTED);
  return section.success ? { item: section.data } : { refused: saysOf(section.error) };
};

/** Whether an entry of the menu says it opens something else than a section, which is then no section to read. */
const opensElsewhere = (entry: unknown): boolean => {
  const wire = REMOTE_ENTRY.safeParse(entry);
  return wire.success && wire.data.type !== SECTION_ENTRY;
};

/**
 * The sections of the journal, read one by one from the menu that lists them, in its order — which is the newsroom's,
 * and the only order a section carries. The service answers every menu of its app at once, and one that no longer
 * held this one would be an answer with no sections in it, which is refused; so is a menu the reading kept nothing of,
 * as a list is.
 */
export const readMenu = (answer: unknown): Read<Intake<Section>> => {
  const envelope = REMOTE_MENUS.safeParse(answer, REPORTED);
  if (!envelope.success) {
    return { refused: saysOf(envelope.error) };
  }
  const menu = envelope.data.menus.find(({ key }) => key === SECTIONS_MENU);
  if (menu === undefined) {
    return { refused: `aucun menu « ${SECTIONS_MENU} » parmi ${String(envelope.data.menus.length)}` };
  }
  const intake = intakeOf(
    menu.items.filter((entry) => !opensElsewhere(entry)),
    readSection,
  );
  return unlessNothingRead(intake, intake);
};

/**
 * The article an address of the journal's site leads to, as the service says it, or nothing: for a page it does not
 * know, one no app opens, and one that opens something else — a section, an author, a tag.
 */
export const readLink = (answer: unknown): Read<ArticleId | null> => {
  const wire = REMOTE_LINK.safeParse(answer, REPORTED);
  if (!wire.success) {
    return { refused: saysOf(wire.error) };
  }
  if (wire.data.type !== ARTICLE_LINK) {
    return { item: null };
  }
  const id = ARTICLE_ID.safeParse(wire.data.id, REPORTED);
  return id.success ? { item: id.data } : { refused: saysOf(id.error) };
};

/**
 * Where the recording of an article is and how long it lasts, as the service says them to a reader who may listen. An
 * address the contract refuses is no recording: there is nothing else in this answer for the reader to be given.
 */
export const readRecording = (answer: unknown): Read<Recording> => {
  const wire = REMOTE_RECORDING.safeParse(answer, REPORTED);
  if (!wire.success) {
    return { refused: saysOf(wire.error) };
  }
  const recording = RECORDING.safeParse({ url: wire.data.url, seconds: wire.data.duration_seconds }, REPORTED);
  return recording.success ? { item: recording.data } : { refused: saysOf(recording.error) };
};

/** An item with what only an article carries: how long its recording lasts, where the journal made one of it. */
type Opened = SummaryInput & Readonly<{ audioSeconds?: number }>;

/** `summary` as the article `answer` holds, before its body is read. */
const openedOf = (summary: SummaryInput, answer: unknown): Opened => {
  const wire = REMOTE_AUDIO.safeParse(answer);
  const seconds = wire.success ? wire.data.audio?.duration_seconds : undefined;
  return seconds === undefined ? summary : { ...summary, audioSeconds: seconds };
};

/** An item opened and what the reader was given of its body, as the domain's article, or why it is none. */
const withBody = (opened: Opened, body: unknown): Read<Article> => {
  const article = ARTICLE.safeParse({ ...opened, body }, REPORTED);
  return article.success ? { item: article.data } : { refused: saysOf(article.error) };
};

/**
 * An article of the service, read whole: its summary as a list reads it, and its body as blocks — or as withheld, when
 * the service says this reader has not bought it.
 *
 * What the service says of the right is read before the body. A reserved article asked for without it comes with its
 * opening, which the service shows anyone, and a reading that took that for the body would hand a reader an article
 * that stops mid-way and never say why. A withheld body is not read, whatever comes with it: what the service sends
 * beside `paywalled: true` is not this reader's, and a reading that turned it into blocks would unlock what it kept
 * back.
 *
 * A body the service opens is the whole one where it sends one, beside the opening, and what it shows anyone where it
 * does not: that is how it sends an article free to all.
 */
export const readArticle = (answer: unknown): Read<Article> => {
  const wire = REMOTE_POST.safeParse(answer, REPORTED);
  if (!wire.success) {
    return { refused: saysOf(wire.error) };
  }
  const summary = summaryOf(wire.data);
  if ('refused' in summary) {
    return summary;
  }
  const right = REMOTE_RIGHT.safeParse(answer, REPORTED);
  if (!right.success) {
    return { refused: saysOf(right.error) };
  }
  const opened = openedOf(summary.item, answer);
  if (right.data.paywalled) {
    return withBody(opened, { kind: 'withheld' });
  }
  const body = REMOTE_BODY.safeParse(answer, REPORTED);
  if (!body.success) {
    return { refused: saysOf(body.error) };
  }
  const { full_content_html: whole, visible_content_html: open, footnotes } = body.data;
  const tree = typeof whole === 'string' ? body.data.full_content : body.data.visible_content;
  const blocks = readProse(whole ?? open, { tree: tree ?? [], notes: footnotes ?? [] });
  return withBody(opened, { kind: 'open', blocks });
};

/** The name of one thing a reading of a list can get wrong. */
export type IntakeCode =
  'intake/unreadable-kept' | 'intake/readable-dropped' | 'intake/loss-unnamed' | 'intake/order-lost';

/** A way of reading a list of the service, which is what the judging below is handed rather than reaching for one. */
export type Take = (posts: readonly unknown[]) => Intake<ArticleSummary>;

/** What every item of the sample shares: an item the way the service sends one, with no picture to keep it short. */
const POST = {
  excerpt: '',
  cover: null,
  signature: [{ name: 'La rédaction' }],
  article_format: 'classic',
  is_premium: false,
} as const;

/** The two items of the sample a reading must serve, in the order the service sent them. */
const READABLE = [3900001, 3900003] as const;

/** The item of the sample no reading may serve: it carries a format the wire does not know. */
const UNREADABLE = 3900002;

/**
 * A list shaped the way the service shapes one, small enough to read at a glance: two items it can serve and, between
 * them, one it cannot. The hours run neither forwards nor backwards, as a desk's front page does not, so a reading
 * that sorted would be seen to have.
 */
const SAMPLE: readonly unknown[] = [
  { ...POST, id: READABLE[0], published_at: '2026-12-23T09:00:00+00:00', title: 'Un', [STANDFIRST]: 'Un.' },
  {
    ...POST,
    id: UNREADABLE,
    published_at: '2026-12-23T08:00:00+00:00',
    title: 'Deux',
    [STANDFIRST]: 'Deux.',
    article_format: 'podcast',
  },
  { ...POST, id: READABLE[1], published_at: '2026-12-23T10:00:00+00:00', title: 'Trois', [STANDFIRST]: 'Trois.' },
];

/**
 * Whether a way of reading a list serves only what it could read, serves all of it and in the service's order, and
 * names everything it did not serve.
 *
 * The reading is handed in rather than reached for, so a fixture can hand in one that falls back to a format it
 * knows, or refuses more than it must, or drops what it cannot read without a word, or sorts the list by date — and
 * read the code that comes back.
 */
export const judgeIntake = (take: Take): readonly Finding<IntakeCode>[] => {
  const intake = take(SAMPLE);
  const ids: readonly string[] = intake.kept.map((summary) => summary.id);
  const readable = READABLE.map(String);
  const unreadable = String(UNREADABLE);
  const served = ids.filter((id) => readable.includes(id));
  const expected = readable.filter((id) => served.includes(id));
  return [
    ...(ids.includes(unreadable)
      ? [{ code: 'intake/unreadable-kept' as const, says: `l’item ${unreadable}, d’un format inconnu, a été servi` }]
      : []),
    ...(readable.some((id) => !ids.includes(id))
      ? [{ code: 'intake/readable-dropped' as const, says: 'un item que les schémas lisent n’a pas été servi' }]
      : []),
    ...(intake.kept.length + intake.setAside.length === SAMPLE.length
      ? []
      : [{ code: 'intake/loss-unnamed' as const, says: 'un item n’a été ni servi ni mis de côté avec sa raison' }]),
    ...(served.join() === expected.join()
      ? []
      : [{ code: 'intake/order-lost' as const, says: 'les items servis ne sont plus dans l’ordre de la rédaction' }]),
  ];
};

/** The name of one thing a reading of one article can get wrong about the right the service grants. */
export type RightCode = 'right/withheld-opened' | 'right/granted-withheld';

/** A way of reading one article of the service, which is what the judging below is handed rather than reaching for. */
export type Opening = (answer: unknown) => Read<Article>;

/** The last words of the body below, which the opening the service shows anyone does not reach. */
const LAST_WORDS = 'La fin de l’article.';

/** The opening of a reserved article, which the service shows anyone, and the whole of it, which it does not. */
const OPENING = '<p>Le début de l’article.</p>';
const CONTENT = `${OPENING}<p>${LAST_WORDS}</p>`;

/** The item every answer below carries, reserved: what the service says of an article it sells. */
const RESERVED = {
  ...POST,
  id: 3900004,
  published_at: '2026-12-23T11:00:00+00:00',
  title: 'Quatre',
  [STANDFIRST]: 'Quatre.',
  is_premium: true,
  visible_content_html: OPENING,
} as const;

/**
 * The three answers the service gives for one reserved article, and what a reading owes each.
 *
 * `paywalled` is the service's word and the only one: it alone says whether this reader may read this article, and it
 * is not `is_premium`, which says the journal sells it to someone. A reserved article asked for without the right
 * comes back with its opening alone, measured on 23/12/2026 — and nothing promises it always will, so the same answer
 * is judged again with the whole body beside `paywalled: true`, which is the shape a reading must not be tempted by.
 */
const WITHHELD: readonly unknown[] = [
  { ...RESERVED, paywalled: true },
  { ...RESERVED, paywalled: true, full_content_html: CONTENT },
];

/** The same article, to a reader the service grants it to: the body is theirs, and a reading owes them all of it. */
const GRANTED = { ...RESERVED, paywalled: false, full_content_html: CONTENT };

/**
 * Whether a way of reading one article gives the reader the body the service opened, and none of a body it kept back.
 *
 * Both ways, because either alone is passed by a reading that does nothing: one that withheld every article would
 * never unlock anything, and one that opened every article would never refuse anyone. The reading is handed in
 * rather than reached for, so a fixture can hand in one that reads a body whenever one arrives, or one that decides
 * by `is_premium` what only `paywalled` decides, or one that takes the opening for the whole — and read the code that
 * comes back.
 */
export const judgeRight = (opening: Opening): readonly Finding<RightCode>[] => {
  const bodyOf = (answer: unknown): string => {
    const read = opening(answer);
    return 'refused' in read ? 'refused' : read.item.body.kind;
  };
  const granted = opening(GRANTED);
  const whole = !('refused' in granted) && blocksOf(granted.item).some((block) => textOf(block).includes(LAST_WORDS));
  return [
    ...(WITHHELD.every((answer) => bodyOf(answer) !== 'open')
      ? []
      : [{ code: 'right/withheld-opened' as const, says: 'un corps que le service retient a été ouvert au lecteur' }]),
    ...(whole
      ? []
      : [
          { code: 'right/granted-withheld' as const, says: 'un corps que le service accorde n’a pas été rendu entier' },
        ]),
  ];
};
