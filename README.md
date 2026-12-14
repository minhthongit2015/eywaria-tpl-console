# Console App Template

A framework-free console tool for Node.js 22+, scaffolded as a five-package Eywarian workspace.
Argument parsing is `node:util`'s built-in `parseArgs` — no CLI framework dependency. Reach for
`cli/app` instead when the tool grows subcommands, prompts, and tables.

```
pnpm install
pnpm dev -- --input ./sample.txt
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm start -- --input ./sample.txt
```

## Packages

| Package | Owns |
| --- | --- |
| `cli` | The shipped binary: `parseArgs`, the stdout/stderr split, exit codes, the tsup bundle |
| `core` | File analysis, configuration, the app home, logging, and `eywariaTplConsoleCoreAPI` |
| `eywarian` | `defineEywarian`, the materialized API the Eywaria server reaches, and this app’s handle on the ecosystem (agents, brains, tools, peers) |
| `client` | Eywaria transport, connection lifecycle, and definition registration |
| `test` | Every test in the workspace; no production package ships its own |

### stdout is the data channel

The analysis prints to stdout as JSON; every log line goes to stderr. That is what makes
`console-app --input file.txt | jq .words` work — a logger that wrote to stdout would corrupt the
one stream a caller is parsing.

### The limit is enforced before the read

`analyzeFile` stats the file and refuses an oversized one before loading it. A size check on the
already-loaded string has failed at the only thing the limit exists to prevent.

`eywariaTplConsoleCoreAPI` reads configuration once, at construction: a limit that could change between
two analyses in the same process is not a limit. The Eywaria definition exposes that same instance,
so a remotely requested analysis runs under exactly the limits a local one does.

### Being addressable is its own mode

A one-shot analysis should not spend a connection handshake. `--serve` registers the definition and
stays connected until interrupted; every other invocation runs offline.

```bash
console-app --serve            # register with Eywaria, Ctrl+C to disconnect
```

## CLI usage

```bash
console-app --input <path>   # Analyze a text file, print JSON counts to stdout
console-app --serve          # Register with Eywaria and stay connected
console-app --help           # Show usage
```

| Flag | Description |
| --- | --- |
| `-i, --input` | Path to the file to analyze |
| `-s, --serve` | Register with Eywaria and stay connected |
| `-h, --help` | Show usage help |

A missing file, an empty file, a directory, an oversized file, or a missing `--input` logs through
`logger.error` and sets `process.exitCode = 1`.

## Layout

```
tsconfig.base.json       # Shared compiler options, extended by each package
eslint.config.mjs        # The one flat ESLint config; `pnpm lint` runs `eslint .` here
.prettierrc / .prettierignore
packages/
├── core/src/
│   ├── index.ts                    # Barrel
│   ├── app.ts                      # analyzeFile + AnalysisError
│   ├── appHome.ts                  # This tool's folder in ~/.eywaria
│   ├── config.ts                   # Zod-validated environment configuration
│   ├── EywariaTplConsoleCoreAPI.ts        # The capability contract
│   ├── EywariaTplConsoleCoreService.ts    # The implementation + the exported instance
│   └── utils/logger.ts             # stderr-only leveled logger
├── cli/
│   ├── .env.example
│   └── src/index.ts                # parseArgs entry, --serve, exit codes
├── eywarian/src/{EywariaTplConsoleEywarianAPI.ts,eywariaTplConsoleEywarian.ts}
├── client/src/bootstrapEywariaClient.ts
└── test/src/{core,eywarian,client}/
```

Only `packages/cli` emits. The others' `main`/`types` point at `./src/index.ts`, and the CLI's tsup
config lists them in `noExternal` so they are bundled at build time — Node's ESM loader cannot
execute raw `.ts` through a workspace symlink. `@eywaria-libs/*` export their source under the
`development` condition, so the typecheck (`customConditions`), `pnpm dev` (`--conditions`) and the
bundle (`esbuildOptions`) each resolve that condition.

Linting and formatting are owned once at the root, with the toolchain declared once in the root
`package.json`. Only `build`, `typecheck`, and `test` fan out per package, and every root script
filters to `@eywaria-tpl-console/*`: a bare `pnpm -r` from a generated project would fan out
across the whole Pandora container.

## Configuration

Copy `packages/cli/.env.example` to `packages/cli/.env`:

```bash
LOG_LEVEL=info
MAX_INPUT_BYTES=5000000
```

### Where the tool keeps its files

The tool keeps nothing in the user profile yet. When it does — a person's own settings, a cache,
history — the files go in its folder of the Eywaria home, never in a `~/.<tool>` folder of its own:

```ts
import { appHome } from '@eywaria-tpl-console/core';

const home = appHome(); // ~/.eywaria/eywaria-tpl-console
home.configFile; // ~/.eywaria/eywaria-tpl-console/config.json — the person's settings
home.ensure('cache'); // creates ~/.eywaria/eywaria-tpl-console/cache — safe to delete
```

The app id is the project name, which scaffolding writes in. `@eywaria-libs/app-platform`
resolves the folder, and `EYWARIA_HOME` (an absolute path) moves the whole home — every test that
touches it sets that to a temporary directory. The standard is `technical-docs/app-platform.md` in
the Pandora container.

## After scaffolding

Scaffolding rewrites package `"name"` fields but not the binary name. Rename the `bin` key in
`packages/cli/package.json` from `console-app` to your own before publishing.

## Replacing the analyzer

Rewrite `analyzeFile` in `packages/core/src/app.ts`, then expose whatever replaces it through
`EywariaTplConsoleCoreAPI` and wire it into `EywariaTplConsoleCoreService` — that is what keeps the Eywaria
server reaching the same behaviour the command line does. `packages/cli/src/index.ts` should only
need a flag.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is a **standalone**
eywarian: it runs on its own and signs in as itself, with an API key of its own. Its eywarian id is
the id its definition declares (`eywarian:<id>`), chosen once and never reused.

It is declared in `eywaria.registration.json` at this project's root — set `eywarianId` to its
definition's id when you rename it. A key is never copied by hand:

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset, a main-store switch, or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`. Its key is written to
  `~/.eywaria/<id>/keys/<server>.json` (one per server and main store), where
  `signInEywarianWithApiKey` (`@eywaria/eywaria-client/node`) finds it for the server it dials.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url> --keys-out <dir>` signed in with
  your own key, and give the process the key written to `<dir>/<id>.json` as `EYWARIA_API_KEY` with
  `EYWARIA_TENANT_ID` and `EYWARIA_SECURITY_DOMAIN_ID` — or register it on the console's Eywarians
  page.

Unregistered, it is refused at sign-in with `EYWARIAN_NOT_REGISTERED`; it never signs in as a
person or with the server's shared development key.

## Users, permissions and data from Eywaria

Once it connects, Eywaria is its user system too; it writes none of it. Declare who may do what in an
access manifest on its definition (`defineAccessManifest`, `access:`) — protected operations are
refused by the server before they reach it — read who called with `currentCaller()` and
`caller.can(...)` instead of keeping a user table, and ask its one store for tables,
`(await eywaria.store()).table(name, spec)`, a person's own data in their store,
`eywaria.store({ for: currentCaller() })`, kept in this eywarian's custody. Its users are managed on the Eywaria console at
`/eywarians/eywarian:<id>/users`; build an access page of its own only when that is not enough. The
guide, with worked examples: `eywaria/technical-docs/best-practices/eywarian-authoring.md` in the
Pandora container.
