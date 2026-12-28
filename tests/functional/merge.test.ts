import assert from "node:assert/strict"
import { test } from "node:test"
import type { AssertEqual } from "@cutticat/types"
import { type DeepMerged, deepMerge } from "#/functional/merge.ts"

test("deepMerge: merges shallow objects", () => {
  const result = deepMerge([
    { a: 1, b: 2 },
    { b: 3, c: 4 },
  ])
  assert.deepStrictEqual(result, { a: 1, b: 3, c: 4 })
})

test("deepMerge: merges nested objects", () => {
  const result = deepMerge([{ a: { x: 1, y: 2 } }, { a: { y: 3, z: 4 } }])
  assert.deepStrictEqual(result, { a: { x: 1, y: 3, z: 4 } })
})

test("deepMerge: replaces arrays entirely (default and explicit replace policy)", () => {
  const withoutOptions = deepMerge([{ items: [1, 2] }, { items: [3, 4] }])
  const withExplicitReplace = deepMerge([{ items: [1, 2] }, { items: [3, 4] }], {
    arrayMergePolicy: "replace",
  })
  assert.deepStrictEqual(withoutOptions, { items: [3, 4] })
  assert.deepStrictEqual(withExplicitReplace, { items: [3, 4] })
})

test("deepMerge: shorter right array replaces entire value", () => {
  const result = deepMerge([{ a: [1, 2] }, { a: [3] }])
  assert.deepStrictEqual(result, { a: [3] })
})

test("deepMerge: object left and array right yields array", () => {
  const result = deepMerge([{ a: { x: 1 } }, { a: [1, 2, 3] }])
  assert.deepStrictEqual(result, { a: [1, 2, 3] })
})

test("deepMerge: array left and object right yields object", () => {
  const result = deepMerge([{ a: [1, 2] }, { a: { x: 1 } }])
  assert.deepStrictEqual(result, { a: { x: 1 } })
})

test("deepMerge: skips null and undefined in the objects list", () => {
  const result = deepMerge([{ a: 1 }, undefined, null, { b: 2 }])
  assert.deepStrictEqual(result, { a: 1, b: 2 })
})

test("deepMerge: handles multiple empty objects in the list", () => {
  const result = deepMerge([{}, { a: 1 }, {}])
  assert.deepStrictEqual(result, { a: 1 })
})

test("deepMerge: merges three or more objects in order", () => {
  const result = deepMerge([{ a: 1 }, { b: 2 }, { c: 3 }])
  assert.deepStrictEqual(result, { a: 1, b: 2, c: 3 })
})

test("deepMerge: does not mutate source objects", () => {
  const first = { a: { x: 1 } }
  const second = { a: { y: 2 } }
  const result = deepMerge([first, second])
  assert.deepStrictEqual(first, { a: { x: 1 } })
  assert.deepStrictEqual(second, { a: { y: 2 } })
  assert.deepStrictEqual(result, { a: { x: 1, y: 2 } })
})

test("deepMerge: with arrayMergePolicy merge, merges object arrays by index", () => {
  const result = deepMerge(
    [{ hosts: [{ name: "a" }, { name: "b" }] }, { hosts: [{ port: 1 }, { port: 2 }] }],
    { arrayMergePolicy: "merge" }
  )
  assert.deepStrictEqual(result, {
    hosts: [
      { name: "a", port: 1 },
      { name: "b", port: 2 },
    ],
  })
})

test("deepMerge: with arrayMergePolicy merge, keeps left tail when right is shorter", () => {
  const result = deepMerge([{ items: [1, 2, 3] }, { items: [10] }], {
    arrayMergePolicy: "merge",
  })
  assert.deepStrictEqual(result, { items: [10, 2, 3] })
})

test("deepMerge: with arrayMergePolicy merge, merges nested arrays of objects", () => {
  const result = deepMerge([{ x: [[{ a: 1 }], [{ a: 2 }]] }, { x: [[{ b: 1 }], [{ b: 2 }]] }], {
    arrayMergePolicy: "merge",
  })
  assert.deepStrictEqual(result, { x: [[{ a: 1, b: 1 }], [{ a: 2, b: 2 }]] })
})

test("deepMerge: with arrayMergePolicy merge, right wins for primitives at same index", () => {
  const result = deepMerge([{ n: [1, 2] }, { n: [3, 4] }], { arrayMergePolicy: "merge" })
  assert.deepStrictEqual(result, { n: [3, 4] })
})

test("deepMerge: arrayMergePolicy key in data is not treated as options", () => {
  const result = deepMerge([{ arrayMergePolicy: "replace" as const, x: 1 }])
  assert.deepStrictEqual(result, { arrayMergePolicy: "replace", x: 1 })
})

test("deepMerge: built-ins and class instances are taken as they are", () => {
  class Point {
    readonly x: number

    constructor(x: number) {
      this.x = x
    }
  }
  const at = new Date(0)
  const tags = new Set(["a"])
  const point = new Point(1)
  const result = deepMerge([
    { at: new Date(1), tags: new Set(["b"]) },
    { at, tags, point },
  ])
  assert.strictEqual(result.at, at)
  assert.strictEqual(result.tags, tags)
  assert.strictEqual(result.point, point)
})

test("deepMerge: a __proto__ key cannot pollute the prototype", () => {
  const result = deepMerge([{}, JSON.parse('{"__proto__": {"polluted": true}}')]) as object
  assert.strictEqual(Object.getPrototypeOf(result), Object.prototype)
  assert.strictEqual((result as { polluted?: boolean }).polluted, undefined)
  assert.strictEqual(Object.hasOwn(result, "__proto__"), true)
})

test("deepMerge: symbol keys and objects without a prototype", () => {
  const tag = Symbol("tag")
  const bare = Object.assign(Object.create(null), { b: 2 })
  assert.deepStrictEqual(deepMerge([{ [tag]: 1, o: { a: 1 } }, { o: bare }]), {
    [tag]: 1,
    o: { a: 1, b: 2 },
  })
})

test("deepMerge: with arrayMergePolicy merge, a longer right array adds its elements", () => {
  const result = deepMerge([{ xs: [{ a: 1 }] }, { xs: [{ b: 1 }, { b: 2 }] }], {
    arrayMergePolicy: "merge",
  })
  assert.deepStrictEqual(result, { xs: [{ a: 1, b: 1 }, { b: 2 }] })
})

test("deepMerge: an explicit undefined overwrites, a missing key does not", () => {
  assert.deepStrictEqual(deepMerge([{ a: 1, b: 2 }, { a: undefined }]), { a: undefined, b: 2 })
})

type Defaults = { port: number; tls: { enabled: boolean; cert: string }; hosts: string[] }
type Overrides = { tls?: { enabled?: boolean }; hosts?: string[]; name: string }

export type MergeTypeCases = [
  // A right value overwrites, plain objects merge, a key that may be absent keeps the left value
  AssertEqual<
    DeepMerged<[Defaults, Overrides]>,
    { port: number; tls: { enabled: boolean; cert: string }; hosts: string[]; name: string }
  >,
  // A type change on the right wins
  AssertEqual<DeepMerged<[{ a: number }, { a: string }]>, { a: string }>,
  // An element that may be missing counts as partial
  AssertEqual<DeepMerged<[{ a: number }, { a: string } | undefined]>, { a: number | string }>,
  // An array of unknown length: every key may be missing
  AssertEqual<DeepMerged<{ a: number }[]>, { a?: number }>,
  // Arrays: replaced by default, merged element by element on request
  AssertEqual<DeepMerged<[{ l: { x: 1 }[] }, { l: { y: 2 }[] }]>, { l: { y: 2 }[] }>,
  // A longer right array adds elements of its own
  AssertEqual<
    DeepMerged<[{ l: { x: 1 }[] }, { l: { y: 2 }[] }], "merge">,
    { l: ({ x: 1 } | { y: 2 } | { x: 1; y: 2 })[] }
  >,
  // A left value that may be absent, null, or not a plain object leaves the right one alone
  AssertEqual<
    DeepMerged<[{ k?: { y: number } }, { k: { x: number } }]>,
    { k: { x: number } | { y: number; x: number } }
  >,
  AssertEqual<
    DeepMerged<[{ k: { y: number } | Date | null }, { k: { x: number } }]>,
    { k: { x: number } | { y: number; x: number } }
  >,
  // A rest element first
  AssertEqual<DeepMerged<[...{ b: number }[], { a: string }]>, { a: string; b?: number }>,
  // Null and undefined elements are skipped
  AssertEqual<DeepMerged<[{ a: 1 }, undefined, null, { b: 2 }]>, { a: 1; b: 2 }>,
]

/** The policy is read from the options. */
const merged = deepMerge([{ l: [{ x: 1 }] }, { l: [{ y: 2 }] }], {
  arrayMergePolicy: "merge",
})

export type MergeInferenceCases = [
  AssertEqual<typeof merged, { l: ({ x: number } | { y: number } | { x: number; y: number })[] }>,
]

test("deepMerge: arrays and other iterables are rejected by the type", () => {
  // @ts-expect-error
  deepMerge([[1, 2], [3]])
  // @ts-expect-error
  deepMerge([{ a: 1 }, new Map([["a", 1]])])
})

type Mode = { mode: "a"; a: number } | { mode: "b"; b: string }

export type MergeUnionCases = [
  // A union merges member by member
  AssertEqual<
    DeepMerged<[{ debug: boolean }, Mode]>,
    { debug: boolean; mode: "a"; a: number } | { debug: boolean; mode: "b"; b: string }
  >,
]
