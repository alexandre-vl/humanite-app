import type { Article, ArticleId } from '@huma/contracts';
import { blocksOf, ContentApiError } from '@huma/contracts';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { PALETTE } from '@huma/design-tokens';
import { content } from '#api';
import { t } from '#i18n';
import { useViewingPicture } from '#features/view-picture';
import { useBookmarks } from '#features/bookmark';
import { useConnection } from '#features/sign-in';
import { linkedHref, openExternal, openPage } from '#lib/routing';
import { everyArticle, firstArticle, renderWithCache, settle, styleOf } from '#lib/testing';
import { ArticlePage, LinkedArticlePage } from './article-page';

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
    router: { back: jest.fn(), push: jest.fn(), replace: jest.fn(), canGoBack: jest.fn(() => true) },
    useLocalSearchParams: (): Readonly<Record<string, string>> => ({ id: mockRead.id, address: mockRead.address }),
  };
});

jest.mock('#lib/routing', () => ({
  __esModule: true,
  ...jest.requireActual<typeof import('#lib/routing')>('#lib/routing'),
  openExternal: jest.fn(),
  openPage: jest.fn(),
}));

/** What the screen is asked for, set before each render and read back by the mocked route parameters. */
const mockRead: { id: string; address: string } = { id: '', address: '' };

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
  jest.mocked(openPage).mockClear();
  jest.mocked(router.push).mockClear();
  jest.mocked(router.back).mockClear();
  jest.mocked(router.replace).mockClear();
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
   * A link that leaves the journal is handed on as a page, for the routing to open where pages of its kind open. A link
   * out of the paper once did nothing at all — the screen read only a branch that named an article — and the corpus
   * carries twelve.
   */
  it('ouvre comme une page un lien hors du journal', async () => {
    const article = await firstArticle(content, 'un lien', (each) => firstLink(each) !== null);
    const link = firstLink(article);
    if (link === null) {
      throw new Error('lien introuvable');
    }
    const asked = jest.spyOn(content, 'findArticle');
    await open(article);
    await fireEvent.press(await screen.findByText(link.text));
    await settle();
    expect(jest.mocked(openPage)).toHaveBeenCalledWith(link.url);
    expect(asked).not.toHaveBeenCalled();
  });

  /**
   * A link that names a page of the journal nobody has spoken for yet opens the screen that stands in for its article
   * at the touch, before the service has been asked anything: the reader is never left in front of a link that
   * seems to do nothing while the service answers.
   */
  it('ouvre au toucher l’écran de l’article d’un lien du journal, avant toute réponse du service', async () => {
    const article = await firstArticle(content, 'un lien vers un article', (each) => firstLink(each) !== null);
    const link = firstLink(article);
    if (link === null) {
      throw new Error('lien introuvable');
    }
    const address = 'http://www.humanite.fr/politique/sujet/un-article-d-il-y-a-dix-ans';
    jest.spyOn(content, 'getArticle').mockResolvedValue(withLinkTo(article, address));
    const asked = jest.spyOn(content, 'findArticle');
    await open(article);
    await fireEvent.press(await screen.findByText(link.text));
    expect(jest.mocked(router.push)).toHaveBeenCalledWith(
      linkedHref('https://www.humanite.fr/politique/sujet/un-article-d-il-y-a-dix-ans'),
    );
    expect(asked).not.toHaveBeenCalled();
    expect(jest.mocked(openPage)).not.toHaveBeenCalled();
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

describe('LinkedArticlePage', () => {
  const PAGE = 'https://www.humanite.fr/politique/sujet/un-article-d-il-y-a-dix-ans';

  const openLink = async (address: string = PAGE): Promise<void> => {
    mockRead.address = address;
    await renderWithCache(<LinkedArticlePage />);
  };

  /** The article the service will name behind the page, and read like any other. */
  const named = async (): Promise<Article> =>
    firstArticle(content, 'un article ouvert', (each) => each.format === 'article' && each.body.kind === 'open');

  /** The site's answer, held until the test gives it, so what stands before it can be looked at. */
  const heldAnswer = (): Readonly<{ give: (id: ArticleId | null) => void }> => {
    let give: (id: ArticleId | null) => void = () => undefined;
    jest.spyOn(content, 'findArticle').mockReturnValue(
      new Promise((resolve) => {
        give = resolve;
      }),
    );
    return {
      give: (id) => {
        give(id);
      },
    };
  };

  it('tient la place de l’article pendant que le service répond, puis le lit au même endroit', async () => {
    const article = await named();
    const site = heldAnswer();
    await openLink();
    await settle();
    expect(screen.queryByText(article.title)).toBeNull();
    expect(screen.queryByText(t('failure.offline.title'))).toBeNull();
    site.give(article.id);
    expect(await screen.findByText(article.title)).toBeOnTheScreen();
    expect(jest.mocked(router.push)).not.toHaveBeenCalled();
    expect(jest.mocked(router.back)).not.toHaveBeenCalled();
  });

  /** A page that carries no article lives on the site: it is opened there, and the screen goes back under it. */
  it('ouvre sur le site une page qui ne porte aucun article, et revient en arrière', async () => {
    const read = jest.spyOn(content, 'getArticle');
    jest.spyOn(content, 'findArticle').mockResolvedValue(null);
    await openLink();
    await settle();
    expect(jest.mocked(openPage)).toHaveBeenCalledWith(PAGE);
    expect(jest.mocked(router.back)).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(t('failure.not-found.title'))).toBeNull();
    expect(read).not.toHaveBeenCalled();
  });

  it('revient à la une quand l’app s’est ouverte sur ce lien', async () => {
    jest.mocked(router.canGoBack).mockReturnValueOnce(false);
    jest.spyOn(content, 'findArticle').mockResolvedValue(null);
    await openLink();
    await settle();
    expect(jest.mocked(router.replace)).toHaveBeenCalledWith('/');
  });

  /** Sent out offline, the reader would land on a browser that cannot reach the site any more than the app can. */
  it('dit à sa place que le service ne répond pas, avec un nouvel essai, sans quitter l’app', async () => {
    const article = await named();
    const asked = jest
      .spyOn(content, 'findArticle')
      .mockRejectedValueOnce(new ContentApiError('offline', 'le service n’a pas été atteint'))
      .mockResolvedValue(article.id);
    await openLink();
    await settle();
    expect(await screen.findByText(t('failure.offline.title'))).toBeOnTheScreen();
    expect(jest.mocked(openPage)).not.toHaveBeenCalled();
    expect(jest.mocked(router.back)).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: t('action.retry') }));
    expect(await screen.findByText(article.title)).toBeOnTheScreen();
    expect(asked).toHaveBeenCalledTimes(2);
  });

  it('ne fait plus rien d’une réponse arrivée après que le lecteur est reparti', async () => {
    const site = heldAnswer();
    await openLink();
    await settle();
    await screen.unmount();
    site.give(null);
    await settle();
    expect(jest.mocked(openPage)).not.toHaveBeenCalled();
    expect(jest.mocked(router.back)).not.toHaveBeenCalled();
  });

  it('envoie un lecteur connecté que le service mure lire la page même du lien', async () => {
    const article = await firstArticle(content, 'un corps retenu', (each) => each.body.kind === 'withheld');
    useConnection.setState({ connection: 'in' });
    jest.spyOn(content, 'findArticle').mockResolvedValue(article.id);
    await openLink();
    await settle();
    await fireEvent.press(await screen.findByRole('button', { name: t('article.withheld.onSite') }));
    expect(jest.mocked(openExternal)).toHaveBeenCalledWith(PAGE);
  });
});
