import type { ArticleSummary } from '@huma/contracts';
import { ARTICLE_ID } from '@huma/contracts';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { content } from '#api';
import { articleOnSite } from '#config';
import { t } from '#i18n';
import { shareLink } from '#primitives/share-sheet';
import { ShareArticle } from './share-article';

// The sheet is the platform's, and the bench has no phone to open it on: what the screen asks of it is what is read.
jest.mock('#primitives/share-sheet', () => ({ __esModule: true, shareLink: jest.fn() }));

/** The number the journal filed a piece under, in the grammar its service answers. */
const FILED = ARTICLE_ID.parse('3861029');

const anArticle = async (): Promise<ArticleSummary> => {
  const [first] = (await content.getFeed({})).items;
  if (first === undefined) {
    throw new Error('le journal ne sert aucun article : le test ne vérifierait rien');
  }
  return first;
};

beforeEach(() => {
  jest.mocked(shareLink).mockClear();
});

describe('ShareArticle', () => {
  it('confie au téléphone le titre de l’article et sa page sur humanite.fr', async () => {
    const summary = { ...(await anArticle()), id: FILED };
    await render(<ShareArticle summary={summary} />);
    await fireEvent.press(screen.getByLabelText(t('share.article')));
    expect(shareLink).toHaveBeenCalledWith({ title: summary.title, url: articleOnSite(FILED) }, t('share.article'));
  });

  /** A reader without a subscription is sent the site's page, where the wall stands for them as it stands for anyone. */
  it('partage un article réservé aux abonnés comme les autres', async () => {
    const summary = { ...(await anArticle()), id: FILED, access: 'premium' as const };
    await render(<ShareArticle summary={summary} />);
    expect(screen.getByLabelText(t('share.article'))).toBeTruthy();
  });

  /** The corpus was filed nowhere: a link to one of its pieces would land on the front of a site that never printed it. */
  it('ne propose rien pour un article que le journal n’a pas classé', async () => {
    await render(<ShareArticle summary={await anArticle()} />);
    expect(screen.queryByLabelText(t('share.article'))).toBeNull();
  });
});
