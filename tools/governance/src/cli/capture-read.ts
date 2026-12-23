import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chooseAnswers, moduleOf, RECORDED_PATH } from '@huma/capture/answers';
import { readHar } from '@huma/capture/har';
import type { Exchange } from '@huma/capture/har';
import { judgeSecrets } from '@huma/capture/secrets';
import { findWorkspaceRoot, print, readArguments, runCommand } from '@huma/kit/cli';
import { formatForPath } from '@huma/kit/format';
import { repoPath } from '@huma/kit/paths';
import { isList } from '@huma/unknown';

/**
 * Several files are read as one session, in the order they are given: the official app's first, and after it whatever
 * holds the answers it never asked for — a browser opened on those addresses saves them in the same format.
 */
const USAGE = 'Usage : pnpm capture:read <fichier.har> [autre.har …]';

/** Where the answers a capture keeps are written down, and the only file this command writes. */
const RECORDED = repoPath(RECORDED_PATH);

await runCommand(async () => {
  const { positionals } = readArguments(USAGE, { options: {}, allowPositionals: true });
  if (positionals.length === 0) {
    print(USAGE);
    return 1;
  }

  const root = await findWorkspaceRoot(import.meta.dirname);
  const exchanges: Exchange[] = [];
  for (const file of positionals) {
    exchanges.push(...readHar(await readFile(file, 'utf8')));
  }
  const chosen = chooseAnswers(exchanges);
  print(`· ${String(exchanges.length)} échanges lus`);
  for (const [name, kept] of Object.entries(chosen.answers)) {
    const items = kept.answer['items'];
    print(`  ✓ ${name}${isList(items) ? ` — ${String(items.length)} items` : ''}`);
  }
  for (const shape of Object.keys(chosen.articles).toSorted((left, right) => left.localeCompare(right))) {
    print(`  ✓ un article « ${shape} »`);
  }
  for (const name of chosen.missing) {
    print(`  · ${name} : aucune réponse enregistrée`);
  }

  const written = await formatForPath(root, RECORDED, moduleOf(chosen));

  // Judged before it is written, never after: a secret that reached the disk has reached a place git can pick it up.
  const findings = judgeSecrets(written);
  if (findings.length > 0) {
    for (const { code, says } of findings) {
      print(`✗ ${code} : ${says}`);
    }
    print('rien n’a été écrit : une capture ne fait pas entrer de secret dans le dépôt');
    return 1;
  }

  await writeFile(join(root, RECORDED), written);
  print(`✓ ${RECORDED} écrit, sans secret`);
  return 0;
});
