import { z } from 'zod';
import { INSTANT } from './clock.ts';
import { SPAN } from './content.ts';
import { DISPLAY_TEXT } from './display-text.ts';
import { ACCESS, ARTICLE_FORMAT } from './enums.ts';
import { ARTICLE_ID, ARTICLE_SLUG } from './ids.ts';
import { PICTURE } from './picture.ts';
import { SECONDS } from './recording.ts';

/**
 * The illustration of an item: its picture, with the caption and the credit that go under it.
 *
 * The picture comes from either of the two sources a picture has. The caption and the credit are what the journal may
 * leave out: of the 400 newest items on 23/12/2026, 74 came without a caption and 89 without a credit — columns and
 * videos, nearly all. A picture without words under it is still a picture.
 */
export const HERO = z.object({
  picture: PICTURE,
  caption: DISPLAY_TEXT.optional(),
  credit: DISPLAY_TEXT.optional(),
});
export type Hero = z.infer<typeof HERO>;
/**
 * The raw shape `HERO` accepts, before it brands and validates it: what a reading builds and hands the schema. Typed,
 * so a key spelt wrong is refused by the compiler rather than dropped by the parse — an object schema strips the keys
 * it does not name, and an optional one missing would read as a picture with nothing under it. A key a reading spreads
 * in only when it holds something is checked against nothing on its way, so a reading says `satisfies` of it.
 */
export type HeroInput = z.input<typeof HERO>;

/** The two houses the journal's films live in, each in the shapes the service links a film in. */
const YOUTUBE = String.raw`(?:youtu\.be/|(?:www\.)?youtube\.com/(?:watch\?v=|shorts/))[\w-]{11}`;
const DAILYMOTION = String.raw`(?:dai\.ly/|www\.dailymotion\.com/video/)[a-z\d]+`;

/**
 * A film of the journal: where it plays.
 *
 * The journal moved its films from YouTube to Dailymotion in 2026 and links each video item to its own: of 143 films of
 * a capture, 75 at `www.dailymotion.com/video/<id>`, 60 at `dai.ly/<id>` and 8 still at `youtu.be/<id>`. The two other
 * shapes of YouTube are the ones its older films were linked in. The app plays nothing itself: a film opens where it
 * lives. An address of any other shape is not a film of the journal, and names none.
 */
export const FILM = z.object({
  url: z.url().regex(new RegExp(`^https://(?:${YOUTUBE}|${DAILYMOTION})(?:[?&].*)?$`, 'u')),
});

/**
 * An item as a feed shows it: everything but the body.
 *
 * No field carries a length or a count. Measured on 375 items of the journal, a title of fifty to a hundred and forty
 * signs misses sixteen per cent of them, in both directions, and a standfirst of a hundred and fifty to three hundred
 * misses forty-eight per cent, some having none: a bound half the real items break is not a rule, it
 * is a way of losing articles. The corpus, which is written and so can be held to bounds, is held to them where it is
 * written — `packages/mock-content/src/validate.ts`.
 *
 * It holds what a screen of the app prints, and nothing the service sends beside it that none does. Where an item ran
 * is not here: the service names the sections of every item since December 2026, and no screen has a place for one.
 *
 * `byline` is who signed the piece, written out as the journal writes it — one name, several, or `La rédaction` — with
 * nobody behind it to look up.
 *
 * `standfirst` and `excerpt` are two things and were one. The standfirst is the sentence the journal wrote to stand
 * under the headline, and it is absent from an item filed without one. The excerpt is the line the service prints in a
 * list, which a card may print where there is no standfirst, a card having no body under it to repeat.
 *
 * They were one field holding whichever of the two a source had sent, and that cost a reader the head of the article
 * they were opening: a list that sent an excerpt where the article had no standfirst drew a head one sentence taller
 * than the article's own, and the page a reader was reading lost nine lines and everything under them jumped up. Kept
 * apart, the head prints the standfirst and only ever the standfirst, so what opens is what stays.
 *
 * `slug` is the name the journal's site gives the article in its address. Nothing prints it: it is how an alert of
 * the journal, which points at that address, finds the article among those the app has read (ADR-0043). The corpus
 * has no site and its items none; an item of the service whose slug the contract refuses loses its slug, not itself.
 */
export const ARTICLE_SUMMARY = z.object({
  id: ARTICLE_ID,
  slug: ARTICLE_SLUG.optional(),
  format: ARTICLE_FORMAT,
  access: ACCESS,
  title: DISPLAY_TEXT,
  standfirst: DISPLAY_TEXT.optional(),
  excerpt: DISPLAY_TEXT.optional(),
  byline: DISPLAY_TEXT.optional(),
  publishedAt: INSTANT,
  hero: HERO.optional(),
  film: FILM.optional(),
});
export type ArticleSummary = z.infer<typeof ARTICLE_SUMMARY>;
/** The raw shape `ARTICLE_SUMMARY` accepts, typed for the reason `HeroInput` is. */
export type SummaryInput = z.input<typeof ARTICLE_SUMMARY>;

/**
 * A block of an article body.
 *
 * A picture set inside a body is the same thing as the picture over it — a picture of either source, the words the
 * journal writes under it and who took it — and has the same shape, so one figure draws both.
 *
 * A quote is its words and nothing else: the journal sets a quotation apart and names no one under it.
 */
export const BLOCK = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), spans: z.array(SPAN) }),
  z.object({ type: z.literal('heading'), text: DISPLAY_TEXT }),
  z.object({ type: z.literal('quote'), spans: z.array(SPAN) }),
  z.object({
    type: z.literal('image'),
    picture: PICTURE,
    caption: DISPLAY_TEXT.optional(),
    credit: DISPLAY_TEXT.optional(),
  }),
]);
export type Block = z.infer<typeof BLOCK>;
/** The raw shape `BLOCK` accepts as input, before it brands and validates it. */
export type BlockInput = z.input<typeof BLOCK>;

/**
 * What the reader is given of a body: all of it, or none of it, because the source keeps it back.
 *
 * A body kept back is not a failure. The article is there — its title, its standfirst, its picture — and what the
 * source withholds is the body, which it gives only to readers holding a right this one does not. The app honours
 * that: it shows what it was given and says why the rest is not there, and it never reads what came with a body the
 * source said this reader may not have.
 *
 * An open body may be empty. A video the journal publishes carries no prose at all, and a body that required one block
 * would refuse to open the video.
 */
const BODY = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('open'), blocks: z.array(BLOCK) }),
  z.object({ kind: z.literal('withheld') }),
]);

/**
 * An item with what the reader is given of its body, as the reader opens it.
 *
 * `audioSeconds` is how long the recording the journal made of it lasts, and is absent from an article it made none of.
 * It is on the article and not on its summary, because only the article offers to be listened to. Where the recording
 * is, is another question, which the source answers to a reader who has the right to it: `ContentApi.getRecording`.
 */
export const ARTICLE = ARTICLE_SUMMARY.extend({ body: BODY, audioSeconds: SECONDS.optional() });
export type Article = z.infer<typeof ARTICLE>;

/**
 * The words a block puts on a screen, run together the way a screen draws them: the runs of a sentence one straight
 * after the other, the separate parts of a block that has several with a space between. It is what a judging searches
 * a reading for and what a count of words counts, from the one switch that answers for every kind the union declares —
 * a kind added there stops the build here rather than being read, somewhere, as a block with nothing in it.
 */
export const textOf = (block: Block): string => {
  switch (block.type) {
    case 'paragraph':
    case 'quote':
      return block.spans.map((span) => span.text).join('');
    case 'heading':
      return block.text;
    case 'image':
      return [block.caption, block.credit].filter((part) => part !== undefined).join(' ');
  }
};

/** The blocks of a body the reader was given, and none of one withheld. */
export const blocksOf = (article: Article): readonly Block[] =>
  article.body.kind === 'open' ? article.body.blocks : [];
