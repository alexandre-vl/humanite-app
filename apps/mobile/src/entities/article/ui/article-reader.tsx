import type { Article, ArticleSummary } from '@huma/contracts';
import { SIZES, SPACING } from '@huma/design-tokens';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Button } from '#components/button';
import { t } from '#i18n';
import { createStyles } from '#lib/styles';
import { Box } from '#primitives/box';
import { Scroll } from '#primitives/scroll';
import { Text } from '#primitives/text';
import type { ArticleReading } from '../api/queries';
import { signatureOf } from '../model/byline';
import { formatWord } from '../model/format';
import { stateOf } from '../model/paged-feed';
import { ArticleBody } from './article-body';
import { ArticleLead, ArticleTitle } from './article-lead';
import { ArticleStandIn } from './article-stand-in';
import { FeedStandIn } from './feed-stand-in';
import { ProseStandIn } from './prose-stand-in';

export type ArticleReaderProps = Readonly<{
  /**
   * The reading of the article: by its id for a card touched, by the page a link names for a link (ADR-0046). The
   * screen composes it, and reads the same one for what it does with the article itself.
   */
  reading: ArticleReading;
  audio?: ReactNode;
  /**
   * What the app already knew of this article when the screen opened, or nothing when it knew none of it.
   *
   * A reader reaches an article by touching a card, and that card was drawn from a summary that holds every field of
   * the article but its body. Handed in, it lets the head be drawn at once — the real title, the real standfirst,
   * the real signature, the real picture — with only the body waiting on the service. Handed nothing, as a link
   * opened from outside hands nothing, the screen stands in for the whole of itself as it always did.
   *
   * The screen finds it, not this: what the app has read is a thing of the app's cache and of a shelf the reader
   * keeps, neither of which an article knows about.
   */
  known: ArticleSummary | null;
  /** The address of a link the reader pressed, or of a film: a page of the web, for the screen to open. */
  onFollow: (url: string) => void;
  /**
   * Where a subscriber signs in, or `null` when there is nobody to sign in — a build with no way to open a
   * connection, or a reader already signed in, for whom a wall means the journal withheld this from them too.
   *
   * The screen decides it. This reading knows a body was kept back; only the screen knows whether the app has a
   * connection to offer, which is a thing of the app and not of the article.
   */
  onSignIn: (() => void) | null;
  /**
   * Where a signed-in reader reads this on the journal's site, or `null` when nobody is signed in.
   *
   * A wall in front of a signed-in reader is the service of the app keeping the body back from their account, and
   * that is not always the account's doing: on 20/11/2026 a subscriber read on humanite.fr an article the service
   * walled for them, in this app as in the journal's own. The screen decides it, as it decides `onSignIn`.
   */
  onReadOnSite: (() => void) | null;
  /**
   * How tall the player floating over the foot of the screen stands, so the last line of the article can be scrolled
   * clear of it; none when no player floats there. The screen measures it: the reading only makes room.
   */
  foot?: number | undefined;
}>;

/** The two ways past a wall, one per reader: signing in for one who is out, the site for one who is in. */
type WallProps = Readonly<{
  onSignIn: (() => void) | null;
  onReadOnSite: (() => void) | null;
}>;

/** What is drawn under the head: the article when it is here, and nothing — a ghost of its prose — while it is not. */
type UnderProps = Readonly<{
  article: Article | null;
  onFollow: (url: string) => void;
}> &
  WallProps;

type PageProps = Readonly<{
  summary: ArticleSummary;
  onFollow: (url: string) => void;
  foot: number | undefined;
  children: ReactNode;
}>;

const useStyles = createStyles((theme) => ({
  page: { backgroundColor: theme.background },
  // One measure down the page, and one gap between everything on it: the head, the picture, every paragraph and
  // every crosshead are all things read in a row, and a gap that changed between them would be saying they are not.
  column: { gap: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.xxxl },
  away: { paddingTop: SPACING.lg },
  rule: { height: SIZES.stroke, marginHorizontal: SPACING.lg, backgroundColor: theme.rule },
  // Flat, level and as wide as the column: the words under a headline, not a slip of paper laid over the page. It was
  // the tilted sheet of a support callout, drawn for one rare appeal inside a body; on a paper that keeps four bodies
  // in five back, it ended nearly every article, and a sheet turned by a degree and a half read as a fault of the page.
  wall: {
    gap: SPACING.sm,
    marginHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: SIZES.stroke,
    borderColor: theme.primary,
  },
}));

/**
 * Where a body the source keeps back would run: the paper's own words for why the rest is not there, and where a
 * subscription is taken. Nothing of the body is shown, the source having said this reader may not have it.
 *
 * The place a subscription is bought is named and not linked. A reader's app may not send its reader to a purchase —
 * the App Store's rule 3.1.1(a), Google Play's payments policy — and the journal's site is where its subscriptions
 * are sold; so that line says where, in words, and nothing on it answers a press.
 *
 * Signing in is the other thing, and is not a purchase: a subscriber who has already paid is being asked to prove it,
 * which is the one thing they can do here and the one place they are most likely to want to. Leaving it out sent them
 * looking through the account screen for a way back to the article they were reading, and told them meanwhile to go
 * and buy what they had bought.
 *
 * A reader already signed in is told so, and sent to read the article on the site, not told where to subscribe: the
 * service had walled a subscriber who read the same piece on humanite.fr, and the wall told them to go and buy what
 * they had bought. The button opens the article and not an offer, and only for a reader with an account; the line
 * naming where a subscription is taken is left out beside it, so that nothing on the wall reads as a way to buy.
 */
function Wall({ onSignIn, onReadOnSite }: WallProps): ReactNode {
  const styles = useStyles();
  return (
    <Box style={styles.wall}>
      <Text variant="title" heading>
        {t('article.withheld.title')}
      </Text>
      <Text variant="prose">{t(onReadOnSite === null ? 'article.withheld.message' : 'article.withheld.signedIn')}</Text>
      {onSignIn === null ? null : <Button label={t('article.withheld.signIn')} onPress={onSignIn} />}
      {onReadOnSite === null ? (
        <Text variant="caption">{t('article.withheld.where')}</Text>
      ) : (
        <Button label={t('article.withheld.onSite')} onPress={onReadOnSite} />
      )}
    </Box>
  );
}

/**
 * The article as it is read: one page, one ground, from the head of the piece down to its last paragraph.
 *
 * It was two — a coloured band carrying the headline, and under it a white sheet with its top-left corner turned by
 * forty-eight points. Neither half survives inspection. Of the six papers worth copying, none prints an article body
 * on a card: the Guardian, the BBC and Le Monde all draw a front and an article on one ground and separate things
 * with a hairline, and the only rounded-top surfaces in any of their stylesheets are modals and share sheets — Le
 * Figaro's own CSS gives that radius to `.fig-share-tools` and to a tooltip turned into a bottom modal. On a phone
 * the turned corner is a promise that the thing can be swiped away, which an article cannot keep.
 *
 * The dark theme had already said as much by accident: there its ground and its sheet take the same value, the sheet
 * stops showing, and the page runs edge to edge — which is what every article does now.
 *
 * The head is closed by what follows it: a body by a hairline, a wall by its own rule in the paper's red. The hairline
 * used to close the head whatever came next, and on the four articles in five whose body is kept back the phone drew
 * two rules one gap apart — grey, then red — where one says the same.
 */
function Page({ summary, onFollow, foot, children }: PageProps): ReactNode {
  const styles = useStyles();
  return (
    <Scroll axis="vertical" style={styles.page} contentStyle={styles.column} foot={foot}>
      <ArticleTitle title={summary.title} word={formatWord(summary.format)} />
      <ArticleLead article={summary} byline={signatureOf(summary)} onFollow={onFollow} />
      {children}
    </Scroll>
  );
}

/**
 * What goes under the head: a ghost of the prose while the article is on its way, the prose itself when it lands, and
 * the wall where the body is kept back.
 *
 * It is a branch inside the page rather than a page of its own, and that is the whole point. Drawn as two pages — one
 * for the wait, one for the reading — React saw two different things in the same place and took the first down to put
 * the second up, picture included: measured on the phone on 24/09/2026, the head's photograph left the screen for one
 * frame, 400 ms after the page had settled, and came back identical. One page whose children change keeps the view
 * that holds the picture, and the reader sees the body arrive under a head that never moved.
 */
function Under({ article, onFollow, onSignIn, onReadOnSite }: UnderProps): ReactNode {
  const styles = useStyles();
  if (article === null) {
    return (
      <>
        <Box style={styles.rule} />
        <ProseStandIn />
      </>
    );
  }
  return article.body.kind === 'open' ? (
    <>
      <Box style={styles.rule} />
      <ArticleBody article={article} blocks={article.body.blocks} onFollow={onFollow} />
    </>
  ) : (
    <Wall onSignIn={onSignIn} onReadOnSite={onReadOnSite} />
  );
}

/**
 * One article, read whole, in one reading: what its body points at comes written into it. The ground it is read on is
 * the screen's to choose — a video's page is dark from its status bar down — and not the reading's.
 */
export function ArticleReader({
  reading,
  known,
  onFollow,
  onSignIn,
  onReadOnSite,
  audio,
  foot,
}: ArticleReaderProps): ReactNode {
  const styles = useStyles();
  const { data: article, status, error, refetch } = useQuery(reading);
  if (article === undefined) {
    const state = stateOf(status, error);
    // A source that will not serve this reader the article at all puts up the same wall as one that keeps its body
    // back: the wall stands in its place, rather than a failure offered a try that cannot pass.
    if (state.kind === 'failed' && state.failure === 'refused') {
      return (
        <Box style={styles.away}>
          <Wall onSignIn={onSignIn} onReadOnSite={onReadOnSite} />
        </Box>
      );
    }
    // The article is on its way and the app already knew its head: the page opens on the real thing, and only what
    // is under the hairline is a ghost. A failure is not drawn this way — a head over a stand-in would say the rest
    // is coming, and it is not.
    if (state.kind !== 'pending' || known === null) {
      return (
        <FeedStandIn
          state={state}
          onRetry={() => {
            void refetch();
          }}
          awaited={<ArticleStandIn />}
        />
      );
    }
  }
  // One page, whichever of the two the app is holding. The head is the same either way — a summary carries the
  // title, the standfirst and the picture, and the article adds nothing to them — so the page a reader opens is the
  // page they keep, and nothing in it is built a second time when the body arrives.
  const head = article ?? known;
  return head === null ? null : (
    <Page summary={head} onFollow={onFollow} foot={foot}>
      {audio}
      <Under article={article ?? null} onFollow={onFollow} onSignIn={onSignIn} onReadOnSite={onReadOnSite} />
    </Page>
  );
}
