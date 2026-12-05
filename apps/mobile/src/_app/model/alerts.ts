/**
 * Where a touched alert takes the reader.
 *
 * The rule lives with the article (ADR-0043): an address that names an article opens in the app's reader, and
 * anything else opens where it lives. A link inside an article body asks the same question of the same page, so it
 * comes through the same door rather than reading the address a second way.
 */
export { destinationOf } from '#entities/article';
