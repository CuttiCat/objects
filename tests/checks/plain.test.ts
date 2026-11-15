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
    isPlainObject(function named() {}),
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

test("isPlainObject: objects without a prototype are plain", () => {
  assert.strictEqual(isPlainObject(Object.create(null)), true)
  assert.strictEqual(isPlainObject(JSON.parse('{"a":1}')), true)
})

test("isPlainObject: built-ins and class instances are not plain", () => {
  class Point {}
  for (const value of [new Date(), new Map(), new Set(), /a/u, new Point(), [], () => {}]) {
    assert.strictEqual(isPlainObject(value), false)
  }
})

test("isPlainObject: arguments is not a plain object", () => {
  function args(..._values: unknown[]) {
    // biome-ignore lint/complexity/noArguments: the arguments object is the point
    return arguments
  }
  assert.strictEqual(isPlainObject(args(1, 2)), false)
})

test("isPlainObject: a literal with Symbol.toStringTag is plain", () => {
  assert.strictEqual(isPlainObject({ [Symbol.toStringTag]: "Config", a: 1 }), true)
})

test("isPlainObject: runs no getter of the object", () => {
  const object = {
    get [Symbol.toStringTag](): string {
      throw new Error("read")
    },
  }
  assert.strictEqual(isPlainObject(object), true)
  assert.strictEqual(isPlainObject({ [Symbol.toStringTag]: "Arguments", a: 1 }), true)
  assert.strictEqual(isPlainObject({ callee: 1 }), true)
})
