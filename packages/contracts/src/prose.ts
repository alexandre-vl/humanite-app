import { BLOCK, textOf } from './article.ts';
import type { Block, BlockInput, HeroInput } from './article.ts';
import { WEB_ADDRESS } from './content.ts';
import type { SpanInput } from './content.ts';
import type { Finding } from './finding.ts';
import { PICTURE } from './picture.ts';
import type { RemoteBlock, RemoteNote } from './remote.ts';
import { REMOTE_BLOCK, REMOTE_NODE } from './remote.ts';
import { typeset, UNBREAKABLE } from './typography.ts';

/**
 * How a body the journal publishes becomes the blocks a screen knows.
 *
 * The service answers one string per article — the text as WordPress rendered it, 3,500 signs of it at the median of
 * 84 bodies and 13,500 at the most — and, beside it, what it took out of that text: a box, a speaker of a debate, the
 * notes. A screen must never see any of that markup — the primitives take branded text and nothing else — so this is
 * where it stops. What comes out is the closed union the contracts declare, parsed by their own schema, and what could
 * not be turned into one of its members is dropped rather than smuggled through as a string.
 *
 * Nothing here is a general HTML parser and nothing here should become one. It reads the shapes this journal's own
 * renderer emits, measured on the bodies of a capture and on 400 others the service gave on 23/12/2026: paragraphs
 * with links, emphasis and bold, its own question block, headings, quotes, lists, and a picture of the journal with the
 * words under it. A shape it does not know leaves no trace — which is the point, and which `judgeProse` is there to
 * keep true.
 */

/**
 * Elements whose text is not prose and must never reach a reader. An embedded player goes with them, frame and all:
 * the figure that held one is left with no picture, and a figure with no picture of the journal is no block.
 */
const DROPPED = /<(script|style|svg|noscript|form|iframe)\b[^>]*>[\s\S]*?<\/\1>/giu;

/** The block-level elements a body of this journal is made of. */
const BLOCKS = /<(p|h2|h3|h4|h5|h6|blockquote|figure|li)\b([^>]*)>([\s\S]*?)<\/\1>/giu;

/** The inline elements a paragraph of this journal is made of. */
const INLINE = /<(strong|b|em|i|a)\b([^>]*)>([\s\S]*?)<\/\1>/giu;

/** The class the journal marks a question of an interview with — a heading, in everything but its name. */
const QUESTION = 'wp-block-huma-question';

/**
 * The named entities this renderer emits, and what each one stands for. Numeric entities are read by their code
 * point, so only the names need a table.
 *
 * Written as pairs of strings rather than as keys, for the same reason the wire's own key is: these names belong
 * to HTML's vocabulary and not to this repo's, and every identifier of this repo is a word of the glossary.
 */
const NAMED: Readonly<Record<string, string>> = Object.fromEntries([
  ['amp', '&'],
  ['apos', '’'],
  ['eacute', 'é'],
  ['gt', '>'],
  ['hellip', '…'],
  ['laquo', '«'],
  ['lt', '<'],
  ['nbsp', UNBREAKABLE],
  ['quot', '"'],
  ['raquo', '»'],
  ['rsquo', '’'],
]);

/**
 * Tags that end a line rather than a run: what follows one starts a line of its own, so it leaves a space behind.
 *
 * Every other tag can go without a trace, because what it wraps carries on the sentence around it. These cannot:
 * « la suite<br>et la fin » dropped like the rest reads « la suiteet la fin », one word where the journal wrote two.
 * The journal writes a break in a standfirst and in a caption, and a closing paragraph wherever it sets two.
 */
const BREAKS = /<(?:br|li)\b[^>]*>|<\/(?:p|div|li|h[1-6]|blockquote)>/giu;

/**
 * Runs of blank that close up, which is every blank but the one the journal put there on purpose.
 *
 * French sets a space before a colon, a semicolon, a question mark and a closing quotation mark, and that space does
 * not break: a line that wrapped there would leave the punctuation alone at the start of the next. The journal writes
 * it as `&nbsp;` — two hundred and fifteen times in the captions of one capture alone — and a reading that folded it
 * into an ordinary space would undo, silently, the one piece of typography the wire actually carries.
 *
 * It is the only blank spared, because it is the only one the journal sets on purpose: every other blank that is
 * not an ordinary space appears once or twice in a whole capture, inside a script or a bundle, never a sentence.
 * Written as an escape for the reason `UNBREAKABLE` is: a pattern cannot name a constant.
 */
const BLANKS = /[^\S\u00A0]+/gu;

/**
 * Text as a reader should see it: entities resolved, tags gone, runs of space closed up, and set the way French sets
 * it — the journal's own typography, where its service sent some other.
 *
 * The edges are deliberately left alone. A sentence is read in runs — words, then a bold name, then words again —
 * and the space that separates two runs sits at the edge of one of them: « <strong>Ouizille : </strong>C'est » reads
 * as « Ouizille :C'est » the moment that edge is cut off with the run. What happens to it is `piecesOf`'s to decide.
 */
const plain = (markup: string): string =>
  typeset(
    markup
      .replace(BREAKS, ' ')
      .replace(/<[^>]*>/gu, '')
      .replace(/&#(\d+);/gu, (whole, code: string) => String.fromCodePoint(Number(code)))
      .replace(/&#x([0-9a-f]+);/giu, (whole, code: string) => String.fromCodePoint(Number.parseInt(code, 16)))
      .replace(/&([a-z]+);/giu, (whole, name: string) => NAMED[name.toLowerCase()] ?? whole)
      .replace(BLANKS, ' '),
  );

/**
 * The place a body leaves for a block the service sends beside it, by the rank of that block:
 * `<figure data-lh-block="0"></figure>`, empty.
 */
const PLACES = /<figure\b[^>]*\bdata-lh-block="(\d+)"[^>]*>\s*<\/figure>/giu;

/** The kind of every node of a body's tree that is a block of its own, and the one of them set within a sentence. */
const BLOCK_KIND = 'block:';
const NOTE_KIND = 'block:footnote_ref';

/**
 * The blocks of a body's tree that a place of its text stands for, in the order of their ranks: every block node, as a
 * reader meets them, but the mark of a note, which sits inside a sentence and is written there. Counted this way, the
 * ranks were those of the text on each of 200 articles.
 */
const placedIn = (nodes: readonly unknown[]): readonly unknown[] =>
  nodes.flatMap((node) => {
    const read = REMOTE_NODE.safeParse(node);
    if (!read.success || read.data.type === NOTE_KIND) {
      return [];
    }
    return read.data.type.startsWith(BLOCK_KIND) ? [node] : placedIn(read.data.children ?? []);
  });

/** Some words under the tag that makes them a heading, which with none in it is no block. */
const headed = (words: string | null | undefined): string => `<h2>${words ?? ''}</h2>`;

/**
 * A block the service took out of a body, written back as the markup the rest of the body is made of.
 *
 * A speaker of a debate is the one line the journal itself writes for every later answer of theirs: the name in bold,
 * then what they do; their portrait goes, a face the app would lay beside no one else's. A box is its title, as a
 * heading, and its text after it. A picture set beside some text comes before that text, on a phone that has room for
 * one of the two.
 */
const writtenBack = (block: RemoteBlock): string => {
  switch (block.type) {
    case 'block:debater': {
      const trade = block.attrs.function ?? '';
      return `<p><strong>${block.attrs.name}</strong>${trade === '' ? '' : `, ${trade}`}</p>`;
    }
    case 'block:encadre':
      return `${headed(block.attrs.title)}${headed(block.attrs.subtitle)}${block.attrs.content_html}`;
    case 'block:media_text': {
      const { url, legend } = block.attrs.image ?? {};
      return `<figure><img src="${url ?? ''}"><figcaption>${legend ?? ''}</figcaption></figure>${block.attrs.content_html}`;
    }
  }
};

/**
 * A body with every block back in the place its text left for it. A block the wire's schema does not name leaves its
 * place empty: « à lire aussi », another article's headline in the middle of this one — 128 of the 141 places of 200
 * articles — a post of another network, and whatever the service invents next.
 */
const filled = (html: string, tree: readonly unknown[]): string => {
  const placed = placedIn(tree);
  return html.replace(PLACES, (whole, rank: string) => {
    const block = REMOTE_BLOCK.safeParse(placed[Number(rank)]);
    return block.success ? writtenBack(block.data) : '';
  });
};

/** The mark of a note inside a sentence: `<sup data-lh-footnote-ref="1">1</sup>`, set against the word it is about. */
const NOTE_MARKS = /<sup\b[^>]*\bdata-lh-footnote-ref="(\d+)"[^>]*>[\s\S]*?<\/sup>/giu;

/**
 * A body with its notes: each mark as the press sets one on a line that has no smaller figures, « Lisa (1) », and the
 * notes after the text, under the same marks. « Le prénom a été modifié » is what a reader is owed about the person
 * they have just read, and a mark without its note would be a stray figure at the end of a word.
 */
const annotated = (html: string, notes: readonly RemoteNote[]): string =>
  [
    html.replace(NOTE_MARKS, `${UNBREAKABLE}($1)`),
    ...notes.map((note) => `<p>(${String(note.number)}) ${note.content_html}</p>`),
  ].join('');

const attribute = (attributes: string, name: string): string =>
  new RegExp(`${name}="([^"]*)"`, 'iu').exec(attributes)?.[1] ?? '';

/** Plain words, the run a sentence is made of wherever the markup marks out nothing else. */
const asText = (text: string): SpanInput => ({ type: 'text', text });

/** The kind of run the markup around some words makes of them, once those words are bare. */
const runOf = (tag: string, attributes: string): ((bare: string) => SpanInput) => {
  if (tag === 'a') {
    const url = attribute(attributes, 'href');
    // Only an address the contract takes for a link becomes one; anything else is read as the words it wraps.
    return WEB_ADDRESS.safeParse(url).success ? (text) => ({ type: 'link', text, url }) : asText;
  }
  if (tag === 'em' || tag === 'i') {
    return (text) => ({ type: 'emphasis', text });
  }
  if (tag === 'strong' || tag === 'b') {
    return (text) => ({ type: 'strong', text });
  }
  return asText;
};

/**
 * What keeps two runs of a sentence apart, as a screen draws it: the journal's unbreakable space where it set one,
 * and one ordinary space wherever else, however much blank the markup held there.
 */
type Gap = Readonly<{ type: 'gap'; blank: typeof UNBREAKABLE | ' ' }>;

/** A run of a sentence with its words bare, or the gap between two runs. */
type Piece = SpanInput | Gap;

const gapOf = (blank: string): Gap => ({ type: 'gap', blank: blank.includes(UNBREAKABLE) ? UNBREAKABLE : ' ' });

/** Some words as a run of their kind, bare, with the blank at either edge of them set down as the gap it is. */
const piecesOf = (words: string, run: (bare: string) => SpanInput): readonly Piece[] => {
  const bare = words.trim();
  if (bare === '') {
    return words === '' ? [] : [gapOf(words)];
  }
  const lead = words.slice(0, words.length - words.trimStart().length);
  const trail = words.slice(words.trimEnd().length);
  return [...(lead === '' ? [] : [gapOf(lead)]), run(bare), ...(trail === '' ? [] : [gapOf(trail)])];
};

/**
 * The pieces of a sentence as the spans a screen draws, one straight after the other.
 *
 * Gaps that meet close into one, the unbreakable space winning since the journal set it on purpose, and the gaps at
 * either end of the sentence go. Each gap left is added to the plain words beside it or, between two marked runs,
 * becomes plain words of its own: a screen draws each run's words and nothing between them, so a gap no span carries
 * is two words soldered into one: « <em>la suite.</em><br><em>Et la fin</em> » drawn « la suite.Et la fin », as a
 * body the phone read on 23/09/2026 was.
 */
const spansFrom = (pieces: readonly Piece[]): SpanInput[] => {
  const spans: SpanInput[] = [];
  let gap: Gap | null = null;
  for (const piece of pieces) {
    if (piece.type === 'gap') {
      if (gap === null || piece.blank === UNBREAKABLE) {
        gap = piece;
      }
      continue;
    }
    const last = spans.at(-1);
    if (gap === null || last === undefined) {
      spans.push(piece);
    } else if (last.type === 'text') {
      spans[spans.length - 1] = { ...last, text: `${last.text}${gap.blank}` };
      spans.push(piece);
    } else if (piece.type === 'text') {
      spans.push({ ...piece, text: `${gap.blank}${piece.text}` });
    } else {
      spans.push(asText(gap.blank), piece);
    }
    gap = null;
  }
  return spans;
};

/** A sentence, cut into the runs the markup marks out and the plain words between them. */
const spansOf = (markup: string): SpanInput[] => {
  const pieces: Piece[] = [];
  let read = 0;
  INLINE.lastIndex = 0;
  let found = INLINE.exec(markup);
  while (found !== null) {
    const [whole, tag = '', attributes = '', inner = ''] = found;
    pieces.push(
      ...piecesOf(plain(markup.slice(read, found.index)), asText),
      ...piecesOf(plain(inner), runOf(tag.toLowerCase(), attributes)),
    );
    read = found.index + whole.length;
    found = INLINE.exec(markup);
  }
  pieces.push(...piecesOf(plain(markup.slice(read)), asText));
  return spansFrom(pieces);
};

/**
 * A picture of the journal set inside a body, with the words under it: the address of its image, and its caption read
 * apart from the credit written into it. A figure holding anything else — a player whose frame was dropped, a picture
 * served from elsewhere — is no picture of the journal, and no block.
 */
const figureOf = (inner: string): BlockInput | null => {
  const address = /<img\b[^>]*\bsrc="([^"]*)"/iu.exec(inner)?.[1];
  const picture = PICTURE.safeParse({ kind: 'journal', url: (address ?? '').replaceAll('&amp;', '&') });
  if (!picture.success) {
    return null;
  }
  const { caption, credit } = readLegend(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/iu.exec(inner)?.[1] ?? '');
  return {
    type: 'image',
    picture: picture.data,
    ...(caption === '' ? {} : ({ caption } satisfies Partial<HeroInput>)),
    ...(credit === '' ? {} : ({ credit } satisfies Partial<HeroInput>)),
  };
};

/** What an item of a list opens on: the dash French sets one off with, held to the item's first word. */
const ITEM_MARK = `–${UNBREAKABLE}`;

/**
 * One element of a body as the block it is. An item of a list is a paragraph of its own, on its dash: a body holds two
 * lists in 180 articles, and a block of their own would be a shape every screen draws for them.
 */
const blockOf = (tag: string, attributes: string, inner: string): BlockInput | null => {
  if (tag === 'figure') {
    return figureOf(inner);
  }
  const heading = tag.startsWith('h');
  const question = tag === 'p' && attribute(attributes, 'class').split(/\s+/u).includes(QUESTION);
  if (heading || question) {
    const text = plain(inner).trim();
    return text === '' ? null : { type: 'heading', text };
  }
  const spans = spansOf(inner);
  if (spans.length === 0) {
    return null;
  }
  if (tag === 'li') {
    return { type: 'paragraph', spans: spansOf(`${ITEM_MARK}${inner}`) };
  }
  return tag === 'blockquote' ? { type: 'quote', spans } : { type: 'paragraph', spans };
};

/**
 * What the service sends beside the text of a body: the tree of the same body, which holds the blocks the text leaves
 * places for, and its notes.
 */
export type Beside = Readonly<{ tree: readonly unknown[]; notes: readonly RemoteNote[] }>;

/** A body that is its text and nothing else, which is what most are. */
const NOTHING_BESIDE: Beside = { tree: [], notes: [] };

/**
 * The blocks a body holds, in the order it holds them.
 *
 * What the service took out of the text goes back first, then the elements that carry no prose go, then the prose
 * itself is read. The result is parsed by the contracts' own schema, which is what brands its text — nothing reaches a
 * screen that a schema has not read.
 */
export const readProse = (html: string, beside: Beside = NOTHING_BESIDE): readonly Block[] => {
  const body = annotated(filled(html, beside.tree), beside.notes).replace(DROPPED, ' ');
  const blocks: BlockInput[] = [];
  BLOCKS.lastIndex = 0;
  let found = BLOCKS.exec(body);
  while (found !== null) {
    const [, tag = '', attributes = '', inner = ''] = found;
    const block = blockOf(tag.toLowerCase(), attributes, inner);
    if (block !== null) {
      blocks.push(block);
    }
    found = BLOCKS.exec(body);
  }
  return BLOCK.array().parse(blocks);
};

/**
 * The one line a short field of the service holds: a title, a standfirst, the caption under a picture.
 *
 * A body is not the only thing the service sends as markup — everything it sends is. Its titles write their apostrophes
 * `&#8217;` and the space before a colon `&nbsp;`, its standfirsts arrive in a paragraph of their own with their links
 * and their emphasis, and its captions carry a break now and then. Put on a screen as they come, a title reads
 * « L&#8217;été » and a standfirst opens with a paragraph tag.
 *
 * What comes back is a line and not a block, because a title is a line: the caller hands it to the schema of the item
 * it belongs to, and that schema is what brands it. Nothing here brands anything, so nothing here can reach a screen
 * by itself.
 */
export const readPlain = (html: string): string => plain(html).trim();

/** The mark a picture's credit follows, and the word a caption credits a source with where it is not there. */
const COPYRIGHT = '©';
const SOURCED = /\s*\|\s*(source\s*:.*)$/iu;

/**
 * Who took a picture, behind the one mark a credit is set under, whatever stood before the name — the desk writes
 * « ©©IMAGO », « © © ESA » and « @ Livia Saavedra » as readily as « ©AFP », or a name alone. The mark keeps its name on
 * the same line as the name, and a mark with nothing after it credits no one, and is dropped with the nothing.
 */
const creditOf = (words: string): string => {
  const who = words.replace(/^[\s©@]+/u, '').trim();
  return who === '' ? '' : `${COPYRIGHT}${UNBREAKABLE}${who}`;
};

/** The credit of a picture, read from the line the service sends for it alone. */
export const readCredit = (html: string): string => creditOf(readPlain(html));

/**
 * What the journal writes under a picture, read as the two things it is: what the picture shows, and who took it.
 *
 * The service has a line for each, and the desk still writes the credit into the caption now and then, as it did for
 * every picture before there were two: after the caption's last sentence and behind a « © » — « …Nations unies.
 * ©DPA/ABACA » — or behind « | Source : ». Read apart, the credit can be set as what it is: quieter, and never read as
 * part of the sentence about the picture.
 *
 * A caption with neither mark is all caption, and one with nothing but the mark all credit.
 */
export const readLegend = (html: string): Readonly<{ caption: string; credit: string }> => {
  const line = readPlain(html);
  const at = line.lastIndexOf(COPYRIGHT);
  if (at >= 0) {
    return { caption: line.slice(0, at).replace(/[\s|©–—-]+$/u, ''), credit: creditOf(line.slice(at)) };
  }
  const sourced = SOURCED.exec(line);
  return sourced === null
    ? { caption: line, credit: '' }
    : { caption: line.slice(0, sourced.index), credit: sourced[1] ?? '' };
};

/** The name of one thing a reading of the journal's markup can get wrong. */
export type ProseCode =
  | 'prose/markup-left'
  | 'prose/entity-left'
  | 'prose/aside-kept'
  | 'prose/break-glued'
  | 'prose/edges-loose'
  | 'prose/speaker-split'
  | 'prose/figure-lost'
  | 'prose/box-lost'
  | 'prose/list-lost'
  | 'prose/note-lost'
  | 'prose/nothing-read';

/** A way of reading a body, which is what the judging below is handed rather than reaching for one. */
export type ProseReader = (html: string, beside: Beside) => readonly Block[];

/** A way of reading a short field, handed in for the same reason. */
export type PlainReader = (html: string) => string;

/** The two doors the journal's markup comes through: a body becomes blocks, a short field becomes its one line. */
export type ProseReaders = Readonly<{ prose: ProseReader; plain: PlainReader }>;

/** The words the aside of the sample carries, which belong to another article and must not survive the reading. */
const ELSEWHERE = 'Le titre d’un autre article';

/**
 * The runs the second sentence of the body sample is set in, kept apart by nothing a screen draws — a line break
 * between two runs of emphasis, a blank between one of them and a link, the blank the link's words end on — which must
 * reach a screen as the stretches of one sentence and not as words soldered together.
 */
const APART = ['Une seconde phrase.', 'Puis une autre', 'et un lien', 'pour finir.'] as const;

/** Who the body sample's speaker block introduces, and what she does: one line of a debate, not two of prose. */
const SPEAKER_NAME = 'Une intervenante';
const SPEAKER_ROLE = 'directrice d’une association';

/** The picture the body sample sets, as the journal addresses its pictures, and the words written under it. */
const FIGURE_PICTURE = 'https://www.humanite.fr/wp-content/uploads/2026/09/une-image.jpg?w=1024';
const FIGURE_CAPTION = 'Une légende.';
const FIGURE_CREDIT = 'Une agence';

/** The box the body sample sets: what it is headed with, and what it says. */
const BOX_TITLE = 'Signataires';
const BOX_WORDS = 'Une association et un syndicat.';

/** The items of the body sample's list, each of which must reach a screen on a line of its own. */
const ITEMS = ['Un premier point', 'puis un second'] as const;

/** The word the body sample's note is about, and what the note says of it. */
const NOTED = 'Lisa';
const NOTE = 'Le prénom a été modifié.';

/**
 * A body shaped the way this journal shapes one, small enough to read at a glance: a sentence with a run of bold, an
 * entity and the mark of a note, a second sentence in runs, a list, and the places of four blocks, whose content comes
 * beside it: another article's headline, a speaker of a debate, a picture with its credit written into its caption, and
 * a box.
 */
const SAMPLE = [
  `<p>Un <strong>mot</strong> et une entit&eacute; de ${NOTED}<sup data-lh-footnote-ref="1">1</sup>.</p>`,
  '<figure data-lh-block="0"></figure>\n<figure data-lh-block="1"></figure>',
  `<p><em>${APART[0]}</em><br><em>${APART[1]}</em> <a href="https://www.humanite.fr/">${APART[2]} </a>${APART[3]}</p>`,
  `<ul class="wp-block-list"><li>${ITEMS[0]}</li><li><strong>${ITEMS[1].slice(0, 4)}</strong>${ITEMS[1].slice(4)}</li></ul>`,
  '<figure data-lh-block="2"></figure><figure data-lh-block="3"></figure>',
].join('');

/** What the service sends beside the sample: the tree its four blocks are in, one of them deeper than the rest. */
const SAMPLE_BESIDE: Beside = {
  tree: [
    { type: 'p', children: [{ type: 'block:footnote_ref', attrs: { number: 1 } }] },
    { type: 'block:related_article', attrs: { title: ELSEWHERE } },
    { type: 'div', children: [{ type: 'block:debater', attrs: { name: SPEAKER_NAME, function: SPEAKER_ROLE } }] },
    {
      type: 'block:media_text',
      attrs: { image: { url: FIGURE_PICTURE, legend: `${FIGURE_CAPTION} ©${FIGURE_CREDIT}` }, content_html: '' },
    },
    { type: 'block:encadre', attrs: { title: BOX_TITLE, subtitle: null, content_html: `<p>${BOX_WORDS}</p>` } },
  ],
  notes: [{ number: 1, content_html: NOTE }],
};

/** The words the short sample sets on either side of its line break, which must stay two and not run into one. */
const BEFORE = 'la suite';
const AFTER = 'et la fin';

/**
 * A short field shaped the way this journal shapes one: the paragraph its stylesheet wraps a standfirst in, a run of
 * emphasis, the space it does not want broken, a line break, and the blank the wrapper leaves at either end.
 */
const STANDFIRST = `\n\n<p class="chapo">Un <em>mot</em>&nbsp;: ${BEFORE}<br>${AFTER}.</p>\n`;

/**
 * What must not survive a reading of the sample.
 *
 * Exported because a fixture has to be able to hand back a reading that kept it — word for word, or the judging would
 * not recognise it — and that is the only way to show the judging would have spoken.
 */
export const THE_BODY = { elsewhere: ELSEWHERE } as const;

/**
 * Whether a reading of the journal's markup leaves a screen nothing but text a reader should see.
 *
 * The readings are handed in rather than reached for, and that is what makes the rule provable: a judging that called
 * `readProse` itself could only ever answer about `readProse`, so nothing could show that it answers at all. Given
 * them, a fixture hands in one that forgets to strip a tag, or to resolve an entity, or to drop what belongs to the
 * page rather than to the article, or to keep two words apart across a line break or a blank — and reads the code
 * that comes back.
 *
 * Both doors are judged together because the fault is the same fault on either side: a title with a tag in it is as
 * unreadable as a paragraph with one, and the reader of one calls the reader of the other. What only a short field
 * can get wrong — an edge left loose — has a code of its own; what either can get wrong has one code between them —
 * two words soldered where the journal set them apart among others — so a defect is named once however it arrives.
 *
 * A reading that rendered nothing is reported alone: everything below reads what came back, and a judging of nothing
 * would name every fault at once and tell the reader which to fix last.
 */
export const judgeProse = (read: ProseReaders): readonly Finding<ProseCode>[] => {
  const blocks = read.prose(SAMPLE, SAMPLE_BESIDE);
  const line = read.plain(STANDFIRST);
  if (blocks.length === 0 || line === '') {
    return [
      {
        code: 'prose/nothing-read',
        says:
          blocks.length === 0
            ? 'un corps qui porte deux phrases n’a rendu aucun bloc'
            : 'un champ court qui porte une phrase n’a rendu aucun mot',
      },
    ];
  }
  const lines = blocks.map(textOf);
  const words = [...lines, line];
  const has = (test: (text: string) => boolean): boolean => words.some(test);
  const glued = [
    ...(line.includes(`${BEFORE} ${AFTER}`) ? [] : [`« ${BEFORE} » et « ${AFTER} »`]),
    ...(has((text) => text.includes(APART.join(' '))) ? [] : [`les passages de « ${APART.join(' ')} »`]),
  ];
  const figured = blocks.some(
    (block) =>
      block.type === 'image' &&
      block.picture.kind === 'journal' &&
      block.caption === FIGURE_CAPTION &&
      block.credit === `©${UNBREAKABLE}${FIGURE_CREDIT}`,
  );
  return [
    ...(has((text) => /<[^>]*>/u.test(text))
      ? [{ code: 'prose/markup-left' as const, says: 'du balisage est resté dans le texte rendu' }]
      : []),
    ...(has((text) => /&[a-z]+;|&#\d+;/iu.test(text))
      ? [{ code: 'prose/entity-left' as const, says: 'une entité HTML n’a pas été résolue' }]
      : []),
    ...(has((text) => text.includes(ELSEWHERE))
      ? [{ code: 'prose/aside-kept' as const, says: `« ${ELSEWHERE} » est le titre d’un autre article` }]
      : []),
    ...(glued.length === 0
      ? []
      : [{ code: 'prose/break-glued' as const, says: `${glued.join(' ; ')} : des mots se sont soudés` }]),
    ...(line === line.trim()
      ? []
      : [{ code: 'prose/edges-loose' as const, says: 'le blanc du gabarit est resté au bord de la phrase' }]),
    ...(has((text) => text.includes(SPEAKER_NAME) && text.includes(SPEAKER_ROLE))
      ? []
      : [{ code: 'prose/speaker-split' as const, says: `« ${SPEAKER_NAME} » n’est pas présentée en une ligne` }]),
    ...(figured
      ? []
      : [
          {
            code: 'prose/figure-lost' as const,
            says: 'une image du journal n’a pas été rendue avec sa légende et son crédit',
          },
        ]),
    ...(blocks.some((block) => block.type === 'heading' && block.text === BOX_TITLE) && lines.includes(BOX_WORDS)
      ? []
      : [{ code: 'prose/box-lost' as const, says: `l’encadré « ${BOX_TITLE} » n’a pas été rendu entier` }]),
    ...(ITEMS.every((item) => lines.some((text) => text.endsWith(item)))
      ? []
      : [{ code: 'prose/list-lost' as const, says: 'les points d’une liste n’ont pas chacun leur ligne' }]),
    ...(has((text) => text.includes(`${NOTED}${UNBREAKABLE}(1)`)) && has((text) => text.endsWith(NOTE))
      ? []
      : [{ code: 'prose/note-lost' as const, says: `la note sur « ${NOTED} » n’a pas suivi le texte` }]),
  ];
};
