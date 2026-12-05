import type { Article } from '@huma/contracts';
import { ARTICLE_SLUG, ARTICLE_SUMMARY, blocksOf } from '@huma/contracts';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PALETTE } from '@huma/design-tokens';
import { content } from '#api';
import { t } from '#i18n';
import { useViewingPicture } from '#features/view-picture';
import { useBookmarks } from '#features/bookmark';
import { useConnection } from '#features/sign-in';
import { articleHref, openExternal } from '#lib/routing';
import { everyArticle, firstArticle, renderWithCache, settle, styleOf } from '#lib/testing';
import { ArticlePage } from './article-page';

// Both doubles are built inside their factory: jest hoists the calls above everything else in the file, so anything
// they read from outside would still be undefined when the screen first asks. The routing module keeps everything
// else it holds — the screen reads its own parameter through it.
jest.mock('expo-router', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  const link = ({
    children,
    onPress,
  }: Readonly<{ children: import('react').ReactNode; onPress: () => void }>): import('react').ReactNode =>
    createElement(View, { onTouchEnd: onPress }, children);
  const zoom = ({ children }: Readonly<{ children: import('react').ReactNode }>): import('react').ReactNode => children;
  const Link = Object.assign(link, { AppleZoom: zoom });
  return {
    Link,
    __esModule: true,
    router: { back: jest.fn(), push: jest.fn() },
    useLocalSearchParams: (): Readonly<Record<string, string>> => ({ id: mockRead.id }),
  };
});

jest.mock('#lib/routing', () => ({
  __esModule: true,
  ...jest.requireActual<typeof import('#lib/routing')>('#lib/routing'),
  openExternal: jest.fn(),
}));

/** The article the screen is asked for, set before each render and read back by the mocked route parameters. */
const mockRead: { id: string } = { id: '' };

const open = async (article: Article): Promise<void> => {
  mockRead.id = article.id;
  await renderWithCache(<ArticlePage />);
  await settle();
};

/** The first link of a paragraph of `article`, so it can be pressed by the words it is written on. */
const firstLink = (article: Article): Readonly<{ text: string; url: string }> | null => {
  for (const block of blocksOf(article)) {
    if (block.type !== 'paragraph') {
      continue;
    }
    for (const span of block.spans) {
      if (span.type === 'link') {
        return span;
      }
    }
  }
  return null;
};

/** The same article with every paragraph link sent to `url`: what a body looks like when it points at a chosen page. */
const withLinkTo = (article: Article, url: string): Article => {
  if (article.body.kind !== 'open') {
    throw new Error('l’article n’a pas de corps ouvert');
  }
  return {
    ...article,
    body: {
      kind: 'open',
      blocks: article.body.blocks.map((block) =>
        block.type === 'paragraph'
          ? { ...block, spans: block.spans.map((span) => (span.type === 'link' ? { ...span, url } : span)) }
          : block,
      ),
    },
  };
};

beforeEach(() => {
  jest.mocked(openExternal).mockClear();
  jest.mocked(router.push).mockClear();
  useBookmarks.setState({ kept: [] });
  useConnection.setState({ connection: 'out' });
  // A screen held on a reading that never answers is one test's setting and no other's: left standing, it hands the
  // next screen a service that says nothing and the failure lands on a test that never asked for it.
  jest.restoreAllMocks();
});

describe('ArticlePage', () => {
  it('transmet la photo au lien natif sans ouvrir une seconde modale', async () => {
    useViewingPicture.getState().clear();
    await open(
      await firstArticle(content, 'une photographie', (each) => each.format === 'article' && each.hero !== undefined),
    );
    const button = screen.getAllByRole('button', { name: t('picture.open') }).at(0);
    if (button === undefined) {
      throw new Error('Photographie introuvable');
    }
    await fireEvent(button, 'touchEnd');
    expect(useViewingPicture.getState().picture).not.toBeNull();
    expect(screen.queryByRole('button', { name: t('picture.close') })).toBeNull();
  });

  /**
   * A link that leaves the journal opens its page in the browser the app shows over itself. A link out of the paper
   * once did nothing at all — the screen read only a branch that named an article — and the corpus carries twelve.
   */
  it('ouvre dans le navigateur une page hors du journal', async () => {
    const article = await firstArticle(content, 'un lien', (each) => firstLink(each) !== null);
    const link = firstLink(article);
    if (link === null) {
      throw new Error('lien introuvable');
    }
    await open(article);
    await fireEvent.press(await screen.findByText(link.text));
    await settle();
    expect(jest.mocked(openExternal)).toHaveBeenCalledWith(link.url);
  });

  /**
   * A link that names another article of the journal opens in the reader, not in the browser. The address carries the
   * article's slug, the live feed carries that name, and the reader keeps the stack and its back control.
   */
  it('ouvre dans le lecteur un lien vers un autre article du journal', async () => {
    const article = await firstArticle(content, 'un lien vers un article', (each) => firstLink(each) !== null);
    const link = firstLink(article);
    if (link === null) {
      throw new Error('lien introuvable');
    }
    const [other] = (await everyArticle(content)).filter((each) => each.id !== article.id);
    if (other === undefined) {
      throw new Error('le journal ne sert aucun autre article');
    }
    const slug = ARTICLE_SLUG.parse('un-autre-article-du-journal');
    const named = ARTICLE_SUMMARY.parse({ ...other, slug });
    jest
      .spyOn(content, 'getArticle')
      .mockResolvedValue(withLinkTo(article, `https://www.humanite.fr/politique/sujet/${slug}`));
    jest.spyOn(content, 'getLiveFeed').mockResolvedValue({ items: [named], nextCursor: null });
    await open(article);
    await fireEvent.press(await screen.findByText(link.text));
    await settle();
    expect(jest.mocked(router.push)).toHaveBeenCalledWith(articleHref(named.id));
    expect(jest.mocked(openExternal)).not.toHaveBeenCalled();
  });

  /**
   * A link to the journal that names no article the app can reach opens where it lives: the page still answers, and
   * the reader is not left in front of a link that does nothing.
   */
  it('ouvre dans le navigateur un lien du journal qui ne nomme aucun article', async () => {
    const article = await firstArticle(content, 'un lien du journal', (each) => firstLink(each) !== null);
    const link = firstLink(article);
    if (link === null) {
      throw new Error('lien introuvable');
    }
    const address = 'https://www.humanite.fr/politique/sujet/un-article-que-le-fil-ne-porte-pas';
    jest.spyOn(content, 'getArticle').mockResolvedValue(withLinkTo(article, address));
    jest.spyOn(content, 'getLiveFeed').mockResolvedValue({ items: [], nextCursor: null });
    await open(article);
    await fireEvent.press(await screen.findByText(link.text));
    await settle();
    expect(jest.mocked(openExternal)).toHaveBeenCalledWith(address);
    expect(jest.mocked(router.push)).not.toHaveBeenCalled();
  });

  /**
   * A reader signed in and walled all the same is sent to the article on the site, at the short address the site
   * answers for every piece, where their own connection to the journal is read.
   */
  it('envoie un lecteur connecté que le service mure lire l’article sur humanite.fr', async () => {
    const article = await firstArticle(content, 'un corps retenu', (each) => each.body.kind === 'withheld');
    useConnection.setState({ connection: 'in' });
    await open(article);
    await fireEvent.press(screen.getByRole('button', { name: t('article.withheld.onSite') }));
    expect(jest.mocked(openExternal)).toHaveBeenCalledWith(`https://www.humanite.fr/?p=${article.id}`);
  });

  /**
   * A video is read on the dark page and every other piece on the reader's own, the bar over it included: the dark was
   * laid on the reading alone, and left a white bar over a black page. The headline's ink says which ground it is on —
   * white on the dark one, the paper's red on the light one — and the swatches are read rather than the themes, which a
   * file outside the theme's core may not import.
   */
  it('pose la page d’une vidéo sur le thème sombre, et les autres sur celui du lecteur', async () => {
    const video = await firstArticle(content, 'une vidéo', (each) => each.format === 'video');
    await open(video);
    expect(styleOf(await screen.findByText(video.title))).toMatchObject({ color: PALETTE.white });
    await screen.unmount();
    const written = await firstArticle(content, 'un article', (each) => each.format === 'article');
    await open(written);
    expect(styleOf(await screen.findByText(written.title))).toMatchObject({ color: PALETTE.uiRed });
  });

  /**
   * The ground a video is read on comes with the card that opened it, not with the article. What an item is — a video,
   * a column, a piece of running coverage — is a field of every summary, so the app holds it before it has asked the
   * service anything. Read from the article alone, the page opened white and turned black under the reader when the
   * body landed: measured on the phone on 25/09/2026, 850 ms of a video read on the wrong ground, its head, its
   * standfirst and its signature already printed on it.
   */
  it('pose une vidéo sur le thème sombre dès l’ouverture, avant que le journal ait répondu', async () => {
    const video = await firstArticle(content, 'une vidéo', (each) => each.format === 'video');
    useBookmarks.setState({ kept: [video] });
    jest.spyOn(content, 'getArticle').mockReturnValue(new Promise<Article>(() => undefined));
    await open(video);
    expect(styleOf(await screen.findByText(video.title))).toMatchObject({ color: PALETTE.white });
  });

  /** The mark keeps what the shelf will show — the article's card, read off the article the screen opened. */
  it('garde l’article ouvert depuis sa barre, tel que sa carte le montre', async () => {
    const [article] = await everyArticle(content);
    if (article === undefined) {
      throw new Error('le journal ne sert aucun article : le test ne vérifierait rien');
    }
    await open(await content.getArticle(article.id));
    await fireEvent.press(await screen.findByLabelText(t('bookmark.add')));
    expect(useBookmarks.getState().kept).toEqual([article]);
  });
});
