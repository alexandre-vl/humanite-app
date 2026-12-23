import { z } from 'zod';
import type { Article, ArticleSummary } from './article.ts';
import type { Section } from './content.ts';
import type { ArticleId, SectionId } from './ids.ts';
import type { IssueSummary } from './issue.ts';
import type { Page } from './page.ts';
import type { Recording } from './recording.ts';

/**
 * Which page of a list a query asks for: the cursor an earlier page handed back, or none for the first.
 *
 * It names no size. The source decides how much a page holds — the journal's service answers twenty items a page,
 * whatever it is asked — and a size only one source could honour is a size the other would silently ignore.
 */
export type PageQuery = Readonly<{ cursor?: string }>;

/** A page of the front, or of one section's own list when a section is named. */
export type FeedQuery = PageQuery & Readonly<{ section?: SectionId }>;

/**
 * What a reader asks a search: their words with the blank at either end gone, and never nothing. It is read once, where
 * the words were typed, so a source takes the question as it comes and no two sources trim it their own way.
 */
export const QUESTION = z.string().trim().min(1).brand('Question');
export type Question = z.infer<typeof QUESTION>;

/** A page of the articles a question reaches. */
export type SearchQuery = PageQuery & Readonly<{ text: Question }>;

/**
 * The read surface of the content, which every source serves and the app reads: what both the mock and the journal's
 * service can answer, and nothing only one of them could.
 *
 * `getFeed` with no section is the front, in the order its desk laid it out; with one, that section's own list, the
 * newest first. `getLiveFeed` is everything the journal files, whatever its section, the newest first and as far back
 * as a reader goes. `getArticle` names one piece and fails when it is not there — asking for it is opening it.
 *
 * Nothing here reads several pieces by id, since nothing that asked for it needs it: what a reader keeps is kept with
 * its summary, and what a body points at comes written into the body.
 *
 * `findArticle` names the piece a page of the journal's site carries, or `null` when the page carries none the source
 * knows of. A body points at the journal's pages by their address, and no list holds every piece an address can name:
 * the service does, and says which piece an address leads to. A source without a site — the corpus — knows no page, and
 * answers `null`; asking is never opening, and a page the source cannot place is still a page.
 *
 * `getRecording` is where the journal's recording of a piece is, asked when the reader wants to hear it and not before:
 * the piece itself says whether there is one, and the journal keeps the address of it for its subscribers — `refused`
 * is the answer to anyone else. It fails as `not-found` where there is none, as it does for every piece of the corpus.
 *
 * `getIssues` answers with every numéro at once: a day's paper is a closed thing of a few dozen pieces, and the
 * newsstand stands them in a row. It takes no cursor, because it has no next page — that is what tells a numéro from
 * a feed. A source may have no shelf at all — the journal sells its numéros as the pages of a kiosk of its own, which
 * hold no list of pieces — and then it has no such method, and the app no newsstand.
 */
export type ContentApi = Readonly<{
  getSections: () => Promise<readonly Section[]>;
  getFeed: (query: FeedQuery) => Promise<Page<ArticleSummary>>;
  getLiveFeed: (query: PageQuery) => Promise<Page<ArticleSummary>>;
  getArticle: (id: ArticleId) => Promise<Article>;
  findArticle: (page: string) => Promise<ArticleId | null>;
  getRecording: (id: ArticleId) => Promise<Recording>;
  getIssues?: () => Promise<readonly IssueSummary[]>;
  search: (query: SearchQuery) => Promise<Page<ArticleSummary>>;
}>;

/**
 * Why a content read failed, as the one word a screen branches on. Each names a cause, not a symptom, because what a
 * reader is told and whether asking again can help both follow from the cause:
 *
 * - `not-found` — the source has no such piece, and asking again will not give it one;
 * - `refused` — the source will not serve this reader what was asked, and asking again as the same reader changes
 *   nothing;
 * - `expired` — the source refused a reading carried under a connection it no longer honours: the reader was signed
 *   in, is not any more, and asking again changes nothing until they sign in again. It is told apart from `refused`
 *   because the two are opposite situations wearing the same status — one reader is being told the thing is not
 *   theirs, the other that it is theirs and the app forgot how to prove it, and only the second is mended by the
 *   reader doing something;
 * - `offline` — the request never reached the source;
 * - `timeout` — the source did not answer within the time a read is given;
 * - `unavailable` — the source answered that it cannot serve now, or its answer was cut off on the way;
 * - `malformed` — the source answered something no reading can make an answer of.
 */
export const CONTENT_ERROR_CODE = z.enum([
  'not-found',
  'refused',
  'expired',
  'offline',
  'timeout',
  'unavailable',
  'malformed',
]);
export type ContentErrorCode = z.infer<typeof CONTENT_ERROR_CODE>;

/** An error the content api raises, tagged with a code the caller can branch on. */
export class ContentApiError extends Error {
  readonly code: ContentErrorCode;

  constructor(code: ContentErrorCode, message: string) {
    super(message);
    this.name = 'ContentApiError';
    this.code = code;
  }
}
