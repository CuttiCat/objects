import { test } from "node:test"
import assert from "node:assert"
import { isEmpty } from "@/checks/empty.js"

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
