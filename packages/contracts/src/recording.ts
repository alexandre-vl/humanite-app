import { z } from 'zod';
import { UPLOADS } from './uploads.ts';

/**
 * How long a recording lasts, in seconds. The service counts them whole; a player reads the file to the hundredth, so
 * this is what is printed until the file itself has said.
 */
export const SECONDS = z.number().positive();

/**
 * The recording the journal made of an article: a voice reading it, from its first word to its last, as one file.
 *
 * Measured on 23/12/2026: an MP3 of 64 kb/s, one voice on one channel, 3.9 MB for eight minutes. Its address is public
 * and its server answers any part of it and keeps it a year; what the service keeps for its subscribers is the address.
 * The file is named by an identifier of its own, a ULID, and not by its article: one recorded again is taken to have
 * another address, and a place kept in the first to mean nothing in the second.
 */
export const RECORDING = z.object({ url: z.url().startsWith(UPLOADS), seconds: SECONDS });
export type Recording = z.infer<typeof RECORDING>;
