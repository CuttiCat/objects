import assert from "node:assert/strict"
import { test } from "node:test"
import { isEmpty } from "#/checks/empty.ts"

test("isEmpty: should return true for empty primitives", () => {
  assert.strictEqual(isEmpty(""), true)
  assert.strictEqual(isEmpty(null), true)
  assert.strictEqual(isEmpty(undefined), true)
})

test("isEmpty: should return true for empty array and object", () => {
  assert.strictEqual(isEmpty([]), true)
  assert.strictEqual(isEmpty({}), true)
})

test("isEmpty: should return false for non-empty primitives", () => {
  assert.strictEqual(isEmpty("hello"), false)
  assert.strictEqual(isEmpty(42), false)
  assert.strictEqual(isEmpty(true), false)
})

test("isEmpty: should return false for non-empty array and object", () => {
  assert.strictEqual(isEmpty([1, 2, 3]), false)
  assert.strictEqual(isEmpty({ a: 1 }), false)
})

test("isEmpty: array is empty only when ALL items are empty", () => {
  assert.strictEqual(isEmpty([""]), true)
  assert.strictEqual(isEmpty(["", ""]), true)
  assert.strictEqual(isEmpty([[], []]), true)
  assert.strictEqual(isEmpty([{}, {}]), true)
  assert.strictEqual(isEmpty(["", 1]), false)
  assert.strictEqual(isEmpty([1, ""]), false)
})

test("isEmpty: object is empty only when ALL values are empty", () => {
  assert.strictEqual(isEmpty({ a: "" }), true)
  assert.strictEqual(isEmpty({ a: "", b: "" }), true)
  assert.strictEqual(isEmpty({ a: [], b: {} }), true)
  assert.strictEqual(isEmpty({ a: "", b: 1 }), false)
  assert.strictEqual(isEmpty({ a: 1, b: "" }), false)
})

test("isEmpty: should respect ignore.emptyStrings", () => {
  assert.strictEqual(isEmpty("", { ignore: { emptyStrings: true } }), false)
})

test("isEmpty: should respect count.zeroNumbers", () => {
  assert.strictEqual(isEmpty(0, { count: { zeroNumbers: true } }), true)
  assert.strictEqual(isEmpty(0, { count: { zeroNumbers: false } }), false)
})

test("isEmpty: should respect count.blankStrings", () => {
  assert.strictEqual(isEmpty("   ", { count: { blankStrings: true } }), true)
  assert.strictEqual(isEmpty("   ", { count: { blankStrings: false } }), false)
})

test("isEmpty: should respect noRecursive", () => {
  assert.strictEqual(isEmpty({ a: "" }, { noRecursive: true }), false)
  assert.strictEqual(isEmpty({ a: "" }, { noRecursive: false }), true)
})

test("isEmpty: Map and Set by their entries", () => {
  assert.strictEqual(isEmpty(new Map()), true)
  assert.strictEqual(isEmpty(new Set()), true)
  assert.strictEqual(isEmpty(new Map([[1, 2]])), false)
  assert.strictEqual(isEmpty(new Set([1])), false)
  assert.strictEqual(isEmpty(new Map([["a", ""]])), true)
  assert.strictEqual(isEmpty(new Set([""]), { noRecursive: true }), false)
  assert.strictEqual(isEmpty(new Map(), { ignore: { emptyCollections: true } }), false)
})

test("isEmpty: built-ins and class instances are never empty", () => {
  class Box {}
  assert.strictEqual(isEmpty(new Date()), false)
  assert.strictEqual(isEmpty(/a/u), false)
  assert.strictEqual(isEmpty(new Box()), false)
  assert.strictEqual(isEmpty({ at: new Date() }), false)
})

test("isEmpty: objects without a prototype are plain objects", () => {
  assert.strictEqual(isEmpty(Object.create(null)), true)
})

test("isEmpty: typed arrays count like arrays", () => {
  assert.strictEqual(isEmpty(new Uint8Array(0)), true)
  assert.strictEqual(isEmpty(new Uint8Array(2)), false)
  assert.strictEqual(isEmpty(new Uint8Array(2), { count: { zeroNumbers: true } }), true)
  assert.strictEqual(isEmpty(new Uint8Array(0), { ignore: { emptyArrays: true } }), false)
})

test("isEmpty: a container that only leads back to itself is empty", () => {
  const empty: Record<string, unknown> = { a: "" }
  empty.self = empty
  const full: Record<string, unknown> = { a: 1 }
  full.self = full
  assert.strictEqual(isEmpty(empty), true)
  assert.strictEqual(isEmpty(full), false)
})

test("isEmpty: a hole in an array counts as undefined", () => {
  assert.strictEqual(isEmpty(new Array(1)), true)
  assert.strictEqual(isEmpty(new Array(1), { ignore: { undefined: true } }), false)
  assert.strictEqual(isEmpty(new Array(1), { ignore: { emptyArrays: true } }), true)
  assert.strictEqual(isEmpty([undefined], { ignore: { emptyArrays: true } }), true)
})

test("isEmpty: ignore.emptyStrings decides for an empty string over count.blankStrings", () => {
  const options = { ignore: { emptyStrings: true }, count: { blankStrings: true } }
  assert.strictEqual(isEmpty("", options), false)
  assert.strictEqual(isEmpty("  ", options), true)
})
