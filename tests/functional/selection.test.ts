import assert from "node:assert/strict"
import { test } from "node:test"
import type { AssertEqual } from "@cutticat/types"
import {
  compact,
  deepCompact,
  deepOmitUndefined,
  omit,
  omitBy,
  omitUndefined,
  pick,
  pickBy,
} from "#/functional/selection.ts"

test("pick: should select specified keys", () => {
  const result = pick({ a: 1, b: 2, c: 3 }, ["a", "c"])
  assert.deepStrictEqual(result, { a: 1, c: 3 })
})

test("pick: should ignore non-existent keys", () => {
  const obj: Record<string, number> = { a: 1, b: 2 }
  const result = pick(obj, ["a", "z"])
  assert.deepStrictEqual(result, { a: 1 })
})

test("pick: should return empty object for empty keys", () => {
  const result = pick({ a: 1, b: 2 }, [])
  assert.deepStrictEqual(result, {})
})

test("omit: should exclude specified keys", () => {
  const result = omit({ a: 1, b: 2, c: 3 }, ["b"])
  assert.deepStrictEqual(result, { a: 1, c: 3 })
})

test("omit: should return full object when omitting non-existent keys", () => {
  const obj: Record<string, number> = { a: 1, b: 2 }
  const result = omit(obj, ["z"])
  assert.deepStrictEqual(result, { a: 1, b: 2 })
})

test("omit: should return empty object when omitting all keys", () => {
  const result = omit({ a: 1, b: 2 }, ["a", "b"])
  assert.deepStrictEqual(result, {})
})

test("pickBy: should select entries matching predicate", () => {
  const result = pickBy({ a: 1, b: 0, c: 2 }, (_, v) => v > 0)
  assert.deepStrictEqual(result, { a: 1, c: 2 })
})

test("pickBy: should pass key to predicate", () => {
  const result = pickBy({ foo: 1, bar: 2, baz: 3 }, k => k.startsWith("ba"))
  assert.deepStrictEqual(result, { bar: 2, baz: 3 })
})

test("omitBy: should exclude entries matching predicate", () => {
  const result = omitBy({ a: 1, b: null, c: 2 }, (_, v) => v == null)
  assert.deepStrictEqual(result, { a: 1, c: 2 })
})

test("omitBy: should exclude undefined", () => {
  const result = omitBy({ a: 1, b: undefined, c: 2 }, (_, v) => v == null)
  assert.deepStrictEqual(result, { a: 1, c: 2 })
})

test("compact: should remove null and undefined", () => {
  const result = compact({ a: 1, b: null, c: undefined, d: 2 })
  assert.deepStrictEqual(result, { a: 1, d: 2 })
})

test("compact: should preserve other falsy values", () => {
  const result = compact({ a: 0, b: "", c: false, d: null })
  assert.deepStrictEqual(result, { a: 0, b: "", c: false })
})

test("deepCompact: should remove nested null and undefined", () => {
  const result = deepCompact({
    a: 1,
    b: { c: undefined, d: null, e: 2 },
    f: { g: { h: undefined, i: 3 } },
  } as object)
  assert.deepStrictEqual(result, { a: 1, b: { e: 2 }, f: { g: { i: 3 } } })
})

test("deepCompact: matches compact on flat object", () => {
  const input = { a: 1, b: null, c: undefined, d: 2 }
  assert.deepStrictEqual(deepCompact(input), compact(input))
})

test("deepCompact: should filter null and undefined from arrays", () => {
  assert.deepStrictEqual(deepCompact({ x: [1, null, 2, undefined, 3] } as object), {
    x: [1, 2, 3],
  })
})

test("deepCompact: should recurse into array elements", () => {
  assert.deepStrictEqual(deepCompact({ items: [{ a: 1, b: undefined }, { c: 2 }] } as object), {
    items: [{ a: 1 }, { c: 2 }],
  })
})

test("deepCompact: should leave Date and RegExp instances unchanged", () => {
  const d = new Date(0)
  const r = /x/
  const result = deepCompact({ d, r, o: { x: undefined } } as object)
  assert.deepStrictEqual(result, { d, r, o: {} })
})

const tag = Symbol("tag")

test("pick and omit: symbol keys", () => {
  const object = { [tag]: 1, a: 2 }
  assert.deepStrictEqual(pick(object, [tag]), { [tag]: 1 })
  assert.deepStrictEqual(omit(object, ["a"]), { [tag]: 1 })
})

test("pickBy: typed key and value", () => {
  const result = pickBy({ a: 1, b: 0 }, (key, value) => key === "a" && value > 0)
  assert.deepStrictEqual(result, { a: 1 })
})

test("compact: arrays lose elements", () => {
  assert.deepStrictEqual(compact([1, null, 2, undefined]), [1, 2])
})

test("compact: symbol keys stay", () => {
  assert.deepStrictEqual(compact({ [tag]: 1, a: null }), { [tag]: 1 })
})

test("omitUndefined: keeps null", () => {
  assert.deepStrictEqual(omitUndefined({ a: 1, b: undefined, c: null }), { a: 1, c: null })
})

test("deepOmitUndefined: every level of plain objects and arrays", () => {
  const at = new Date(0)
  assert.deepStrictEqual(
    deepOmitUndefined({ a: { b: undefined, c: null }, d: [1, undefined], at }),
    {
      a: { c: null },
      d: [1],
      at,
    }
  )
})

test("deepCompact: objects without a prototype are entered", () => {
  const value = Object.assign(Object.create(null), { a: null, b: 1 })
  assert.deepStrictEqual({ ...deepCompact({ value }).value }, { b: 1 })
})

test("compact: a __proto__ key stays a plain property", () => {
  const result = compact(JSON.parse('{"__proto__": {"polluted": true}, "a": null}')) as object
  assert.strictEqual(Object.getPrototypeOf(result), Object.prototype)
  assert.strictEqual(Object.hasOwn(result, "__proto__"), true)
})

declare const options: { a: string | undefined; b: number | null; c: boolean }

export type SelectionTypeCases = [
  AssertEqual<ReturnType<typeof compact<typeof options>>, { a?: string; b?: number; c: boolean }>,
  AssertEqual<
    ReturnType<typeof omitUndefined<typeof options>>,
    { a?: string; b: number | null; c: boolean }
  >,
  AssertEqual<ReturnType<typeof compact<(string | null)[]>>, string[]>,
  AssertEqual<
    ReturnType<typeof deepCompact<{ a: { b: 1 | null }[] | undefined }>>,
    { a?: { b?: 1 }[] }
  >,
  AssertEqual<Parameters<Parameters<typeof pickBy<{ 1: "x"; a: number }>>[1]>[0], "1" | "a">,
  AssertEqual<ReturnType<typeof pick<{ a: 1; b: 2 }, "a">>, { a: 1 }>,
]

test("omit: number keys match the string keys of the object", () => {
  assert.deepStrictEqual(omit({ 1: "a", b: 2 }, [1]), { b: 2 })
})

test("pick: a non-enumerable property is skipped, as omit skips it", () => {
  const object = Object.defineProperty({ a: 1 }, "hidden", { value: 2, enumerable: false })
  assert.deepStrictEqual(pick(object as { a: number; hidden: number }, ["a", "hidden"]), { a: 1 })
})

test("compact: objects other than arrays and plain objects are returned as they are", () => {
  const map = new Map([["a", 1]])
  const at = new Date(0)
  assert.strictEqual(compact(map), map)
  assert.strictEqual(omitUndefined(at), at)
})

// Arrays, `Map`, and `Set` have methods of their own for this; the result would be an object
test("pick, omit, pickBy, omitBy: arrays and collections are rejected by the type", () => {
  // @ts-expect-error
  pick([1, 2], [0])
  // @ts-expect-error
  omit([1, 2], [0])
  // @ts-expect-error
  pickBy(new Map([["a", 1]]), () => true)
  // @ts-expect-error
  omitBy(new Set([1]), () => true)
})

test("pick: a generic object is accepted", () => {
  function pickId<T extends { id: string }>(value: T): Pick<T, "id"> {
    return pick(value, ["id"])
  }
  assert.deepStrictEqual(pickId({ id: "a", name: "b" }), { id: "a" })
})

type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number }

export type UnionSelectionCases = [
  // Each member keeps the keys of its own
  AssertEqual<ReturnType<typeof omit<Shape, "kind">>, { radius: number } | { side: number }>,
]
