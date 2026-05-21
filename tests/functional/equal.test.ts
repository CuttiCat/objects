import { test } from "node:test"
import assert from "node:assert"
import { deepEqual } from "@/functional/equal.js"

test("deepEqual: primitives and Object.is edge cases", () => {
  assert.strictEqual(deepEqual(1, 1), true)
  assert.strictEqual(deepEqual("a", "a"), true)
  assert.strictEqual(deepEqual(true, false), false)
  assert.strictEqual(deepEqual(Number.NaN, Number.NaN), true)
  assert.strictEqual(deepEqual(0, -0), false)
})

test("deepEqual: null and undefined", () => {
  assert.strictEqual(deepEqual(null, null), true)
  assert.strictEqual(deepEqual(undefined, undefined), true)
  assert.strictEqual(deepEqual(null, undefined), false)
  assert.strictEqual(deepEqual(1, null), false)
})

test("deepEqual: same reference for non-plain objects", () => {
  const date = new Date(1_000)
  const regex = /test/u
  const array = [1, 2]

  assert.strictEqual(deepEqual(date, date), true)
  assert.strictEqual(deepEqual(regex, regex), true)
  assert.strictEqual(deepEqual(array, array), true)
})

test("deepEqual: Date values by getTime", () => {
  assert.strictEqual(deepEqual(new Date(0), new Date(0)), true)
  assert.strictEqual(deepEqual(new Date(0), new Date(1)), false)
})

test("deepEqual: plain objects shallow and nested", () => {
  assert.strictEqual(deepEqual({ a: 1 }, { a: 1 }), true)
  assert.strictEqual(deepEqual({ a: 1 }, { a: 2 }), false)
  assert.strictEqual(deepEqual({ a: { b: 2 }, c: 3 }, { a: { b: 2 }, c: 3 }), true)
  assert.strictEqual(deepEqual({ a: { b: 2 } }, { a: { b: 3 } }), false)
})

test("deepEqual: distinguishes missing keys from undefined", () => {
  assert.strictEqual(deepEqual({}, { a: undefined }), false)
  assert.strictEqual(deepEqual({ a: undefined }, { a: undefined }), true)
})

test("deepEqual: arrays", () => {
  assert.strictEqual(deepEqual([1, 2, 3], [1, 2, 3]), true)
  assert.strictEqual(deepEqual([1, { x: 2 }], [1, { x: 2 }]), true)
  assert.strictEqual(deepEqual([1, 2], [1, 2, 3]), false)
  assert.strictEqual(deepEqual([1, 2], [2, 1]), false)
})

test("deepEqual: array vs plain object", () => {
  assert.strictEqual(deepEqual([], {}), false)
  assert.strictEqual(deepEqual([1], { 0: 1 }), false)
})

test("deepEqual: non-plain objects are not value-compared", () => {
  assert.strictEqual(deepEqual(new Date(0), new Date(0)), true)
  assert.strictEqual(deepEqual(/a/u, /a/u), false)
  assert.strictEqual(deepEqual(Object.create(null), Object.create(null)), false)
})

test("deepEqual: nested Date in plain object", () => {
  assert.strictEqual(deepEqual({ createdAt: new Date(42) }, { createdAt: new Date(42) }), true)
  assert.strictEqual(deepEqual({ createdAt: new Date(42) }, { createdAt: new Date(43) }), false)
})

test("deepEqual: nullAsUndefined treats null and undefined as equal", () => {
  const opts = { nullAsUndefined: true }

  assert.strictEqual(deepEqual(null, undefined), false)
  assert.strictEqual(deepEqual(null, undefined, opts), true)
  assert.strictEqual(deepEqual({ a: null }, { a: undefined }, opts), true)
  assert.strictEqual(deepEqual([null], [undefined], opts), true)
  assert.strictEqual(deepEqual(0, null, opts), false)
})

test("deepEqual: missingKeyAsUndefined treats absent keys like undefined", () => {
  const opts = { missingKeyAsUndefined: true }

  assert.strictEqual(deepEqual({}, { a: undefined }), false)
  assert.strictEqual(deepEqual({}, { a: undefined }, opts), true)
  assert.strictEqual(deepEqual({ a: 1 }, { a: 1, b: undefined }, opts), true)
  assert.strictEqual(deepEqual({ a: 1 }, { a: 2 }, opts), false)
  assert.strictEqual(
    deepEqual({ nested: { x: 1 } }, { nested: { x: 1, y: undefined } }, opts),
    true
  )
})

test("deepEqual: nullAsUndefined and missingKeyAsUndefined together", () => {
  const opts = { nullAsUndefined: true, missingKeyAsUndefined: true }

  assert.strictEqual(deepEqual({ page: 1 }, { page: 1, sortBy: undefined }, opts), true)
  assert.strictEqual(deepEqual({ sex: null }, {}, opts), true)
})
