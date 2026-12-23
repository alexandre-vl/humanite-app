import * as cspellModule from '@cspell/eslint-plugin';
import { fileURLToPath } from 'node:url';
import { GLOSSARY } from '@huma/architecture';
import type { Linter } from 'eslint';
import { pluginOf } from './plugins.ts';
import type { PolicyId } from './policies.ts';

/** The configuration cspell reads instead of searching the tree, where any file could silence a word. */
const CSPELL_CONFIG = fileURLToPath(new URL('../cspell.json', import.meta.url));

/** Words of the workspace's own vocabulary that the English dictionaries lack: git, shell and tool terms. */
const WORDS = [
  'aapt',
  'adbd',
  'adrs',
  'alnum',
  'anton',
  'backquoted',
  'blurhash',
  'capsh',
  'chattr',
  'chgrp',
  'chrt',
  'claudecode',
  'cntrl',
  'dailymotion',
  'debugfs',
  'dirents',
  'doas',
  'dtype',
  'fn',
  'getprop',
  'gfxinfo',
  'ionice',
  'janky',
  'lerp',
  'lmkd',
  'ltrace',
  'minfree',
  'mmkv',
  'mountinfo',
  'mountroot',
  'nohup',
  'nosystem',
  'nsenter',
  'overpass',
  'partialize',
  'pathspec',
  'paywalled',
  'pids',
  'pkexec',
  'pressable',
  'procattr',
  'proxychains',
  'punct',
  'rcon',
  'redirections',
  'reinit',
  'runuser',
  'setarch',
  'setpriv',
  'setsid',
  'steiger',
  'stripspace',
  'sudoedit',
  'superopts',
  'sysctls',
  'sysfsattr',
  'sysfsval',
  'taskset',
  'thumbhash',
  'tracefs',
  'tracefsattr',
  'tracefsval',
  'worktree',
  'worktrees',
  'xdigit',
  'xtime',
] as const;

/**
 * Identifiers are English words: cspell refuses an unknown word, and a term of the glossary with the word to use
 * instead. Comments and strings stay free, the app's texts are French. Without the spelling policy only the glossary
 * is reported; without the glossary policy its terms are accepted words.
 */
export function spellingConfig(files: readonly string[], enabled: ReadonlySet<PolicyId>): Linter.Config {
  const glossary = enabled.has('glossary/term');
  const spelling = enabled.has('spelling/unknown');
  return {
    files: [...files],
    plugins: { '@cspell': pluginOf(cspellModule, '@cspell/eslint-plugin') },
    rules: {
      '@cspell/spellchecker': [
        glossary || spelling ? 'error' : 'off',
        {
          checkIdentifiers: true,
          checkComments: false,
          checkStrings: false,
          checkStringTemplates: false,
          checkJSXText: false,
          report: spelling ? 'all' : 'flagged',
          configFile: CSPELL_CONFIG,
          cspell: {
            language: 'en',
            words: [
              ...WORDS,
              ...GLOSSARY.map(([, english]) => english),
              ...(glossary ? [] : GLOSSARY.map(([term]) => term)),
            ],
            flagWords: glossary ? GLOSSARY.map(([term, english]) => `${term}->${english}`) : [],
          },
        },
      ],
    },
  };
}
