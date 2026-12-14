import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  // Bundled CommonJS (`ws`, under the `@eywaria/*` sources) calls `require` for Node's own modules,
  // which an ES module lacks: without this the build exits at start (`Dynamic require of "events"`).
  banner: {
    js: "#!/usr/bin/env node\nimport { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
  // `@eywaria-tpl-console/*`, `@eywaria/*` and `@eywaria-libs/*` are workspace packages whose
  // `main`/`types` point at raw .ts source with no build step of their own — Node's runtime ESM
  // loader cannot execute those. Bundling them here resolves everything at build time; real npm
  // dependencies stay external and load normally at runtime.
  noExternal: [/^@eywaria-tpl-console\//, /^@eywaria\//, /^@eywaria-libs\//],
  // `@eywaria-libs/*` export that source under the `development` condition; their `import`
  // entry is a `dist` only their own production build writes.
  esbuildOptions(options) {
    options.conditions = ['development'];
  },
});
