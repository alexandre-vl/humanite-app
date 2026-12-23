import { isRecord } from '@huma/unknown';
import { create } from 'zustand';
import { content } from '#api';
import { STORAGE_KEYS, storage } from '#lib/storage';
import { createListening, EMPTY_LISTENING } from './controller';
import type { Listening, Resume } from './controller';

export const useListening = create<Listening>(() => EMPTY_LISTENING);

/**
 * The version of what is kept of a listening. The two before it named the readings the app made itself of an article,
 * which no recording of the journal answers to (ADR-0044): a phone that still holds one starts afresh.
 */
const VERSION = 3;

const restored = (): Resume | null => {
  const stored = storage.getString(STORAGE_KEYS.listening);
  if (stored === undefined) {
    return null;
  }
  try {
    const data: unknown = JSON.parse(stored);
    if (
      !isRecord(data) ||
      data['version'] !== VERSION ||
      typeof data['key'] !== 'string' ||
      typeof data['seconds'] !== 'number' ||
      !Number.isFinite(data['seconds']) ||
      data['seconds'] < 0
    ) {
      return null;
    }
    return { key: data['key'], seconds: data['seconds'] };
  } catch {
    return null;
  }
};

let saved = '';
let audio: Promise<typeof import('#lib/audio')> | null = null;

/** The native player's module, loaded at the first listening and not at the start of the app. */
const loadAudio = async (): Promise<typeof import('#lib/audio')> => {
  audio ??= import('#lib/audio').catch((error: unknown) => {
    audio = null;
    throw error;
  });
  return audio;
};

export const listening = createListening(
  {
    recording: async (id) => {
      // The player loads while the service answers. A module that fails to load says so when it is asked to play.
      void loadAudio().catch(() => undefined);
      return content.getRecording(id);
    },
    player: async (address, title, update, signal) => {
      const { openAudio } = await loadAudio();
      return openAudio(address, title, update, signal);
    },
    resume: restored,
    remember: (resume) => {
      const next = JSON.stringify({ version: VERSION, key: resume.key, seconds: Math.floor(resume.seconds) });
      if (next !== saved) {
        storage.set(STORAGE_KEYS.listening, next);
        saved = next;
      }
    },
  },
  (state) => {
    useListening.setState(state, true);
  },
);
