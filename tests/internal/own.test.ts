import assert from "node:assert/strict"
import { test } from "node:test"
import { defineValue, isOwnEnumerable, ownKeys, readValue, toOwnKey } from "#/internal/own.ts"

test("ownKeys: own enumerable string and symbol keys", () => {
  const tag = Symbol("tag")
  const object = Object.defineProperty({ a: 1, [tag]: 2 }, "hidden", { value: 3 })
  assert.deepStrictEqual(ownKeys(object), ["a", tag])
  assert.deepStrictEqual(ownKeys(Object.create({ inherited: 1 })), [])
})

test("isOwnEnumerable: a number key is looked up as its string", () => {
  assert.strictEqual(isOwnEnumerable({ 1: "a" }, 1), true)
  assert.strictEqual(isOwnEnumerable({}, "toString"), false)
})

test("toOwnKey: numbers become strings, other keys stay", () => {
  const tag = Symbol("tag")
  assert.strictEqual(toOwnKey(1), "1")
  assert.strictEqual(toOwnKey("a"), "a")
  assert.strictEqual(toOwnKey(tag), tag)
})

test("defineValue: __proto__ becomes a plain property", () => {
  const target = {}
  defineValue(target, "__proto__", { polluted: true })
  assert.strictEqual(Object.getPrototypeOf(target), Object.prototype)
  assert.deepStrictEqual(readValue(target, "__proto__"), { polluted: true })
})
