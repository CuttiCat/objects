# @cutticat/objects Structure

> File and directory organization of the CuttiCat objects library

## Contents

- [Overview](#overview)
- [Root directory](#root-directory)
- [Library layout](#library-layout)
- [Configuration](#configuration)

## Overview

`@cutticat/objects` is a library of object utilities: checks, selection, mapping, merging,
comparison, and freezing. Built as an ESM module via tsdown. Source in `lib/`, tests in `tests/`,
artifacts in `dist/`.

## Root directory

- `objects/`
  - `lib/` — Library source code
  - `tests/` — Tests
  - `documents/` — Documentation (SCRIPTS.md, STYLE_GUIDE.md, STRUCTURE.md)
  - `dist/` — Build artifacts (generated)
  - `package.json`
  - `tsconfig.json` — TypeScript configuration
  - `tsconfig.build.json` — Build configuration
  - `tsdown.config.ts` — tsdown configuration
  - `biome.json` — Biome linter and formatter
  - `.markdownlint.json`
  - `gitflic-ci.yaml`
  - `.editorconfig`
  - `.husky/` — git hooks (`pre-commit`, `pre-push`), installed by `pnpm install`
  - `.vscode/`
    - `settings.json` — shared editor settings
    - `extensions.json` — recommended VS Code extensions
  - `.gitignore`
  - `.gitattributes`
  - `LICENSE.txt`
  - `README.md`

## Library layout

- `lib/`
  - `index.ts` — public entry
  - `internal/own.ts` — `ownKeys`, `isOwnEnumerable`, `toOwnKey`, `defineValue`, `readValue`: the
    key and write rules every function shares (own enumerable keys with symbols; `"__proto__"` as
    a plain property)
  - `checks/` — `objects.ts` (`isObject`, `isPlainObject`), `empty.ts` (`isEmpty`)
  - `functional/`
    - `selection.ts` — `pick`, `omit`, `pickBy`, `omitBy`, `compact`, `omitUndefined`, and their
      deep forms
    - `mapping.ts` — `mapKeys`, `mapValues`, `mapEntries`, `keys`, `entries`, `fromEntries`
    - `merge.ts` — `deepMerge` and its result type `DeepMerged`
    - `equal.ts` — `deepEqual`
    - `freeze.ts` — `deepFreeze`

Tests mirror `lib/`, `internal/` included. Each test file checks runtime behavior with
`node:test` and result types with `AssertEqual` from `@cutticat/types`; `pnpm run test` runs
`tsc` first, so a wrong type fails the run.

## Configuration

- **package.json** `imports` — subpath import `#/*` → `./lib/*`; tests import the code under
  test through it
- **tsconfig.json** — TypeScript 7 for `lib/` and `tests/`; `.ts` import extensions and erasable
  syntax only, so Node.js runs the sources as is; `lib` matches the `engines.node` floor
- **tsconfig.build.json** — extends tsconfig, `lib/` only for builds, with `isolatedDeclarations`
- **tsdown.config.ts** — builds from `lib/index.ts` to `dist/`, ESM + d.ts
- **biome.json** — lint, format and import order (Markdown formatter off); the rules it
  enforces are listed in [STYLE_GUIDE.md](STYLE_GUIDE.md#checked-by-tools)
- **pnpm-workspace.yaml** — pnpm dependency permissions; tsdown agent skills are denied;
  `@cutticat/*` skips the one-day `minimumReleaseAge` delay, since our own CI publishes it
- **.markdownlint.json** — Markdown line length **100** (MD013); see
  [STYLE_GUIDE.md](STYLE_GUIDE.md#markdown)
- **.vscode/settings.json** — shared VS Code settings
- **.vscode/extensions.json** — Biome, markdownlint and TypeScript 7 recommendations
