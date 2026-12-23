import { ARTICLE_ID, JOURNAL_PAGE } from '@huma/contracts';
import type { ArticleId } from '@huma/contracts';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, router } from 'expo-router';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { TopBar } from '#components/top-bar';
import type { ArticleReading, FigureLinkProps } from '#entities/article';
import {
  ArticleReader,
  FigureLinkContext,
  articleQuery,
  idleArticleQuery,
  linkDestinationOf,
  linkedArticleQuery,
  readsDark,
  stateOf,
  useReadSummary,
} from '#entities/article';
import { BookmarkToggle, useBookmarks } from '#features/bookmark';
import { ListenArticle, ListeningCapsule, PLAYER_RIDES_THE_TAB_BAR } from '#features/listen';
import { useReaderSession } from '#features/sign-in';
import { useViewingPicture } from '#features/view-picture';
import { articleOnSite } from '#config';
import { t } from '#i18n';
import {
  articleHref,
  linkedHref,
  openExternal,
  openPage,
  PICTURE_HREF,
  SIGN_IN_HREF,
  useRouteParams,
} from '#lib/routing';
import { createStyles } from '#lib/styles';
import { Box } from '#primitives/box';
import { Pressable } from '#primitives/pressable';
import { Surface } from '#primitives/surface';
import { ThemeScope } from '#primitives/theme';
import { ShareArticle } from './share-article';

// Clipping keeps the view from being flattened away, so iOS zooms into it and not into the picture inside.
const useZoomSourceStyles = createStyles(() => ({ source: { overflow: 'hidden' } }));

/**
 * What iOS zooms the picture out of and back into. While the zoom reshapes the screen into the photograph, it fills
 * the shape with the source's own ground; the picture's is the grey it stands on while loading, and a band of it ran
 * under the photograph on every close. This view paints nothing, so the viewer fades out over the article instead.
 */
function ZoomSource({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  const styles = useZoomSourceStyles();
  return <Box style={styles.source}>{children}</Box>;
}

function pictureLink({ figure, children }: FigureLinkProps): ReactNode {
  return (
    <Link
      href={PICTURE_HREF}
      asChild
      onPress={() => {
        useViewingPicture.getState().open(figure);
      }}
    >
      <Pressable role="button" label={t('picture.open')}>
        <Link.AppleZoom>
          <ZoomSource>{children}</ZoomSource>
        </Link.AppleZoom>
      </Pressable>
    </Link>
  );
}

type ArticleScreenProps = Readonly<{
  /** The reading of the article, by its id or by the page a link names: the screen and the reader share it. */
  reading: ArticleReading;
  /** The article's id when it is known before it is read — a card carried it — and `null` when a link names a page. */
  id: ArticleId | null;
  /** The article's page on the journal's site, where a signed-in reader is sent when the service walls it for them. */
  site: string;
}>;

/**
 * One article, read whole, full screen.
 *
 * The route is pushed at the root of the stack rather than inside the tabs, so reading covers the tab bar — which is
 * what the current app does, and what the reference calls for: `Article — plein écran, retour ‹, sans barre du bas`.
 * The bar across the top carries the way back and no name: an article's own headline is already the first thing
 * under it, and repeating it in a bar would say it twice.
 *
 * Keeping the article is offered from that same bar, opposite the chevron. The screen this copies puts the mark in
 * the flow of the text, where it scrolls out of reach of a reader who has read down to the end and decided: the two
 * things one does to an article one is reading — leave it, keep it — belong together and stay. The mark appears with
 * the article, which is what it keeps: the reader below asks for it, and this screen reads the same answer.
 *
 * A link inside the body goes where `linkDestinationOf` says, decided at the touch: an article the app knows of opens
 * as a card opens it, a page of the journal nobody has named the piece of yet opens the screen that stands in for it
 * while the service names it, and anything else opens where it lives (`openPage`) — another site in the browser the app
 * shows over itself, a page of the journal in the reader's own, where their connection to the journal is read. The
 * screen is where that is decided: the article knows it is sending a reader somewhere, never where.
 *
 * A video is read on the dark page, from the status bar down, whatever the reader's theme: the ground belongs to what
 * is read, as the current app prints its videos. The whole screen is scoped — its bar and the inset over it included —
 * where only the reading was, which left a white bar over a black page. The scope stands whether or not it names a
 * theme, so the screen is not built again when the article arrives and turns out to be a film.
 *
 * Which theme it names is read from everything the app holds and not from the article alone. What an item is comes
 * with the card the reader touched — the format is a field of a summary — so the page can open dark. Read from the
 * article, it could only turn dark once the service had answered: measured on the phone on 25/09/2026, a video opened
 * white, was read on white for 850 ms with its head, its standfirst and its signature already printed, and went black
 * under the reader at the moment its body landed.
 */
function ArticleScreen({ reading, id, site }: ArticleScreenProps): ReactNode {
  const article = useQuery(reading).data;
  // Everything the app already holds of this article, from either place it could be holding it: a list it has read,
  // or the reader's own shelf. Both answer a summary, which is an article without its body, so either lets the head
  // of the page be drawn before the service has said anything. A link opened from outside reaches neither, and the
  // screen stands in for the whole of itself, as it did before.
  const read = useReadSummary(id);
  const kept = useBookmarks((state) => state.kept.find((each) => each.id === id) ?? null);
  const known = article ?? read ?? kept;
  // A wall offers the way back in only when there is one to offer: a build given the journal's key, and a reader not
  // already signed in — for whom a wall is the journal withholding this piece, and not a connection to open. That
  // reader is offered the site instead, where their own connection to the journal is read and not the app's.
  const { offered, connection } = useReaderSession();
  // How tall the player floating over the foot of the page stands, measured by the player and nothing while it is not
  // there: the reading makes room under its last line for exactly that, so the end of an article can be read.
  const [foot, setFoot] = useState(0);
  const cache = useQueryClient();
  const follow = (url: string): void => {
    const destination = linkDestinationOf(cache, url);
    switch (destination.kind) {
      case 'article':
        router.push(articleHref(destination.id));
        return;
      case 'linked':
        router.push(linkedHref(destination.page));
        return;
      case 'page':
        openPage(destination.address);
        return;
    }
  };
  return (
    <ThemeScope name={known !== null && readsDark(known.format) ? 'dark' : null} screen>
      <Surface>
        <TopBar
          onBack={() => {
            router.back();
          }}
          // Drawn from whatever is known rather than from the article alone: the mark used to be missing from the
          // bar and to appear in it a moment later, on a page whose headline was already there to be kept.
          action={known === null ? null : <BookmarkToggle summary={known} />}
          // Handing the article on stands beside keeping it, from the same moment: what is shared is its headline and
          // its page on the site, both known before the body is.
          secondAction={known === null ? null : <ShareArticle summary={known} />}
        />
        <FigureLinkContext value={pictureLink}>
          <ArticleReader
            reading={reading}
            // The journal hands its recordings to its subscribers alone, so nobody else is offered one (ADR-0044).
            audio={article !== undefined && connection === 'in' ? <ListenArticle article={article} /> : null}
            known={read ?? kept}
            onFollow={follow}
            onSignIn={
              offered && connection === 'out'
                ? () => {
                    router.push(SIGN_IN_HREF);
                  }
                : null
            }
            onReadOnSite={
              connection === 'in'
                ? () => {
                    openExternal(site);
                  }
                : null
            }
            foot={foot}
          />
        </FigureLinkContext>
        {/* The article covers the tab bar, and the player the bar carries with it: it floats where the bar was. */}
        {PLAYER_RIDES_THE_TAB_BAR ? <ListeningCapsule onFoot={setFoot} /> : null}
      </Surface>
    </ThemeScope>
  );
}

/**
 * The article a card was touched for, by the id the card carried.
 *
 * The parameter is parsed rather than read: an `ArticleId` is a branded string only the contract's parser mints, so a
 * link whose value is not shaped like one never reaches the content, and one that is shaped like one but names no
 * article comes back as the failure that says so, with nothing to try again: asking twice would not make it one.
 */
export function ArticlePage(): ReactNode {
  const id = useRouteParams((raw) => ARTICLE_ID.parse(raw['id']));
  return <ArticleScreen reading={articleQuery(id)} id={id} site={articleOnSite(id)} />;
}

/** Back where the reader came from, or to the front for a screen the app was opened on. */
const leave = (): void => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
};

/**
 * The article a link inside another one points at, by the page of the journal it names (ADR-0046).
 *
 * It is pushed at the touch, before anyone knows which piece the page carries, and stands in for the article the way
 * an article reached by a link always has — the ghost of a whole page under the bar — while the service names the
 * piece, then reads it. Both are the one reading, so a reader sees a single wait, and a failure is said in place,
 * in the words any reading uses and with another try where one could answer, rather than the reader sent out of the
 * app to a site that cannot be reached either. Going back leaves the reading behind: nothing is pushed once it lands.
 *
 * A page that carries no article the app can read lives on the site, and is opened there, in the reader's own browser,
 * as a page of the journal always is (`openPage`); the screen goes back under it, standing in until it is gone, so the
 * reader is never shown a failure for a page they are being taken to. The parameter is parsed as a page of the
 * journal, so a link from outside the app opens no other site through this screen.
 */
export function LinkedArticlePage(): ReactNode {
  const page = useRouteParams((raw) => JOURNAL_PAGE.parse(raw['address']));
  const reading = linkedArticleQuery(page);
  const { status, error } = useQuery(reading);
  const state = stateOf(status, error);
  const elsewhere = state.kind === 'failed' && state.failure === 'not-found';
  useEffect(() => {
    if (elsewhere) {
      openPage(page);
      leave();
    }
  }, [elsewhere, page]);
  return <ArticleScreen reading={elsewhere ? idleArticleQuery : reading} id={null} site={page} />;
}
