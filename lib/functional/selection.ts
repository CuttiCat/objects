import { isPlainObject } from "@/checks/plain.js"

/**
 * Selects only the specified keys from an object.
 *
 * @param object — source object
 * @param keys — array of keys to select
 * @returns new object with selected keys
 *
 * @example
 * ```ts
 * pick({ a: 1, b: 2, c: 3 }, ["a", "c"])
 * // { a: 1, c: 3 }
 * ```
 */
export function pick<T extends object, K extends keyof T>(
  object: T,
  keys: readonly K[]
): Pick<T, K> {
  const keysSet = new Set(keys as readonly string[])
  return Object.fromEntries(Object.entries(object).filter(([key]) => keysSet.has(key))) as Pick<
    T,
    K
  >
}

/**
 * Excludes the specified keys from an object.
 *
 * @param object — source object
 * @param keys — array of keys to exclude
 * @returns new object without the specified keys
 *
 * @example
 * ```ts
 * omit({ a: 1, b: 2, c: 3 }, ["b"])
 * // { a: 1, c: 3 }
 * ```
 */
export function omit<T extends object, K extends keyof T>(
  object: T,
  keys: readonly K[]
): Omit<T, K> {
  const keysSet = new Set(keys as readonly string[])
  return Object.fromEntries(Object.entries(object).filter(([key]) => !keysSet.has(key))) as Omit<
    T,
    K
  >
}

/**
 * Selects only pairs for which the predicate returns true.
 *
 * @param object — source object
 * @param predicate — check function (key, value) => boolean
 * @returns new object
 *
 * @example
 * ```ts
 * pickBy({ a: 1, b: 0, c: 2 }, (_, v) => (v as number) > 0)
 * // { a: 1, c: 2 }
 * ```
 */
export function pickBy<T extends object>(
  object: T,
  predicate: (key: string, value: unknown) => boolean
): Partial<T> {
  return Object.fromEntries(
    Object.entries(object).filter(([key, value]) => predicate(key, value))
  ) as Partial<T>
}

/**
 * Excludes pairs for which the predicate returns true.
 *
 * @param object — source object
 * @param predicate — check function (key, value) => boolean
 * @returns new object
 *
 * @example
 * ```ts
 * omitBy({ a: 1, b: null, c: 2 }, (_, v) => v == null)
 * // { a: 1, c: 2 }
 * ```
 */
export function omitBy<T extends object>(
  object: T,
  predicate: (key: string, value: unknown) => boolean
): Partial<T> {
  return Object.fromEntries(
    Object.entries(object).filter(([key, value]) => !predicate(key, value))
  ) as Partial<T>
}

/**
 * Removes properties with null and undefined values from an object.
 *
 * @param object — source object
 * @returns new object without null/undefined
 *
 * @example
 * ```ts
 * compact({ a: 1, b: null, c: undefined, d: 2 })
 * // { a: 1, d: 2 }
 * ```
 */
export function compact<T extends object>(object: T): object {
  return omitBy(object, (_, v) => v == null)
}

/**
 * Recursively removes properties with `null` and `undefined` values in plain objects.
 * Arrays are processed element-wise: elements with `null`/`undefined` are dropped,
 * nested objects and arrays are compacted recursively.
 * Values that are not plain objects (dates, regexes, `Object.create(null)`, etc.) are not mutated.
 *
 * @param object — source object
 * @returns new object without null/undefined at all levels of plain objects
 *
 * @example
 * ```ts
 * deepCompact({ a: 1, b: { c: undefined, d: 2 } })
 * // { a: 1, b: { d: 2 } }
 * ```
 */
export function deepCompact<T extends object>(object: T): object {
  return deepCompactValue(object) as object
}

function deepCompactValue(value: unknown): unknown {
  if (value == null) return value
  if (Array.isArray(value)) return value.map(deepCompactValue).filter(v => v != null)

  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {}

    for (const [k, v] of Object.entries(value)) {
      if (v == null) continue
      out[k] = deepCompactValue(v)
    }

    return out
  }

  return value
}
