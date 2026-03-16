import { test } from "node:test"
import assert from "node:assert"
import { deepMerge } from "@/functional/merge.js"

test("deepMerge: should merge shallow objects", () => {
  const result = deepMerge({ a: 1, b: 2 }, { b: 3, c: 4 })
  assert.deepStrictEqual(result, { a: 1, b: 3, c: 4 })
})

test("deepMerge: should merge nested objects recursively", () => {
  const result = deepMerge({ a: { x: 1, y: 2 } }, { a: { y: 3, z: 4 } })
  assert.deepStrictEqual(result, { a: { x: 1, y: 3, z: 4 } })
})

test("deepMerge: should replace arrays entirely", () => {
  const result = deepMerge({ items: [1, 2] }, { items: [3, 4] })
  assert.deepStrictEqual(result, { items: [3, 4] })
})

test("deepMerge: should replace array when merging with object that has new array", () => {
  const result = deepMerge({ a: [1, 2] }, { a: [3] })
  assert.deepStrictEqual(result, { a: [3] })
})

test("deepMerge: should replace object with array", () => {
  const result = deepMerge({ a: { x: 1 } }, { a: [1, 2, 3] })
  assert.deepStrictEqual(result, { a: [1, 2, 3] })
})

test("deepMerge: should replace array with object", () => {
  const result = deepMerge({ a: [1, 2] }, { a: { x: 1 } })
  assert.deepStrictEqual(result, { a: { x: 1 } })
})

test("deepMerge: should skip null and undefined in arguments", () => {
  const result = deepMerge({ a: 1 }, undefined, null, { b: 2 })
  assert.deepStrictEqual(result, { a: 1, b: 2 })
})

test("deepMerge: should handle empty objects", () => {
  const result = deepMerge({}, { a: 1 }, {})
  assert.deepStrictEqual(result, { a: 1 })
})

test("deepMerge: should merge three or more objects", () => {
  const result = deepMerge({ a: 1 }, { b: 2 }, { c: 3 })
  assert.deepStrictEqual(result, { a: 1, b: 2, c: 3 })
})

test("deepMerge: should not mutate source objects", () => {
  const first = { a: { x: 1 } }
  const second = { a: { y: 2 } }
  const result = deepMerge(first, second)
  assert.deepStrictEqual(first, { a: { x: 1 } })
  assert.deepStrictEqual(second, { a: { y: 2 } })
  assert.deepStrictEqual(result, { a: { x: 1, y: 2 } })
})
