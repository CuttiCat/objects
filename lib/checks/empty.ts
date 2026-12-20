import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import { isPlainObject } from "#/checks/objects.ts"
import { ownKeys, readValue } from "#/internal/own.ts"

/** Options for {@link isEmpty}. */
export type IsEmptyOptions = FullyUndefinable<{
  /** Values that count as empty by default and should not. */
  ignore: FullyUndefinable<{
    /** `undefined` is not empty. Defaults to `false`. */
    undefined: boolean
    /** `null` is not empty. Defaults to `false`. */
    null: boolean
    /** `""` is not empty. Defaults to `false`. */
    emptyStrings: boolean
    /** An empty array or typed array is not empty. Defaults to `false`. */
    emptyArrays: boolean
    /** A plain object without own enumerable properties is not empty. Defaults to `false`. */
    emptyObjects: boolean
    /** A `Map` or `Set` without entries is not empty. Defaults to `false`. */
    emptyCollections: boolean
  }>

  /** Values that do not count as empty by default and should. */
  count: FullyUndefinable<{
    /** A string of whitespace is empty; `""` follows `ignore.emptyStrings`. Defaults to `false`. */
    blankStrings: boolean
    /** `0` and `0n` are empty. Defaults to `false`. */
    zeroNumbers: boolean
    /** `false` is empty. Defaults to `false`. */
    falseBooleans: boolean
    /** A function is empty. Defaults to `false`. */
    functions: boolean
    /** A symbol is empty. Defaults to `false`. */
    symbols: boolean
  }>

  /**
   * Look at the container only: an array, typed array, plain object, `Map`, or `Set` with entries
   * is not empty even when every entry is. Defaults to `false`.
   */
  noRecursive: boolean
}>

/**
 * Checks whether a value is empty: `undefined`, `null`, `""`, or an array, typed array, plain
 * object, `Map`, or `Set` without entries. Containers are checked recursively, so `{ a: "" }` is
 * empty too, and so is a container that only leads back to itself. Other objects, such as
 * `Date`, `RegExp`, boxed primitives, or class instances, are never empty. `ignore` and `count`
 * shift what counts.
 *
 * @param value - Value to check.
 * @param options - What counts as empty.
 * @returns `true` when the value is empty.
 *
 * @example
 * ```typescript
 * isEmpty("") // true
 * isEmpty({ a: [], b: { c: null } }) // true
 * isEmpty(new Map()) // true
 * isEmpty(new Date()) // false
 * isEmpty("  ", { count: { blankStrings: true } }) // true
 * isEmpty({ a: "" }, { noRecursive: true }) // false
 * ```
 */
export function isEmpty(
  value: unknown,
  { ignore = {}, count = {}, noRecursive = false }: DeepReadonly<IsEmptyOptions> = {}
): boolean {
  // Containers being checked, which a cycle may lead back to
  const checking = new WeakSet<object>()

  return check(value)

  // Helpers

  function check(value: unknown): boolean {
    switch (typeof value) {
      case "string":
        if (value === "") return !ignore.emptyStrings
        return (count.blankStrings ?? false) && value.trim() === ""

      case "number":
        return (count.zeroNumbers ?? false) && value === 0

      case "bigint":
        return (count.zeroNumbers ?? false) && value === 0n

      case "boolean":
        return (count.falseBooleans ?? false) && !value

      case "undefined":
        return !ignore.undefined

      case "function":
        return count.functions ?? false

      case "symbol":
        return count.symbols ?? false

      case "object": {
        if (value === null) return !ignore.null

        const entries = containerEntries(value)
        if (entries === undefined) return false

        const ignored =
          Array.isArray(value) || ArrayBuffer.isView(value)
            ? ignore.emptyArrays
            : value instanceof Map || value instanceof Set
              ? ignore.emptyCollections
              : ignore.emptyObjects

        if (entries.length === 0) return !ignored
        if (noRecursive) return false
        if (checking.has(value)) return true

        checking.add(value)

        // By index, so a typed array is not copied and a hole reads as `undefined`
        for (let index = 0; index < entries.length; index++) {
          if (!check(entries[index])) return false
        }

        return true
      }

      default:
        return true
    }
  }

  /**
   * The entries of an array, typed array, plain object, `Map`, or `Set`; `undefined` for any
   * other object.
   */
  function containerEntries(value: object): ArrayLike<unknown> | undefined {
    if (Array.isArray(value)) return value
    if (ArrayBuffer.isView(value) && !(value instanceof DataView)) return value as Uint8Array
    if (value instanceof Map) return [...value.values()]
    if (value instanceof Set) return [...value]
    if (isPlainObject(value)) return ownKeys(value).map(key => readValue(value, key))
    return undefined
  }
}
