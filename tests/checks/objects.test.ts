import assert from "node:assert/strict"
import { test } from "node:test"
import { isObject, isPlainObject } from "#/checks/objects.ts"

test("isObject accepts plain objects, arrays, built-ins, and class instances", () => {
  class Point {}
  for (const value of [{}, Object.create(null), [], new Date(), new Map(), /a/u, new Point()]) {
    assert.strictEqual(isObject(value), true)
  }
})

test("isObject rejects null, primitives, and functions", () => {
  for (const value of [null, undefined, "", "a", 0, 1n, true, Symbol("x"), () => {}, class {}]) {
    assert.strictEqual(isObject(value), false)
  }
})

test("isObject narrows the type so that any key can be read", () => {
  const value: unknown = { id: 1 }
  assert.ok(isObject(value))
  const id: unknown = value.id
  assert.strictEqual(id, 1)
})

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
