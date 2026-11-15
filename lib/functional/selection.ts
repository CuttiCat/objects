import type { DeepOmitValues, OmitValues } from "@cutticat/types"
import { isPlainObject } from "@/checks/plain.js"
import { defineValue, isOwnEnumerable, ownKeys, readValue, toOwnKey } from "@/internal/own.js"
import type { AnyKey, AnyValue, NotIterable } from "@/internal/types.js"

/**
 * Selects the given keys of an object. A key the object does not have as an own enumerable
 * property is skipped. As with `Pick`, a key of an index signature is typed as present.
 *
 * @typeParam T - Source object type.
 * @typeParam K - Selected keys.
 * @param object - Source object.
 * @param keys - Keys to keep, symbols included.
 * @returns A new object with the own properties under `keys`.
 *
 * @example
 * ```typescript
 * pick({ a: 1, b: 2, c: 3 }, ["a", "c"]) // { a: 1, c: 3 }
 * ```
 */
export function pick<T extends object, K extends keyof T>(
  object: T & NotIterable,
  keys: readonly K[]
): Pick<T, K> {
  const result = {}

  for (const key of keys) {
    if (isOwnEnumerable(object, key)) defineValue(result, key, object[key])
  }

  return result as Pick<T, K>
}

/**
 * Leaves out the given keys of an object.
 *
 * @typeParam T - Source object type.
 * @typeParam K - Dropped keys.
 * @param object - Source object.
 * @param keys - Keys to drop, symbols included.
 * @returns A new object with the other own enumerable properties.
 *
 * @example
 * ```typescript
 * omit({ a: 1, b: 2, c: 3 }, ["b"]) // { a: 1, c: 3 }
 * ```
 */
export function omit<T extends object, K extends keyof T>(
  object: T & NotIterable,
  keys: readonly K[]
): OmitEach<T, K> {
  const dropped = new Set(keys.map(toOwnKey))
  return pickBy(object, key => !dropped.has(key)) as unknown as OmitEach<T, K>
}

/**
 * Keeps the properties for which `predicate` returns `true`.
 *
 * @typeParam T - Source object type.
 * @param object - Source object.
 * @param predicate - Called with each own enumerable key, number keys as strings, and its value.
 * @returns A new object with the kept properties.
 *
 * @example
 * ```typescript
 * pickBy({ a: 1, b: 0, c: 2 }, (_, value) => value > 0) // { a: 1, c: 2 }
 * ```
 */
export function pickBy<T extends object>(
  object: T & NotIterable,
  predicate: (key: AnyKey<T>, value: AnyValue<T>) => boolean
): Partial<T> {
  const result = {}

  for (const key of ownKeys(object)) {
    const value = readValue(object, key)
    if (predicate(key as AnyKey<T>, value as AnyValue<T>)) defineValue(result, key, value)
  }

  return result as Partial<T>
}

/**
 * Drops the properties for which `predicate` returns `true`: the counterpart of {@link pickBy}.
 *
 * @typeParam T - Source object type.
 * @param object - Source object.
 * @param predicate - Called with each own enumerable key, number keys as strings, and its value.
 * @returns A new object without the dropped properties.
 *
 * @example
 * ```typescript
 * omitBy({ a: 1, b: null, c: 2 }, (_, value) => value === null) // { a: 1, c: 2 }
 * ```
 */
export function omitBy<T extends object>(
  object: T & NotIterable,
  predicate: (key: AnyKey<T>, value: AnyValue<T>) => boolean
): Partial<T> {
  return pickBy(object, (key, value) => !predicate(key, value))
}

/**
 * Removes `null` and `undefined`: properties of a plain object, or elements of an array. A
 * property that may hold them becomes optional in the result type. Other objects, such as `Date`,
 * `Map`, or class instances, are returned as they are.
 *
 * @typeParam T - Object or array type.
 * @param value - Object or array to filter.
 * @returns A new object or array without `null` and `undefined`, or `value` itself.
 *
 * @example
 * ```typescript
 * compact({ a: 1, b: null, c: undefined }) // { a: 1 }
 * compact([1, null, 2]) // [1, 2]
 * ```
 */
export function compact<T extends object>(value: T): OmitValues<T, null | undefined> {
  return filterValues(value, isNullish) as OmitValues<T, null | undefined>
}

/**
 * Removes `undefined` but keeps `null`, as `exactOptionalPropertyTypes` needs: an option left
 * `undefined` becomes absent.
 *
 * @typeParam T - Object or array type.
 * @param value - Object or array to filter.
 * @returns A new object or array without `undefined`, or `value` itself for other objects.
 *
 * @example
 * ```typescript
 * omitUndefined({ a: 1, b: undefined, c: null }) // { a: 1, c: null }
 * ```
 */
export function omitUndefined<T extends object>(value: T): OmitValues<T, undefined> {
  return filterValues(value, isUndefined) as OmitValues<T, undefined>
}

/**
 * {@link compact} at every level: plain objects and arrays inside are filtered too. Other
 * objects, such as `Date`, `Map`, or class instances, stay as they are. Plain objects and arrays
 * that lead back to themselves are not supported: filtering them recurses without end.
 *
 * @typeParam T - Object or array type.
 * @param value - Object or array to filter.
 * @returns A new value without `null` and `undefined` at any level of plain objects and arrays.
 *
 * @example
 * ```typescript
 * deepCompact({ a: 1, b: { c: undefined, d: [2, null] } }) // { a: 1, b: { d: [2] } }
 * ```
 */
export function deepCompact<T extends object>(value: T): DeepOmitValues<T, null | undefined> {
  return deepFilterValues(value, isNullish) as DeepOmitValues<T, null | undefined>
}

/**
 * {@link omitUndefined} at every level of plain objects and arrays; as with {@link deepCompact},
 * structures that lead back to themselves are not supported.
 *
 * @typeParam T - Object or array type.
 * @param value - Object or array to filter.
 * @returns A new value without `undefined` at any level of plain objects and arrays.
 *
 * @example
 * ```typescript
 * deepOmitUndefined({ a: { b: undefined, c: null } }) // { a: { c: null } }
 * ```
 */
export function deepOmitUndefined<T extends object>(value: T): DeepOmitValues<T, undefined> {
  return deepFilterValues(value, isUndefined) as DeepOmitValues<T, undefined>
}

/** `Omit` over each member of a union, as each member has keys of its own. */
type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

// Filtering

function isNullish(value: unknown): boolean {
  return value == null
}

function isUndefined(value: unknown): boolean {
  return value === undefined
}

/** One level: an array loses elements, a plain object properties; other objects stay. */
function filterValues(value: object, isDropped: (value: unknown) => boolean): object {
  if (Array.isArray(value)) return value.filter(item => !isDropped(item))
  if (!isPlainObject(value)) return value
  return pickBy(value, (_, item) => !isDropped(item))
}

/** Every level of plain objects and arrays; other values stay as they are. */
function deepFilterValues(value: unknown, isDropped: (value: unknown) => boolean): unknown {
  if (Array.isArray(value)) {
    return value.filter(item => !isDropped(item)).map(item => deepFilterValues(item, isDropped))
  }

  if (!isPlainObject(value)) return value

  const result = {}

  for (const key of ownKeys(value)) {
    const item = readValue(value, key)
    if (!isDropped(item)) defineValue(result, key, deepFilterValues(item, isDropped))
  }

  return result
}
