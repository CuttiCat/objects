import { test } from "node:test"
import assert from "node:assert"
import { pick, omit, pickBy, omitBy, compact, deepCompact } from "@/functional/selection.js"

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
  const result = pickBy({ a: 1, b: 0, c: 2 }, (_, v) => (v as number) > 0)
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
