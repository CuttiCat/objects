import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"

/**
 * Options for the isEmpty function.
 *
 * @example
 * ```ts
 * isEmpty("", { ignore: { emptyStrings: true } })  // false
 * isEmpty(0, { count: { zeroNumbers: true } })     // true
 * isEmpty({ a: "" }, { noRecursive: true })        // false (object has key)
 * ```
 */
export type IsEmptyOptions = FullyUndefinable<{
  /** Value ignore options */
  ignore: FullyUndefinable<{
    /** Ignore undefined */
    undefined: boolean
    /** Ignore null */
    null: boolean
    /** Ignore empty strings */
    emptyStrings: boolean
    /** Ignore empty arrays */
    emptyArrays: boolean
    /** Ignore empty objects */
    emptyObjects: boolean
  }>

  /** Value count options */
  count: FullyUndefinable<{
    /** Count blank strings */
    blankStrings: boolean
    /** Count zeros */
    zeroNumbers: boolean
    /** Count false */
    falseBooleans: boolean
    /** Count functions */
    functions: boolean
    /** Count symbols */
    symbols: boolean
  }>

  /** Do not recurse into nested objects */
  noRecursive: boolean
}>

/**
 * Checks whether a value is empty.
 * Considers strings, numbers, arrays, objects, and ignore/count options.
 *
 * @param value — value to check
 * @param options — check options (ignore, count, noRecursive)
 * @returns `true` if the value is empty, otherwise `false`
 *
 * @example
 * ```ts
 * isEmpty("")           // true
 * isEmpty([])           // true
 * isEmpty({})           // true
 * isEmpty(null)         // true
 * isEmpty(undefined)    // true
 * isEmpty("  ", { count: { blankStrings: true } })  // true
 * isEmpty([1, 2, 3])    // false
 * ```
 */
export function isEmpty(value: unknown, options: DeepReadonly<IsEmptyOptions> = {}): boolean {
  const { ignore = {}, count = {}, noRecursive = false } = options

  switch (typeof value) {
    case "string":
      if (!ignore.emptyStrings && value === "") return true
      if (count.blankStrings && value.trim() === "") return true
      return false

    case "number":
      return (count.zeroNumbers ?? false) && value === 0

    case "bigint":
      return (count.zeroNumbers ?? false) && value === 0n

    case "boolean":
      return (count.falseBooleans ?? false) && value === false

    case "undefined":
      return !ignore.undefined

    case "function":
      return count.functions ?? false

    case "symbol":
      return count.symbols ?? false

    case "object":
      if (!ignore.null && value == null) return true

      if (Array.isArray(value)) {
        if (!ignore.emptyArrays && value.length === 0) return true
        if (!noRecursive) return !value.some(item => !isEmpty(item, options))

        return false
      }

      if (value != null) {
        const values = Object.values(value)

        if (!ignore.emptyObjects && values.length === 0) return true
        if (!noRecursive) return !values.some(item => !isEmpty(item, options))

        return false
      }

      return false

    default:
      return true
  }
}
