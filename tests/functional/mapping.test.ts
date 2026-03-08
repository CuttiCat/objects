import { test } from "node:test"
import assert from "node:assert"
import { mapKeys, mapValues, mapEntries } from "@/functional/mapping.js"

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
  const result = mapValues({ a: 1, b: 2 }, v => (v as number) * 2)
  assert.deepStrictEqual(result, { a: 2, b: 4 })
})

test("mapValues: should preserve keys", () => {
  const result = mapValues({ x: "a", y: "b" }, v => (v as string).toUpperCase())
  assert.deepStrictEqual(result, { x: "A", y: "B" })
})

test("mapEntries: should transform both keys and values", () => {
  const result = mapEntries({ a: 1, b: 2 }, (k, v) => [k.toUpperCase(), (v as number) + 1])
  assert.deepStrictEqual(result, { A: 2, B: 3 })
})

test("mapEntries: should handle empty object", () => {
  const result = mapEntries({}, (k, v) => [k, v])
  assert.deepStrictEqual(result, {})
})
