import { expect, test } from 'vitest';
import { judgeProse, readPlain, readProse } from './index.ts';
import type { Beside } from './prose.ts';
import { readCredit, readLegend } from './prose.ts';

/**
 * The judging answers whether the readings of this module leave a screen only prose, on a body written for the
 * purpose. What they make of the bodies and the lines the journal actually filed is measured beside the client that
 * asks for them, in the package that keeps those answers.
 */
test('the readings of this module leave a screen nothing but text a reader should see', () => {
  expect(judgeProse({ prose: readProse, plain: readPlain })).toEqual([]);
});

/** A one-sentence body's runs, joined the way a screen draws them: one straight after the other. */
const drawn = (html: string): string =>
  readProse(`<p>${html}</p>`)
    .flatMap((block) => (block.type === 'paragraph' ? block.spans : []))
    .map((span) => span.text)
    .join('');

test.each([
  {
    shape: 'a line break between two runs',
    html: '<em>la suite.</em><br><em>Et la fin</em>',
    reads: 'la suite. Et la fin',
  },
  {
    shape: 'a blank between two runs',
    html: 'voir <a href="https://www.humanite.fr/">ici</a> <strong>et</strong> là',
    reads: 'voir ici et là',
  },
  {
    shape: 'the blank a run ends on',
    html: '<em>« assez », </em>a-t-il dit',
    reads: '«\u00A0assez\u00A0», a-t-il dit',
  },
  { shape: 'the blank a run opens with', html: 'un mot<em> souligné</em>', reads: 'un mot souligné' },
  {
    shape: 'an unbreakable space beside an ordinary one',
    html: '«&nbsp;<em>mot</em> &nbsp;»',
    reads: '«\u00A0mot\u00A0»',
  },
  { shape: 'the blank at either end of the sentence', html: ' <em>seul</em> ', reads: 'seul' },
])('the blank of a sentence survives its cutting into runs: $shape', ({ html, reads }) => {
  expect(drawn(html)).toBe(reads);
});

test('a run carries its words bare, and the blank at its edges goes to the plain words beside it', () => {
  const [block] = readProse('<p>voir <a href="https://www.humanite.fr/"> ici </a>et là</p>');
  expect(block?.type === 'paragraph' && block.spans).toEqual([
    { type: 'text', text: 'voir ' },
    { type: 'link', text: 'ici', url: 'https://www.humanite.fr/' },
    { type: 'text', text: ' et là' },
  ]);
});

/** A reader's press opens a page of the web and nothing else, so an anchor to anything else is read as its words. */
test.each([
  { shape: 'a mail', href: 'mailto:redaction@example.org' },
  { shape: 'a note of the same page', href: '#note' },
  { shape: 'a path with no host', href: '/politique/un-article' },
  { shape: 'a script', href: 'javascript:void(0)' },
  { shape: 'a web scheme with no slashes', href: 'http:example.org' },
])('an anchor to $shape keeps its words and makes no link', ({ href }) => {
  const [block] = readProse(`<p>voir <a href="${href}">ici</a> et là</p>`);
  const spans = block?.type === 'paragraph' ? block.spans : [];
  expect(spans.map((span) => span.type)).not.toContain('link');
  expect(drawn(`voir <a href="${href}">ici</a> et là`)).toBe('voir ici et là');
});

test('each item of a list is a line of its own, set off with a dash', () => {
  const blocks = readProse(
    '<p>Trois gestes :</p><ul class="wp-block-list"><li><strong>Surveiller</strong> ses comptes</li><li> </li><li>changer</li></ul>',
  );
  expect(blocks.map((block) => block.type)).toEqual(['paragraph', 'paragraph', 'paragraph']);
  const [, first, last] = blocks.map((block) => (block.type === 'paragraph' ? block.spans : []));
  expect(first).toEqual([
    { type: 'text', text: '–\u00A0' },
    { type: 'strong', text: 'Surveiller' },
    { type: 'text', text: ' ses comptes' },
  ]);
  expect(last).toEqual([{ type: 'text', text: '–\u00A0changer' }]);
});

/** A body as the service sends one: its text, with the place of a block, and the tree that holds the block. */
const placed = (...tree: readonly unknown[]): readonly string[] =>
  readProse('<p>Avant.</p><figure data-lh-block="0"></figure><p>Après.</p>', { tree, notes: [] }).map((block) =>
    block.type === 'image'
      ? [block.picture.kind === 'journal' ? block.picture.url : '', block.caption, block.credit].join('|')
      : `${block.type}:${block.type === 'heading' ? block.text : block.spans.map((span) => span.text).join('')}`,
  );

test.each<{ shape: string; block: unknown; reads: readonly string[] }>([
  {
    shape: 'a speaker of a debate, in one line',
    block: {
      type: 'block:debater',
      attrs: { name: 'Samuel Hayat', function: 'Chercheur au Cevipof', image_url: null },
    },
    reads: ['paragraph:Samuel Hayat, Chercheur au Cevipof'],
  },
  {
    shape: 'a speaker whose trade is not said',
    block: { type: 'block:debater', attrs: { name: 'Ékoué', function: null } },
    reads: ['paragraph:Ékoué'],
  },
  {
    shape: 'a box, headed and read whole',
    block: {
      type: 'block:encadre',
      attrs: { title: 'Signataires', subtitle: 'Au 23 décembre', content_html: '<p>LDH, CGT.</p>\n<p>FSU.</p>' },
    },
    reads: ['heading:Signataires', 'heading:Au 23 décembre', 'paragraph:LDH, CGT.', 'paragraph:FSU.'],
  },
  {
    shape: 'a picture set beside some text',
    block: {
      type: 'block:media_text',
      attrs: {
        image: { url: 'https://www.humanite.fr/wp-content/uploads/2026/11/F00623.webp', legend: 'Le livre. ©Steinkis' },
        content_html: '<p>La journaliste a suivi le procès.</p>',
      },
    },
    reads: [
      'https://www.humanite.fr/wp-content/uploads/2026/11/F00623.webp|Le livre.|©\u00A0Steinkis',
      'paragraph:La journaliste a suivi le procès.',
    ],
  },
  {
    shape: 'a text whose picture is a film',
    block: { type: 'block:media_text', attrs: { image: null, content_html: '<p>Un texte.</p>' } },
    reads: ['paragraph:Un texte.'],
  },
  {
    shape: 'the headline of another article, which is dropped',
    block: { type: 'block:related_article', attrs: { title: 'Un autre article' } },
    reads: [],
  },
  { shape: 'a block nobody has seen, which is dropped', block: { type: 'block:podcast', attrs: {} }, reads: [] },
])('a block goes back where the text left its place: $shape', ({ block, reads }) => {
  expect(placed(block)).toEqual(['paragraph:Avant.', ...reads, 'paragraph:Après.']);
});

test('a place is filled by the rank of its block, however deep in the tree, the mark of a note counting for none', () => {
  const speaker = { type: 'block:debater', attrs: { name: 'Alix Bouffard' } };
  const mark = { type: 'p', children: ['un texte', { type: 'block:footnote_ref', attrs: { number: 1 } }] };
  expect(placed(mark, { type: 'div', children: [{ type: 'div', children: [speaker] }] })).toContain(
    'paragraph:Alix Bouffard',
  );
});

test('a place with no block in the tree is left empty', () => {
  expect(placed()).toEqual(['paragraph:Avant.', 'paragraph:Après.']);
});

test('a note is marked where the text marks it and said after it, a figure that marks none being left alone', () => {
  const beside: Beside = { tree: [], notes: [{ number: 1, content_html: 'Le prénom a été <em>modifié</em>' }] };
  const blocks = readProse(
    '<p>Lisa<sup data-lh-footnote-ref="1">1</sup> danse, en 39<sup>e</sup> position.</p>',
    beside,
  );
  expect(
    blocks.map((block) => (block.type === 'paragraph' ? block.spans.map((span) => span.text).join('') : '')),
  ).toEqual(['Lisa\u00A0(1) danse, en 39e position.', '(1) Le prénom a été modifié']);
});

/** The line the service sends for a credit alone, which the desk opens in more hands than one. */
test.each([
  { html: '© Julien Laboe/MAXPPP', credit: '©\u00A0Julien Laboe/MAXPPP' },
  { html: ' © Raphaël Lafargue/ABACA', credit: '©\u00A0Raphaël Lafargue/ABACA' },
  { html: '©©IMAGO', credit: '©\u00A0IMAGO' },
  { html: '© © ESA&nbsp;', credit: '©\u00A0ESA' },
  { html: '@ Livia Saavedra', credit: '©\u00A0Livia Saavedra' },
  { html: 'istock', credit: '©\u00A0istock' },
  { html: '©', credit: '' },
  { html: '', credit: '' },
])('a credit is set behind one mark, however it was written: « $html »', ({ html, credit }) => {
  expect(readCredit(html)).toBe(credit);
});

/** The journal still writes a picture's credit into its caption now and then; a reading sets it apart. */
test.each([
  {
    shape: 'a credit glued to the last sentence',
    html: '<p>Le 8 juillet dernier, à New York. ©DPA/ABACA</p>',
    caption: 'Le 8 juillet dernier, à New York.',
    credit: '©\u00A0DPA/ABACA',
  },
  {
    shape: 'a credit behind a bar',
    html: 'Une manifestation | © Hans Lucas via AFP',
    caption: 'Une manifestation',
    credit: '©\u00A0Hans Lucas via AFP',
  },
  {
    shape: 'nothing but a credit',
    html: '© Yasuyoshi CHIBA / AFP',
    caption: '',
    credit: '©\u00A0Yasuyoshi CHIBA / AFP',
  },
  {
    shape: 'a body picture’s source',
    html: 'Une photo. | Source : iStock',
    caption: 'Une photo.',
    credit: 'Source\u00A0: iStock',
  },
  { shape: 'a caption with no credit', html: 'Une photo sans crédit.', caption: 'Une photo sans crédit.', credit: '' },
  { shape: 'a mark that credits no one', html: 'Un tableau ©', caption: 'Un tableau', credit: '' },
  { shape: 'a mark written twice', html: 'La station. © © ESA', caption: 'La station.', credit: '©\u00A0ESA' },
])('a caption is read apart from its credit: $shape', ({ html, caption, credit }) => {
  expect(readLegend(html)).toEqual({ caption, credit });
});
