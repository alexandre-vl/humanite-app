/**
 * A page of a list, with the cursor of the next page or `null` at the end.
 *
 * It carries no count of the whole: no screen prints one, and the count the journal's service gives of a search stops
 * at ten thousand, however many it found.
 */
export type Page<Item> = Readonly<{
  items: readonly Item[];
  nextCursor: string | null;
}>;
