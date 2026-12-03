import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { effectiveStatuses, readCollection } from '@huma/adr/collection';
import type { WrittenFile } from '@huma/adr/decide';
import { FORMAT_REGISTRY } from '@huma/adr/formats';
import { renderIndexPage } from '@huma/adr/index-page';
import { INDEX_FILE } from '@huma/adr/layout';
import { readSnapshot } from '@huma/adr/snapshot';
import { CLAUDE_SETTINGS_PATH } from '@huma/agents/policy';
import { renderClaudeSettings } from '@huma/agents/settings';
import { APP_DIRECTORY, packageImports, PLACES } from '@huma/architecture';
import { packageDirectories, renderWorkspaceFile, WORKSPACE_FILE_NAME } from '@huma/deps/workspace';
import { EMULATOR } from '@huma/emulator/config';
import { renderTrackedTable, TRACKED_TABLE } from '@huma/emulator/tracked';
import type { Diagnostic } from '@huma/kit/diagnostics';
import { formatForPath } from '@huma/kit/format';
import { directoryNames, readTextIfExists } from '@huma/kit/fs';
import { ownRepository } from '@huma/kit/git';
import { parseJson } from '@huma/kit/json';
import type { RepoPath } from '@huma/kit/paths';
import { repoPath } from '@huma/kit/paths';
import { compareText, firstDifferentLine } from '@huma/kit/text';
import { renderEffectiveConfigs } from '@huma/lint/eslint';
import { isRecord } from '@huma/unknown';
import { renderAgentsGuide } from './agents-guide.ts';
import { BINDINGS, BINDINGS_PATH } from './bindings.ts';
import type { GovernanceCode } from './checks.ts';
import { governanceFinding } from './checks.ts';
import { COMMAND_NAMES, COMMANDS, commandLine, ESLINT_CONFIG_FILE, HOOK_ENTRIES, isScriptCommand } from './commands.ts';
import { HOOK_COMMANDS, POLICY } from './policy.ts';
import { renderEffectiveTsconfigs } from './tsconfig-snapshot.ts';
import { WORKSPACE_FILE } from './workspace-manifest.ts';

/** A file derived from typed sources: `pnpm gen` writes it, `pnpm gen:check` compares it without writing. */
export type Artifact = Readonly<{
  path: RepoPath;
  /** Content of the file, formatted as Prettier would leave it. */
  render: (root: string) => Promise<string>;
}>;

const GENERATOR = 'pnpm gen';

export const ADR_INDEX_ARTIFACT: Artifact = {
  path: repoPath(INDEX_FILE),
  render: async (root) => {
    const collection = readCollection(await readSnapshot(ownRepository(root), 'worktree'));
    const markdown = renderIndexPage({
      documents: collection.documents,
      statuses: effectiveStatuses(collection.documents),
      bindings: BINDINGS,
      generator: GENERATOR,
      bindingsPath: BINDINGS_PATH,
      formats: FORMAT_REGISTRY,
    });
    return formatForPath(root, repoPath(INDEX_FILE), markdown);
  },
};

const CLAUDE_SETTINGS = repoPath(CLAUDE_SETTINGS_PATH);

const claudeSettings: Artifact = {
  path: CLAUDE_SETTINGS,
  render: async (root) => formatForPath(root, CLAUDE_SETTINGS, renderClaudeSettings(POLICY, HOOK_COMMANDS)),
};

/** A `package.json` whose field `field` is derived: every other field stays as written, in its place. */
const manifestField = (path: RepoPath, field: string, value: () => unknown): Artifact => ({
  path,
  render: async (root) => {
    const current = parseJson(await readFile(join(root, path), 'utf8'));
    if (!isRecord(current)) {
      throw new Error(`${path} illisible`);
    }
    return formatForPath(root, path, `${JSON.stringify({ ...current, [field]: value() }, null, 2)}\n`);
  },
});

/** The scripts of the root manifest: the commands a person runs. */
const manifest = manifestField(repoPath('package.json'), 'scripts', () =>
  Object.fromEntries(
    COMMAND_NAMES.filter((name) => isScriptCommand(COMMANDS[name])).map((name) => [name, commandLine(COMMANDS[name])]),
  ),
);

/** The `#` imports of the app, one per place of the architecture. */
const appImports = manifestField(repoPath(`${APP_DIRECTORY}/package.json`), 'imports', packageImports);

const AGENTS_GUIDE = repoPath('AGENTS.md');

const agentsGuide: Artifact = {
  path: AGENTS_GUIDE,
  render: async (root) => formatForPath(root, AGENTS_GUIDE, renderAgentsGuide(GENERATOR)),
};

const CLAUDE_MEMORY = repoPath('CLAUDE.md');

/** Claude Code reads `CLAUDE.md`, not `AGENTS.md`: it imports the guide. */
const claudeMemory: Artifact = {
  path: CLAUDE_MEMORY,
  render: async (root) => formatForPath(root, CLAUDE_MEMORY, `@${AGENTS_GUIDE}\n`),
};

const WORKSPACE = repoPath(WORKSPACE_FILE_NAME);

const workspaceFile: Artifact = {
  path: WORKSPACE,
  render: async (root) => formatForPath(root, WORKSPACE, renderWorkspaceFile(WORKSPACE_FILE)),
};

const SOLUTION = repoPath('tsconfig.json');

/** A secondary TypeScript project beside a package's `tsconfig.json`: `tsconfig.node.json` for its Node files. */
const SECONDARY_PROJECT = /^tsconfig\.[a-z]+\.json$/u;

/** The TypeScript projects of `directory`, as references of the solution: `tsconfig.json` first, then the others. */
async function projectsOf(root: string, directory: string): Promise<readonly string[]> {
  const names = (await directoryNames(join(root, directory))) ?? [];
  const prefix = directory === '.' ? '.' : `./${directory}`;
  const main = directory !== '.' && names.includes('tsconfig.json') ? [prefix] : [];
  const secondary = names.filter((name) => SECONDARY_PROJECT.test(name)).toSorted(compareText);
  return [...main, ...secondary.map((name) => `${prefix}/${name}`)];
}

/**
 * The solution project, which `tsc --build` and the editors start from: every TypeScript project of the root and of
 * the packages. A file no project includes would be checked by nothing, and linted without types.
 */
const solution: Artifact = {
  path: SOLUTION,
  render: async (root) => {
    const references: string[] = [];
    for (const directory of ['.', ...(await packageDirectories(root, WORKSPACE_FILE.packages))]) {
      references.push(...(await projectsOf(root, directory)));
    }
    const text = JSON.stringify({ files: [], references: references.map((path) => ({ path })) }, null, 2);
    return formatForPath(root, SOLUTION, `${text}\n`);
  },
};

const EFFECTIVE_ESLINT_CONFIG = repoPath('packages/eslint-config/effective-config.json');

/**
 * One file of each kind the ESLint configuration tells apart, none of which needs to exist: Node code, a package the
 * app bundles, JavaScript configuration, then the routes, the public entries and the rest of the code Hermes runs.
 */
const ESLINT_SAMPLES = [
  repoPath('tools/sample/src/sample.ts'),
  repoPath('packages/contracts/src/sample.ts'),
  repoPath(`${APP_DIRECTORY}/babel.config.js`),
  repoPath(`${APP_DIRECTORY}/${PLACES.route.directory}/sample.tsx`),
  repoPath(`${APP_DIRECTORY}/${PLACES.page.directory}/sample/index.ts`),
  repoPath(`${APP_DIRECTORY}/${PLACES.page.directory}/sample/ui/sample.tsx`),
];

/**
 * The configuration ESLint applies to each kind of file, rule by rule: a preset that changes on upgrade, or a policy
 * that loosens, shows up in the diff of this file before it reaches a commit.
 */
const effectiveEslintConfig: Artifact = {
  path: EFFECTIVE_ESLINT_CONFIG,
  render: async (root) =>
    formatForPath(
      root,
      EFFECTIVE_ESLINT_CONFIG,
      await renderEffectiveConfigs(root, ESLINT_CONFIG_FILE, ESLINT_SAMPLES),
    ),
};

const EFFECTIVE_TSCONFIG = repoPath('packages/tsconfig/effective-config.json');

/**
 * How TypeScript builds each project of the solution, option by option: an option a project loosens, or a preset that
 * changes with an upgrade of Expo or TypeScript, shows up in the diff of this file before it reaches a commit.
 */
const effectiveTsconfig: Artifact = {
  path: EFFECTIVE_TSCONFIG,
  render: async (root) => formatForPath(root, EFFECTIVE_TSCONFIG, await renderEffectiveTsconfigs(root)),
};

const KNIP_CONFIG = repoPath('knip.json');

/**
 * Files knip cannot find on its own: the entries of the commands hooks run, which no package script names, and the type
 * guard of the routes, which nothing imports on purpose. Knip reads scripts, and its plugins find configurations, tests,
 * routes and the exports of each package.
 */
const KNIP_ENTRIES: readonly string[] = [
  ...HOOK_ENTRIES,
  `${APP_DIRECTORY}/${PLACES.app.directory}/routes/typed-routes.guard.ts`,
];

/** The package directory of a file of the workspace: `tools/governance` for `tools/governance/src/cli/gen.ts`. */
const packageOf = (path: string): string => path.split('/').slice(0, 2).join('/');

/**
 * The exports of an entry file count as used only when something imports them, so a module a package exposes cannot
 * hide dead exports. The app is the exception: Expo Router reads the exports of its routes at run time, where knip
 * cannot see them, and would report every page and layout the routes re-export.
 */
const knipConfig: Artifact = {
  path: KNIP_CONFIG,
  render: async (root) => {
    const workspaces = Object.fromEntries(
      [...new Set(KNIP_ENTRIES.map(packageOf))].toSorted(compareText).map((workspace) => [
        workspace,
        {
          entry: [...new Set(KNIP_ENTRIES.filter((path) => packageOf(path) === workspace))]
            .map((path) => path.slice(workspace.length + 1))
            .toSorted(compareText),
          // Local Expo modules produce Gradle test reports containing JavaScript outside the generated app/android.
          ...(workspace === APP_DIRECTORY
            ? { ignore: ['modules/*/android/build/**'], includeEntryExports: false }
            : {}),
        },
      ]),
    );
    const text = JSON.stringify(
      { $schema: 'https://unpkg.com/knip@6/schema.json', includeEntryExports: true, workspaces },
      null,
      2,
    );
    return formatForPath(root, KNIP_CONFIG, `${text}\n`);
  },
};

/** The table the root guard of the emulator reads: a tab-separated file Prettier has no parser for. */
const trackedTable: Artifact = {
  path: TRACKED_TABLE,
  render: async () => Promise.resolve(renderTrackedTable(EMULATOR)),
};

const CATALOGUE_REGISTRY = repoPath(`${APP_DIRECTORY}/src/pages/catalogue/model/registry.ts`);

/** The places the catalogue lists, in its order: primitives (L0), then components (L1). */
const CATALOGUE_PLACES = ['primitive', 'component'] as const;

/**
 * The modules of a catalogued place the catalogue shows nothing of, each with the reason it cannot. What a module
 * cannot be shown for is a fact about the module, and the catalogue is the one place that asks: a primitive that owns
 * the whole screen, or draws nothing, has no sample a gallery can hold.
 */
const UNCATALOGUED = {
  primitive: {
    list: 'une liste virtualisée ne se pose pas dans le défilement du catalogue, qui en est déjà un',
    pager: 'ses pages ont la largeur de l’écran, que les marges du catalogue ne leur laissent pas',
    'safe-area': 'un fournisseur posé à la racine de l’app : il ne dessine rien',
    'share-sheet': 'une fonction qui ouvre la feuille de partage du système : elle ne dessine rien dans l’app',
  },
  component: {},
} as const satisfies Readonly<Record<(typeof CATALOGUE_PLACES)[number], Readonly<Record<string, string>>>>;

/**
 * What keeps the catalogue from covering a place: a module with neither an entry nor a reason to have none, and a
 * reason that excuses a module with an entry or one that is gone. Either stops the generator, which is what makes a new
 * component impossible to forget: it is shown, or the place says why not.
 */
export const catalogueGaps = (
  modules: readonly string[],
  catalogued: readonly string[],
  excused: Readonly<Record<string, string>>,
): readonly string[] => [
  ...modules
    .filter((module) => !catalogued.includes(module) && !Object.hasOwn(excused, module))
    .map((module) => `${module} : aucune entrée au catalogue, et aucune raison de n’en pas avoir`),
  ...Object.keys(excused)
    .filter((module) => catalogued.includes(module) || !modules.includes(module))
    .map(
      (module) =>
        `${module} : une raison de n’être pas au catalogue, pour un module qui ${catalogued.includes(module) ? 'y est' : 'n’existe pas'}`,
    ),
];

/** A module name as a camelCase identifier: `section-title` becomes `sectionTitle`. */
const identifier = (name: string): string =>
  name
    .split('-')
    .map((part, index) => (index === 0 ? part : `${part.charAt(0).toUpperCase()}${part.slice(1)}`))
    .join('');

/**
 * The catalogue registry: every `*.catalog.tsx` beside a primitive or a component, imported through its module entry and
 * tagged with the level the architecture gives its place. Generated so an entry cannot be left out of a hand-written
 * list, so a module without one has to say why (`UNCATALOGUED`), and so `PlaceSpec.level` is read rather than restated:
 * the registry is written `as const`, and the catalogue reads its levels off it.
 */
const catalogueRegistry: Artifact = {
  path: CATALOGUE_REGISTRY,
  render: async (root) => {
    const imports: string[] = [];
    const items: string[] = [];
    const gaps: string[] = [];
    for (const place of CATALOGUE_PLACES) {
      const { directory, alias, level } = PLACES[place];
      const modules = ((await directoryNames(join(root, APP_DIRECTORY, directory))) ?? []).toSorted(compareText);
      const catalogued: string[] = [];
      for (const module of modules) {
        const catalogFile = join(root, APP_DIRECTORY, directory, module, `${module}.catalog.tsx`);
        if ((await readTextIfExists(catalogFile)) === null) {
          continue;
        }
        catalogued.push(module);
        const binding = `${identifier(module)}Catalog`;
        imports.push(`import { catalog as ${binding} } from '${alias.replace('/*', `/${module}`)}';`);
        items.push(`  { level: '${level}', entry: ${binding} },`);
      }
      const where = `${APP_DIRECTORY}/${directory}`;
      gaps.push(...catalogueGaps(modules, catalogued, UNCATALOGUED[place]).map((gap) => `${where}/${gap}`));
    }
    if (gaps.length > 0) {
      throw new Error(`catalogue incomplet : ${gaps.join(' ; ')}`);
    }
    const lines = [
      ...imports,
      `import type { CatalogItem } from '#lib/catalogue';`,
      '',
      '/** Every component catalogue entry, tagged with the level of its place. Generated by pnpm gen from the *.catalog.tsx files. */',
      'export const REGISTRY = [',
      ...items,
      '] as const satisfies readonly CatalogItem[];',
      '',
    ];
    return formatForPath(root, CATALOGUE_REGISTRY, lines.join('\n'));
  },
};

const CACHE_BUSTER_FILE = repoPath(`${APP_DIRECTORY}/src/_app/model/cache-buster.ts`);

/** The contracts sources whose hash busts the persisted query cache. */
const CONTRACTS_SOURCES = 'packages/contracts/src';

/**
 * Whether a file of the contracts shapes what the app caches: a source, and not a test. Exported so the rule can be
 * pinned by a test rather than read off the hash it feeds.
 */
export const shapesTheCache = (name: string): boolean => name.endsWith('.ts') && !name.endsWith('.test.ts');

/**
 * The cache buster: the sha256 of the data contracts' sources, so the persisted TanStack Query cache is discarded
 * whenever a contract changes. Kept app-local, hashed from the sources, so the app keeps its type-only dependency on the
 * contracts package and imports no runtime value from it.
 */
const cacheBuster: Artifact = {
  path: CACHE_BUSTER_FILE,
  render: async (root) => {
    const directory = join(root, CONTRACTS_SOURCES);
    const files = (await readdir(directory, { recursive: true })).filter(shapesTheCache).toSorted(compareText);
    const digest = createHash('sha256');
    for (const name of files) {
      digest.update(name);
      digest.update(await readFile(join(directory, name), 'utf8'));
    }
    const lines = [
      '/** The hash of the data contracts: the persisted query cache is discarded when it changes. Generated by pnpm gen. */',
      `export const CACHE_BUSTER = '${digest.digest('hex')}';`,
      '',
    ];
    return formatForPath(root, CACHE_BUSTER_FILE, lines.join('\n'));
  },
};

export const ARTIFACTS: readonly Artifact[] = [
  ADR_INDEX_ARTIFACT,
  claudeSettings,
  manifest,
  appImports,
  agentsGuide,
  claudeMemory,
  workspaceFile,
  solution,
  effectiveEslintConfig,
  effectiveTsconfig,
  knipConfig,
  trackedTable,
  catalogueRegistry,
  cacheBuster,
];

export async function checkArtifacts(
  root: string,
  artifacts: readonly Artifact[] = ARTIFACTS,
): Promise<readonly Diagnostic<GovernanceCode>[]> {
  const diagnostics: Diagnostic<GovernanceCode>[] = [];
  for (const artifact of artifacts) {
    const actual = await readTextIfExists(join(root, artifact.path));
    if (actual === null) {
      diagnostics.push(governanceFinding('gen/missing', artifact.path, {}));
      continue;
    }
    const expected = await artifact.render(root);
    if (actual !== expected) {
      const line = firstDifferentLine(actual, expected);
      diagnostics.push(governanceFinding('gen/stale', artifact.path, { line }, { line, column: 1 }));
    }
  }
  return diagnostics;
}

/** Writes every artifact whose content changed; returns them with their previous content. */
export async function writeArtifacts(
  root: string,
  artifacts: readonly Artifact[] = ARTIFACTS,
): Promise<readonly WrittenFile[]> {
  const written: WrittenFile[] = [];
  for (const artifact of artifacts) {
    const target = join(root, artifact.path);
    const expected = await artifact.render(root);
    const previous = await readTextIfExists(target);
    if (previous !== expected) {
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, expected, 'utf8');
      written.push({ path: artifact.path, previous });
    }
  }
  return written;
}
