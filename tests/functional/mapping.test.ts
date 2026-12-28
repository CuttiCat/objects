import assert from "node:assert/strict"
import { test } from "node:test"
import type { AssertEqual } from "@cutticat/types"
import {
  type Entry,
  entries,
  fromEntries,
  keys,
  mapEntries,
  mapKeys,
  mapValues,
} from "#/functional/mapping.ts"

test("mapKeys: should transform keys", () => {
  const result = mapKeys({ foo: 1, bar: 2 }, k => k.toUpperCase())
  assert.deepStrictEqual(result, { FOO: 1, BAR: 2 })
})

test("mapKeys: should preserve values", () => {
  const obj = { a: "x", b: "y" }
  const result = mapKeys(obj, k => `key_${k}`)
  assert.deepStrictEqual(result, { key_a: "x", key_b: "y" })
})

test("mapValues: should transform values", () => {
  const result = mapValues({ a: 1, b: 2 }, v => v * 2)
  assert.deepStrictEqual(result, { a: 2, b: 4 })
})

test("mapValues: should preserve keys", () => {
  const result = mapValues({ x: "a", y: "b" }, v => v.toUpperCase())
  assert.deepStrictEqual(result, { x: "A", y: "B" })
})

test("mapEntries: should transform both keys and values", () => {
  const result = mapEntries({ a: 1, b: 2 }, (k, v) => [k.toUpperCase(), v + 1])
  assert.deepStrictEqual(result, { A: 2, B: 3 })
})

test("mapEntries: should handle empty object", () => {
  const result = mapEntries({}, (k, v) => [k, v])
  assert.deepStrictEqual(result, {})
})

test("mapKeys: number keys arrive as strings", () => {
  assert.deepStrictEqual(
    mapKeys({ 1: "x" }, key => typeof key),
    { string: "x" }
  )
})

test("mapValues: the key comes second", () => {
  assert.deepStrictEqual(
    mapValues({ a: 1, b: 2 }, (value, key) => `${key}${value}`),
    { a: "a1", b: "b2" }
  )
})

test("keys, entries, fromEntries", () => {
  assert.deepStrictEqual(keys({ a: 1, b: 2 }), ["a", "b"])
  assert.deepStrictEqual(entries({ a: 1, b: "x" }), [
    ["a", 1],
    ["b", "x"],
  ])
  assert.deepStrictEqual(
    fromEntries([
      ["a", 1],
      ["b", "x"],
    ]),
    { a: 1, b: "x" }
  )
})

test("fromEntries: a __proto__ key stays a plain property", () => {
  const result = fromEntries([["__proto__", { polluted: true }]])
  assert.strictEqual(Object.getPrototypeOf(result), Object.prototype)
})

const sample = { a: 1, b: "x" }

/** Values typed by the callbacks. */
const doubled = mapValues({ a: 1, b: 2 }, value => value * 2)
const renamed = mapKeys(sample, key => key.toUpperCase())
const prefixed = mapKeys(sample, key => `x_${key}` as const)
const built = fromEntries([
  ["a", 1],
  ["b", "x"],
])

export type MappingTypeCases = [
  AssertEqual<typeof doubled, { a: number; b: number }>,
  AssertEqual<typeof renamed, Record<string, string | number>>,
  AssertEqual<typeof prefixed, Partial<Record<"x_a" | "x_b", string | number>>>,
  AssertEqual<ReturnType<typeof keys<typeof sample>>, ("a" | "b")[]>,
  AssertEqual<ReturnType<typeof entries<typeof sample>>, (["a", number] | ["b", string])[]>,
  AssertEqual<typeof built, { a: 1; b: "x" }>,
]

function oneOfSeveral(key: "a" | "b") {
  return fromEntries([[key, 1]])
}

export type FromEntriesUnionCases = [
  // Only one of the keys is set
  AssertEqual<ReturnType<typeof oneOfSeveral>, { a?: 1; b?: 1 }>,
]

// Arrays, `Map`, and `Set` have methods of their own for this; the result would be an object
test("map functions, keys, entries: arrays and collections are rejected by the type", () => {
  // @ts-expect-error
  mapValues([1, 2], value => value * 2)
  // @ts-expect-error
  mapKeys([1, 2], key => key)
  // @ts-expect-error
  mapEntries(new Map([["a", 1]]), (key, value) => [key, value])
  // @ts-expect-error
  entries([1, 2])
  // @ts-expect-error
  keys(new Set([1]))
})

type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number }
function shapeValues(shape: Shape) {
  return mapValues(shape, value => value)
}
const symbolKey = Symbol("key")

export type UnionAndSymbolCases = [
  // The callback sees the values of every member
  AssertEqual<
    Parameters<Parameters<typeof mapValues<Shape, unknown>>[1]>[0],
    "circle" | "square" | number
  >,
  AssertEqual<ReturnType<typeof keys<Shape>>, ("kind" | "radius" | "side")[]>,
  AssertEqual<
    ReturnType<typeof entries<Shape>>,
    (["kind", "circle"] | ["radius", number] | ["kind", "square"] | ["side", number])[]
  >,
  // Symbol keys are not entries
  AssertEqual<Entry<{ a: number; [symbolKey]: boolean }>, ["a", number]>,
  AssertEqual<
    ReturnType<typeof shapeValues>,
    | { kind: "circle" | "square" | number; radius: "circle" | "square" | number }
    | { kind: "circle" | "square" | number; side: "circle" | "square" | number }
  >,
]
