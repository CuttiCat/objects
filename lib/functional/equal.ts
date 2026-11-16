import type { FullyUndefinable } from "@cutticat/types"
import { isPlainObject } from "#/checks/plain.ts"
import { isOwnEnumerable, ownKeys, readValue } from "#/internal/own.ts"

/** Options for {@link deepEqual}. */
export type DeepEqualOptions = FullyUndefinable<{
  /** Treat `null` and `undefined` as equal. Defaults to `false`. */
  nullAsUndefined: boolean
  /**
   * Treat a key missing from a plain object, or a hole in an array, as an explicit `undefined`.
   * Defaults to `false`.
   */
  missingKeyAsUndefined: boolean
}>

/**
 * Compares two values deeply:
 *
 * - primitives with `Object.is`, so `NaN` equals `NaN` and `+0` differs from `-0`
 * - arrays by length and elements, a hole matching only a hole; plain objects by own enumerable
 *   keys and values
 * - `Map` by keys and `Set` by elements, compared as they do (so `+0` matches `-0` there), with
 *   `Map` values compared deeply and each object element of a `Set` matching a different equal one
 * - `Date` by time, invalid dates being equal; `RegExp` by source and flags; typed arrays and
 *   `DataView` by bytes
 * - any other object, such as a class instance, by reference
 *
 * Cyclic structures are compared too: a pair of objects met again inside its own comparison counts
 * as equal. A pair found equal is not compared again, so shared references cost one comparison.
 *
 * @param a - First value.
 * @param b - Second value.
 * @param options - Comparison options.
 * @returns `true` when the values are deeply equal.
 *
 * @example
 * ```typescript
 * deepEqual({ a: 1, b: { x: 2 } }, { a: 1, b: { x: 2 } }) // true
 * deepEqual(new Map([[1, { a: 1 }]]), new Map([[1, { a: 1 }]])) // true
 * deepEqual(null, undefined, { nullAsUndefined: true }) // true
 * deepEqual({}, { a: undefined }, { missingKeyAsUndefined: true }) // true
 * ```
 */
export function deepEqual(
  a: unknown,
  b: unknown,
  { nullAsUndefined = false, missingKeyAsUndefined = false }: Readonly<DeepEqualOptions> = {}
): boolean {
  // Pairs being compared now with their depth, which a cycle may lead back to
  const comparing = new WeakMap<object, Map<object, number>>()
  // Pairs found equal for good
  const equalPairs = new WeakMap<object, WeakSet<object>>()
  // Pairs found equal while taking an outer pair being compared as equal, with the lowest depth
  // they relied on: they hold once that pair turns out equal and are dropped if it does not
  const provisional: Provisional[] = []
  const provisionalPairs = new WeakMap<object, Map<object, Provisional>>()
  let depth = 0
  // The lowest depth of a pair taken as equal within the current pair
  let lowestAssumed = Number.POSITIVE_INFINITY

  return equal(a, b)

  // Helpers

  function equal(a: unknown, b: unknown): boolean {
    if (Object.is(a, b)) return true
    if (nullAsUndefined && a == null && b == null) return true
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false
    if (equalPairs.get(a)?.has(b)) return true

    const assumedDepth = comparing.get(a)?.get(b) ?? provisionalPairs.get(a)?.get(b)?.lowest

    if (assumedDepth !== undefined) {
      lowestAssumed = Math.min(lowestAssumed, assumedDepth)
      return true
    }

    const outerLowest = lowestAssumed
    const start = provisional.length
    lowestAssumed = Number.POSITIVE_INFINITY
    depth++
    const pairs = comparing.get(a) ?? new Map<object, number>()
    comparing.set(a, pairs.set(b, depth))

    const result = objectsEqual(a, b)

    pairs.delete(b)
    settle(a, b, result, start)
    depth--
    lowestAssumed = Math.min(outerLowest, lowestAssumed)

    return result
  }

  /** Records the result of a pair and what was found equal inside it. */
  function settle(a: object, b: object, result: boolean, start: number): void {
    const inside = provisional.splice(start)

    if (!result) {
      // What relied on this pair, or on a pair inside it, may be wrong
      for (const entry of inside) provisionalPairs.get(entry.a)?.delete(entry.b)
      return
    }

    if (lowestAssumed >= depth) {
      // Nothing relied on an outer pair: this pair and everything inside it hold
      for (const entry of [...inside, { a, b, lowest: depth }]) {
        provisionalPairs.get(entry.a)?.delete(entry.b)
        equalPairs.set(entry.a, (equalPairs.get(entry.a) ?? new WeakSet()).add(entry.b))
      }

      return
    }

    // Everything here now relies on the outer pair this one relied on
    for (const entry of [...inside, { a, b, lowest: lowestAssumed }]) {
      entry.lowest = Math.min(entry.lowest, lowestAssumed)
      provisional.push(entry)
      const pairs = provisionalPairs.get(entry.a) ?? new Map<object, Provisional>()
      provisionalPairs.set(entry.a, pairs.set(entry.b, entry))
    }
  }

  function objectsEqual(a: object, b: object): boolean {
    if (Array.isArray(a) || Array.isArray(b)) {
      return Array.isArray(a) && Array.isArray(b) && arraysEqual(a, b)
    }

    if (isPlainObject(a) && isPlainObject(b)) return plainObjectsEqual(a, b)
    if (a instanceof Map && b instanceof Map) return mapsEqual(a, b)
    if (a instanceof Set && b instanceof Set) return setsEqual(a, b)
    if (a instanceof Date && b instanceof Date) return Object.is(a.getTime(), b.getTime())
    if (a instanceof RegExp && b instanceof RegExp) return regExpsEqual(a, b)
    if (ArrayBuffer.isView(a) && ArrayBuffer.isView(b)) return viewsEqual(a, b)
    return false
  }

  function arraysEqual(a: readonly unknown[], b: readonly unknown[]): boolean {
    if (a.length !== b.length) return false

    for (let index = 0; index < a.length; index++) {
      if (!missingKeyAsUndefined && index in a !== index in b) return false
      if (!equal(a[index], b[index])) return false
    }

    return true
  }

  function plainObjectsEqual(a: object, b: object): boolean {
    const keysA = ownKeys(a)
    const keysB = ownKeys(b)

    if (missingKeyAsUndefined) {
      return [...new Set([...keysA, ...keysB])].every(key =>
        equal(ownValue(a, key), ownValue(b, key))
      )
    }

    return (
      keysA.length === keysB.length &&
      keysA.every(key => isOwnEnumerable(b, key) && equal(readValue(a, key), readValue(b, key)))
    )
  }

  /** An own enumerable property, `undefined` where there is none. */
  function ownValue(object: object, key: PropertyKey): unknown {
    return isOwnEnumerable(object, key) ? readValue(object, key) : undefined
  }

  function mapsEqual(a: ReadonlyMap<unknown, unknown>, b: ReadonlyMap<unknown, unknown>): boolean {
    if (a.size !== b.size) return false

    for (const [key, value] of a) {
      if (!b.has(key) || !equal(value, b.get(key))) return false
    }

    return true
  }

  function setsEqual(a: ReadonlySet<unknown>, b: ReadonlySet<unknown>): boolean {
    if (a.size !== b.size) return false

    // The elements of `b` not in `a` as they are; each matches at most one element of `a`
    const unmatched = [...b].filter(item => !a.has(item))

    for (const item of a) {
      if (b.has(item)) continue

      const index = unmatched.findIndex(other => equal(item, other))
      if (index === -1) return false
      unmatched.splice(index, 1)
    }

    return true
  }

  function regExpsEqual(a: RegExp, b: RegExp): boolean {
    return a.source === b.source && a.flags === b.flags
  }

  function viewsEqual(a: ArrayBufferView, b: ArrayBufferView): boolean {
    if (a.constructor !== b.constructor || a.byteLength !== b.byteLength) return false

    const bytesA = new Uint8Array(a.buffer, a.byteOffset, a.byteLength)
    const bytesB = new Uint8Array(b.buffer, b.byteOffset, b.byteLength)

    return bytesA.every((byte, index) => byte === bytesB[index])
  }
}

/** A pair found equal while relying on an outer pair, and the lowest depth it relied on. */
type Provisional = { a: object; b: object; lowest: number }
