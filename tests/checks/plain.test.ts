import { test } from "node:test"
import assert from "node:assert"
import { isPlainObject } from "@/checks/plain.js"

test("isPlainObject: should return true for plain objects", () => {
  assert.strictEqual(isPlainObject({}), true)
  assert.strictEqual(isPlainObject({ a: 1 }), true)
  assert.strictEqual(isPlainObject({ foo: "bar", nested: {} }), true)
})

test("isPlainObject: should return false for null and undefined", () => {
  assert.strictEqual(isPlainObject(null), false)
  assert.strictEqual(isPlainObject(undefined), false)
})

test("isPlainObject: should return false for arrays", () => {
  assert.strictEqual(isPlainObject([]), false)
  assert.strictEqual(isPlainObject([1, 2, 3]), false)
})

test("isPlainObject: should return false for functions", () => {
  assert.strictEqual(
    isPlainObject(() => {}),
    false
  )
  assert.strictEqual(
    isPlainObject(() => {}),
    false
  )
})

test("isPlainObject: should return false for Date and RegExp", () => {
  assert.strictEqual(isPlainObject(new Date()), false)
  assert.strictEqual(isPlainObject(/test/), false)
})

test("isPlainObject: should return false for primitives", () => {
  assert.strictEqual(isPlainObject(""), false)
  assert.strictEqual(isPlainObject(0), false)
  assert.strictEqual(isPlainObject(true), false)
  assert.strictEqual(isPlainObject(Symbol("x")), false)
})
