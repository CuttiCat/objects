import type { FullyUndefinable } from "@cutticat/types"
import { isPlainObject } from "@/checks/plain.js"

/** Options for {@link deepEqual}. */
export type DeepEqualOptions = FullyUndefinable<{
  /** Treat `null` and `undefined` as equal */
  nullAsUndefined: boolean
  /** Treat a missing key in a plain object as equal to an explicit `undefined` */
  missingKeyAsUndefined: boolean
}>

/**
 * Recursively compares two values for deep equality.
 *
 * - primitives — via `Object.is` (including `NaN`, `+0`/`-0`);
 * - `null`/`undefined` — distinct by default; equal with `nullAsUndefined`;
 * - arrays — by length and elements;
 * - plain objects — by own keys (`Reflect.ownKeys`) and values;
 *   with `missingKeyAsUndefined`, a key present in only one object is compared to `undefined`;
 * - `Date` — by `getTime()`;
 * - other objects (RegExp, classes, `Object.create(null)`, etc.) — by reference only.
 *
 * @param a — first value
 * @param b — second value
 * @param options — {@link DeepEqualOptions}
 * @returns `true` if values are deeply equal
 *
 * @example
 * ```ts
 * deepEqual({ a: 1, b: { x: 2 } }, { a: 1, b: { x: 2 } })  // true
 * deepEqual(null, undefined, { nullAsUndefined: true })      // true
 * deepEqual({}, { a: undefined }, { missingKeyAsUndefined: true })  // true
 * ```
 */
export function deepEqual(
  a: unknown,
  b: unknown,
  options: Readonly<DeepEqualOptions> = {}
): boolean {
  const { nullAsUndefined = false, missingKeyAsUndefined = false } = options

  if (Object.is(a, b)) return true
  if (nullAsUndefined && a == null && b == null) return true
  if (typeof a !== typeof b) return false
  if (a == null || b == null) return false

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    for (let i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i], options)) return false
    return true
  }

  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime()

  if (isPlainObject(a) && isPlainObject(b)) {
    if (!missingKeyAsUndefined) {
      const keysA = Reflect.ownKeys(a)
      const keysB = Reflect.ownKeys(b)

      if (keysA.length !== keysB.length) return false

      for (const key of keysA) {
        if (!Reflect.has(b, key)) return false
        if (!deepEqual(a[key as keyof typeof a], b[key as keyof typeof b], options)) return false
      }

      return true
    }

    for (const key of new Set([...Reflect.ownKeys(a), ...Reflect.ownKeys(b)])) {
      const valueA = Reflect.has(a, key) ? a[key as keyof typeof a] : undefined
      const valueB = Reflect.has(b, key) ? b[key as keyof typeof b] : undefined

      if (!deepEqual(valueA, valueB, options)) return false
    }

    return true
  }

  return false
}
