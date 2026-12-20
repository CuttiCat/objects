# @cutticat/objects

Precisely typed object utilities: pick, omit, map, deep merge, compare and freeze.

## Contents

- [Overview](#overview)
- [Installation](#installation)
- [Quick start](#quick-start)
- [API](#api)
- [Migrating from 3.x](#migrating-from-3x)
- [Documentation](#documentation)
- [Requirements](#requirements)

## Overview

Object utilities with precise types: checks (`isObject`, `isPlainObject`, `isEmpty`), selection
(`pick`, `omit`, `compact`), mapping (`mapKeys`, `mapValues`, typed `keys` and `entries`), merging
(`deepMerge`), comparison (`deepEqual`), and freezing (`deepFreeze`). Result types come from
`@cutticat/types`: `compact` returns `OmitValues`, `deepMerge` the merged shape of its arguments,
`deepFreeze` a `DeepReadonly`.

Every function treats objects the same way. A plain object, one with the `Object` or a `null`
prototype, is entered; `Date`, `Map`, class instances, and other objects are taken as they are.
Keys are own enumerable ones, symbols included, except for `keys` and `entries`, which mirror
`Object.keys` and `Object.entries`. A key such as `"__proto__"` from parsed JSON becomes a plain
property and never replaces a prototype. The functions over keys and values do not take arrays,
`Map`, or `Set`: these have methods of their own, and the result would be a plain object. The
constraint is `NotIterable` from `@cutticat/types`, for wrappers with the same signature.

## Installation

```bash
pnpm i @cutticat/objects
```

## Quick start

```typescript
import { compact, deepFreeze, deepMerge, isEmpty, mapValues, pick } from "@cutticat/objects"

type Options = { host: string | undefined; port: number | null; tls: { enabled: boolean } }
declare const options: Options

compact(options) // typed { host?: string; port?: number; tls: { enabled: boolean } }
pick(options, ["host"]) // typed { host: string | undefined }
mapValues({ a: 1, b: 2 }, value => value * 2) // { a: 2, b: 4 }, typed { a: number; b: number }

const config = deepMerge([{ port: 80, tls: { enabled: false } }, { tls: { enabled: true } }])
// { port: 80, tls: { enabled: true } }, typed { port: number; tls: { enabled: boolean } }

deepFreeze(config) // frozen, typed DeepReadonly
isEmpty({ a: [], b: { c: null } }) // true
```

## API

### Checks

- `isObject(value)` — any object, arrays, dates, and class instances included, but not `null` or a
  function
- `isPlainObject(value)` — an object with the `Object` or a `null` prototype, other than
  `arguments`
- `isEmpty(value, options?)` — `undefined`, `null`, `""`, or an array, typed array, plain object,
  `Map`, or `Set` without entries, checked recursively; `Date`, class instances, and other objects
  are never empty. `IsEmptyOptions`: `ignore`, `count`, `noRecursive`

### Selection

- `pick(object, keys)` / `omit(object, keys)` — keep or drop keys, symbols included
- `pickBy(object, predicate)` / `omitBy(object, predicate)` — keep or drop by `(key, value)`, both
  typed from the object
- `compact(value)` — drops `null` and `undefined` from a plain object or array; typed
  `OmitValues`
- `omitUndefined(value)` — drops only `undefined`, as `exactOptionalPropertyTypes` needs
- `deepCompact(value)` / `deepOmitUndefined(value)` — the same at every level of plain objects and
  arrays; typed `DeepOmitValues`. Structures that lead back to themselves are not supported

### Mapping

- `mapKeys(object, callback)`, `mapValues(object, callback)`, `mapEntries(object, callback)` —
  rebuild an object; the callbacks get typed keys (number keys as strings) and values, and the
  result type follows what they return
- `keys(object)`, `entries(object)`, `fromEntries(pairs)` — `Object.keys`, `Object.entries`, and
  `Object.fromEntries` with the keys and values of the type
- `MappedRecord`, `StringKey`, `Entry`, `FromEntries` — the result types

### Merging, comparison, freezing

- `deepMerge(objects, options?)` — merges left to right; a right value overwrites, plain objects
  merge recursively, arrays are replaced or, with `arrayMergePolicy: "merge"`, merged element by
  element. The result type is the merged shape (`DeepMerged`), not an intersection; inside a
  generic function it is known only once the type parameters are. Plain objects that lead back to
  themselves are not supported
- `deepEqual(a, b, options?)` — plain objects and arrays by content, `Map` and `Set` by entries,
  `Date`, `RegExp`, and typed arrays by value, other objects by reference; cycles are handled.
  `DeepEqualOptions`: `nullAsUndefined`, `missingKeyAsUndefined`
- `deepFreeze(value)` — freezes every level of plain objects and arrays; typed `DeepReadonly`

## Migrating from 3.x

- `@cutticat/types` 2.x is required
- an object with a `null` prototype is plain now: `isPlainObject`, `deepCompact`, `deepEqual`, and
  `deepMerge` enter it
- `isEmpty` counts `Map` and `Set` by their entries (`ignore.emptyCollections` turns that off) and
  never treats `Date`, a boxed primitive such as `new String("")`, or a class instance as empty;
  it reads symbol keys, so `{ [symbol]: 1 }` is not empty, and handles cycles
- `isPlainObject(arguments)` is `false`
- `deepMerge` takes `Date`, `Map`, `Set`, and class instances as they are instead of turning them
  into `{}`; its result is the merged shape instead of `DeepReadonly<T1 & T2>`, and it accepts any
  number of objects. It no longer copies non-enumerable properties and does not take arrays or
  other iterables. Inside a generic function its result type is not usable before the type
  parameters are known; 3.x gave an intersection there
- `deepEqual` compares `Map`, `Set`, `RegExp`, and typed arrays by content, ignores
  non-enumerable keys, tells a hole in an array from `undefined`, and handles cycles
- `pick`, `omit`, `pickBy`, `omitBy`, `compact`, and the `map*` functions keep symbol keys and read
  only own enumerable ones
- `compact` filters an array instead of turning it into an object and returns other non-plain
  objects as they are
- `pick`, `omit`, `pickBy`, `omitBy`, the `map*` functions, `keys`, and `entries` do not take
  arrays, `Map`, or `Set`
- `mapKeys`, `mapValues`, `mapEntries`, `compact`, and `deepCompact` return typed results instead
  of `object`; `mapValues` passes the key as the second argument, `mapKeys` the value
- `pickBy` and `omitBy` get the key and value typed from the object instead of `string` and
  `unknown`

New: `omitUndefined`, `deepOmitUndefined`, `deepFreeze`, `keys`, `entries`, `fromEntries`.

## Documentation

Further documentation:

- [Project structure](documents/STRUCTURE.md)
- [Scripts](documents/SCRIPTS.md)
- [Style guide](documents/STYLE_GUIDE.md)
- [Contributing](documents/CONTRIBUTING.md)

Full API documentation is available in JSDoc comments. Use IDE autocomplete to browse.

## Requirements

- Node.js >= 24.14.0
- pnpm >= 12.21.0
- TypeScript >= 5.9.0
