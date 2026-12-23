import type { ArticleSummary, Instant, Page } from '@huma/contracts';
import { useInfiniteQuery } from '@tanstack/react-query';
import { onceEach } from '#lib/once';
import { wireQuery } from '../api/queries';
import type { ReadFeed } from './paged-feed';
import { footOf, stateOf, useReadAgain } from './paged-feed';

/**
 * The articles of every page read so far, each once, newest first.
 *
 * Once, because the wire is paged by number: an article filed between two readings pushes the one at the foot of a page
 * to the head of the next. Newest first, because that is the whole claim this screen makes: the paper in the order the
 * newsroom filed it, with nothing standing above something filed after it.
 */
const inOrder = (items: readonly ArticleSummary[]): readonly ArticleSummary[] =>
  // A copy is sorted: a run in which nothing came twice is the one read from the cache, which a sort would reorder.
  [...onceEach(items, (item) => item.id)].sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));

/**
 * The instant at and above which the run is whole: that of the last item of the last page read, or nothing when no
 * page is left — everything read is then all there is to read.
 */
const floorOf = (pages: readonly Page<ArticleSummary>[]): Instant | null => {
  const last = pages.at(-1);
  const whole = (last?.nextCursor ?? null) === null;
  return whole ? null : (last?.items.at(-1)?.publishedAt ?? null);
};

/**
 * The whole paper as one running order: the wire read page after page, each article once, and cut at the last item of
 * the last page read.
 *
 * The cut is what keeps the order true. An item the wire lists out of its hour can be older than the last one of its
 * page, and what is filed between the two is on a page nobody has asked for yet: drawn at once, that item would slide
 * down the list when the next page landed, under the eyes of a reader who had already scrolled past. Held back, the
 * order on the screen is true at every point, and the next page extends it downwards and never rewrites it. What is
 * held back is not thrown away: it is in the cache, and merged the moment that page lands.
 *
 * The foot names the day of the last item shown, which is where the page on its way picks up.
 */
export function useArticleStream(): ReadFeed {
  const { data, status, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } =
    useInfiniteQuery(wireQuery);
  const { readAgain, refreshing } = useReadAgain(refetch);
  const pages = data?.pages ?? [];
  const floor = floorOf(pages);
  const read = inOrder(pages.flatMap((page) => page.items));
  return {
    items: floor === null ? read : read.filter((item) => item.publishedAt >= floor),
    state: stateOf(status, error),
    readAgain,
    refreshing,
    onEndReached: () => {
      if (hasNextPage && !isFetchingNextPage) {
        void fetchNextPage();
      }
    },
    foot: footOf({ fetching: isFetchingNextPage, failed: isFetchNextPageError, error }, floor),
  };
}
