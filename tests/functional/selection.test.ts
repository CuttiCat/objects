import { test } from "node:test"
import assert from "node:assert"
import { pick, omit, pickBy, omitBy, compact } from "@/functional/selection.js"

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
