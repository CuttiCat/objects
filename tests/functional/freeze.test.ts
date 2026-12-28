import assert from "node:assert/strict"
import { test } from "node:test"
import type { AssertEqual } from "@cutticat/types"
import { deepFreeze } from "#/functional/freeze.ts"

test("deepFreeze: freezes every level of plain objects and arrays", () => {
  const value = deepFreeze({ a: { b: [1, { c: 2 }] } })
  assert.strictEqual(Object.isFrozen(value), true)
  assert.strictEqual(Object.isFrozen(value.a), true)
  assert.strictEqual(Object.isFrozen(value.a.b), true)
  assert.strictEqual(Object.isFrozen(value.a.b[1]), true)
})

test("deepFreeze: leaves built-ins and class instances as they are", () => {
  const at = new Date(0)
  const tags = new Set(["a"])
  deepFreeze({ at, tags })
  assert.strictEqual(Object.isFrozen(at), false)
  assert.strictEqual(Object.isFrozen(tags), false)
})

test("deepFreeze: survives cycles", () => {
  const value: { self?: unknown } = {}
  value.self = value
  assert.strictEqual(Object.isFrozen(deepFreeze(value)), true)
})

test("deepFreeze: returns primitives as they are", () => {
  assert.strictEqual(deepFreeze(1), 1)
})

const config = { server: { port: 80 }, hosts: ["a"] }

const frozen = deepFreeze(config)

export type FreezeCases = [
  // Every level is read-only, the array included
  AssertEqual<
    typeof frozen,
    { readonly server: { readonly port: number }; readonly hosts: readonly string[] }
  >,
]

test("deepFreeze: accessors are not read", () => {
  let reads = 0
  const object = {
    get value() {
      reads++
      return { nested: 1 }
    },
  }
  deepFreeze(object)
  assert.strictEqual(reads, 0)
})

test("deepFreeze: values under symbol keys are frozen", () => {
  const tag = Symbol("tag")
  const object = { [tag]: { nested: 1 } }
  deepFreeze(object)
  assert.strictEqual(Object.isFrozen(object[tag]), true)
})
