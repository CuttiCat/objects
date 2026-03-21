import { test } from "node:test"
import assert from "node:assert"
import { deepMerge } from "@/functional/merge.js"

test("deepMerge: merges shallow objects", () => {
  const result = deepMerge([
    { a: 1, b: 2 },
    { b: 3, c: 4 },
  ])
  assert.deepStrictEqual(result, { a: 1, b: 3, c: 4 })
})

test("deepMerge: merges nested objects", () => {
  const result = deepMerge([{ a: { x: 1, y: 2 } }, { a: { y: 3, z: 4 } }])
  assert.deepStrictEqual(result, { a: { x: 1, y: 3, z: 4 } })
})

test("deepMerge: replaces arrays entirely (default and explicit replace policy)", () => {
  const withoutOptions = deepMerge([{ items: [1, 2] }, { items: [3, 4] }])
  const withExplicitReplace = deepMerge([{ items: [1, 2] }, { items: [3, 4] }], {
    arrayMergePolicy: "replace",
  })
  assert.deepStrictEqual(withoutOptions, { items: [3, 4] })
  assert.deepStrictEqual(withExplicitReplace, { items: [3, 4] })
})

test("deepMerge: shorter right array replaces entire value", () => {
  const result = deepMerge([{ a: [1, 2] }, { a: [3] }])
  assert.deepStrictEqual(result, { a: [3] })
})

test("deepMerge: object left and array right yields array", () => {
  const result = deepMerge([{ a: { x: 1 } }, { a: [1, 2, 3] }])
  assert.deepStrictEqual(result, { a: [1, 2, 3] })
})

test("deepMerge: array left and object right yields object", () => {
  const result = deepMerge([{ a: [1, 2] }, { a: { x: 1 } }])
  assert.deepStrictEqual(result, { a: { x: 1 } })
})

test("deepMerge: skips null and undefined in the objects list", () => {
  const result = deepMerge([{ a: 1 }, undefined, null, { b: 2 }])
  assert.deepStrictEqual(result, { a: 1, b: 2 })
})

test("deepMerge: handles multiple empty objects in the list", () => {
  const result = deepMerge([{}, { a: 1 }, {}])
  assert.deepStrictEqual(result, { a: 1 })
})

test("deepMerge: merges three or more objects in order", () => {
  const result = deepMerge([{ a: 1 }, { b: 2 }, { c: 3 }])
  assert.deepStrictEqual(result, { a: 1, b: 2, c: 3 })
})

test("deepMerge: does not mutate source objects", () => {
  const first = { a: { x: 1 } }
  const second = { a: { y: 2 } }
  const result = deepMerge([first, second])
  assert.deepStrictEqual(first, { a: { x: 1 } })
  assert.deepStrictEqual(second, { a: { y: 2 } })
  assert.deepStrictEqual(result, { a: { x: 1, y: 2 } })
})

test("deepMerge: with arrayMergePolicy merge, merges object arrays by index", () => {
  const result = deepMerge(
    [{ hosts: [{ name: "a" }, { name: "b" }] }, { hosts: [{ port: 1 }, { port: 2 }] }],
    { arrayMergePolicy: "merge" }
  )
  assert.deepStrictEqual(result, {
    hosts: [
      { name: "a", port: 1 },
      { name: "b", port: 2 },
    ],
  })
})

test("deepMerge: with arrayMergePolicy merge, keeps left tail when right is shorter", () => {
  const result = deepMerge([{ items: [1, 2, 3] }, { items: [10] }], {
    arrayMergePolicy: "merge",
  })
  assert.deepStrictEqual(result, { items: [10, 2, 3] })
})

test("deepMerge: with arrayMergePolicy merge, merges nested arrays of objects", () => {
  const result = deepMerge([{ x: [[{ a: 1 }], [{ a: 2 }]] }, { x: [[{ b: 1 }], [{ b: 2 }]] }], {
    arrayMergePolicy: "merge",
  })
  assert.deepStrictEqual(result, { x: [[{ a: 1, b: 1 }], [{ a: 2, b: 2 }]] })
})

test("deepMerge: with arrayMergePolicy merge, right wins for primitives at same index", () => {
  const result = deepMerge([{ n: [1, 2] }, { n: [3, 4] }], { arrayMergePolicy: "merge" })
  assert.deepStrictEqual(result, { n: [3, 4] })
})

test("deepMerge: arrayMergePolicy key in data is not treated as options", () => {
  const result = deepMerge([{ arrayMergePolicy: "replace" as const, x: 1 }])
  assert.deepStrictEqual(result, { arrayMergePolicy: "replace", x: 1 })
})
