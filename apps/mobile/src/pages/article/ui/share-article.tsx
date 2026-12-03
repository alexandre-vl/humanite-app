import type { ArticleSummary } from '@huma/contracts';
import { FILED_ID } from '@huma/contracts';
import type { ReactNode } from 'react';
import { TopBarButton } from '#components/top-bar';
import { articleOnSite } from '#config';
import { t } from '#i18n';
import { shareLink } from '#primitives/share-sheet';

export type ShareArticleProps = Readonly<{ summary: ArticleSummary }>;

/**
 * Hands the article on: its headline and its page on humanite.fr, through the phone's own share sheet.
 *
 * What is sent is the page on the open web and never anything the app read: the person it reaches may have no app and
 * no subscription, and the site is where either is answered. So an article walled to subscribers is shared like any
 * other: the wall stands on the site, for whoever opens the link there.
 *
 * The page is named by the short address the site answers for every piece the journal filed, which it redirects to the
 * article itself. An article of the corpus was filed nowhere and has no page to hand on: a link to one would land on
 * the front of a site that never printed it, so the control is not drawn at all.
 *
 * It lives with the one screen that offers it. Another screen sharing an article — a card held down in a list, the
 * player — would make it a feature, and that is where it would move.
 */
export function ShareArticle({ summary }: ShareArticleProps): ReactNode {
  if (!FILED_ID.safeParse(summary.id).success) {
    return null;
  }
  return (
    <TopBarButton
      icon="share"
      label={t('share.article')}
      onPress={() => {
        shareLink({ title: summary.title, url: articleOnSite(summary.id) }, t('share.article'));
      }}
    />
  );
}
