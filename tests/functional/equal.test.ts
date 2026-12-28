import assert from "node:assert/strict"
import { test } from "node:test"
import { deepEqual } from "#/functional/equal.ts"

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

test("deepEqual: built-ins are compared by content", () => {
  assert.strictEqual(deepEqual(new Date(0), new Date(0)), true)
  assert.strictEqual(deepEqual(/a/u, /a/u), true)
  assert.strictEqual(deepEqual(/a/u, /a/g), false)
  assert.strictEqual(deepEqual(new Map([[1, { a: 1 }]]), new Map([[1, { a: 1 }]])), true)
  assert.strictEqual(deepEqual(new Map([[1, 1]]), new Map([[1, 2]])), false)
  assert.strictEqual(deepEqual(new Set([1, { a: 1 }]), new Set([{ a: 1 }, 1])), true)
  assert.strictEqual(deepEqual(new Set([1]), new Set([2])), false)
  assert.strictEqual(deepEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2])), true)
  assert.strictEqual(deepEqual(new Uint8Array([1]), new Int8Array([1])), false)
})

test("deepEqual: objects without a prototype are plain", () => {
  const a = Object.assign(Object.create(null), { x: 1 })
  const b = Object.assign(Object.create(null), { x: 1 })
  assert.strictEqual(deepEqual(a, b), true)
})

test("deepEqual: class instances are compared by reference", () => {
  class Point {
    readonly x: number

    constructor(x: number) {
      this.x = x
    }
  }
  assert.strictEqual(deepEqual(new Point(1), new Point(1)), false)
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

test("deepEqual: a hole in an array matches only a hole", () => {
  // biome-ignore lint/suspicious/noSparseArray: the hole is the point
  assert.strictEqual(deepEqual([, 1], [undefined, 1]), false)
  assert.strictEqual(deepEqual(new Array(3), [1, 2, 3]), false)
  assert.strictEqual(deepEqual(new Array(2), new Array(2)), true)
  assert.strictEqual(
    // biome-ignore lint/suspicious/noSparseArray: the hole is the point
    deepEqual([, 1], [undefined, 1], { missingKeyAsUndefined: true }),
    true
  )
})

test("deepEqual: each object element of a Set matches a different one", () => {
  const twice = new Set([{ x: 1 }, { x: 1 }])
  const mixed = new Set([{ x: 1 }, { y: 2 }])
  assert.strictEqual(deepEqual(twice, mixed), false)
  assert.strictEqual(deepEqual(mixed, twice), false)
  assert.strictEqual(deepEqual(mixed, new Set([{ y: 2 }, { x: 1 }])), true)
})

test("deepEqual: cyclic structures", () => {
  type Node = { value: number; next?: Node }
  const a: Node = { value: 1 }
  a.next = a
  const b: Node = { value: 1 }
  b.next = b
  const c: Node = { value: 2 }
  c.next = c
  assert.strictEqual(deepEqual(a, b), true)
  assert.strictEqual(deepEqual(a, c), false)
})

test("deepEqual: missingKeyAsUndefined reads own enumerable properties only", () => {
  const options = { missingKeyAsUndefined: true }
  assert.strictEqual(deepEqual({}, { constructor: undefined }, options), true)
  assert.strictEqual(deepEqual({}, JSON.parse('{"__proto__": {}}'), options), false)
})

test("deepEqual: a non-enumerable key is not compared, in either order", () => {
  const hidden = Object.defineProperty({ y: 9, z: 1 }, "x", { value: 1, enumerable: false })
  assert.strictEqual(deepEqual({ x: 1, z: 1 }, hidden), false)
  assert.strictEqual(deepEqual(hidden, { x: 1, z: 1 }), false)
})

test("deepEqual: invalid dates are equal", () => {
  assert.strictEqual(deepEqual(new Date(Number.NaN), new Date(Number.NaN)), true)
})

test("deepEqual: shared references are compared once", () => {
  const build = (depth: number) => {
    let node: object = { leaf: 1 }
    for (let level = 0; level < depth; level++) node = { left: node, right: node }
    return node
  }
  const started = performance.now()
  assert.strictEqual(deepEqual(build(40), build(40)), true)
  assert.ok(performance.now() - started < 1000)
})

test("deepEqual: a pair taken as equal inside a cycle is not remembered when it is not", () => {
  // Matching p1 with q1 takes the pair as equal on the way back from c and d, then fails on k.
  // Remembering c and d as equal then would wrongly match p2 with q2.
  type Parent = { child: { back?: Parent }; k: number }
  const c: { back?: Parent } = {}
  const d: { back?: Parent } = {}
  const p1: Parent = { child: c, k: 1 }
  const q1: Parent = { child: d, k: 2 }
  c.back = p1
  d.back = q1
  const p2: Parent = { child: c, k: 2 }
  const q2: Parent = { child: d, k: 1 }
  assert.strictEqual(deepEqual(new Set([p1, p2]), new Set([q1, q2])), false)
})

test("deepEqual: shared references inside a cycle are compared once", () => {
  const build = (depth: number) => {
    const root: { child?: object } = {}
    let node: object = { leaf: 1 }
    for (let level = 0; level < depth; level++) node = { left: node, right: node, root }
    root.child = node
    return root
  }
  const started = performance.now()
  assert.strictEqual(deepEqual(build(30), build(30)), true)
  assert.ok(performance.now() - started < 1000)
})
