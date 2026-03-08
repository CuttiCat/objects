import type { DeepReadonly, FullyUndefinable } from "@moontalk/types"

/**
 * Опции для функции isEmpty.
 *
 * @example
 * ```ts
 * isEmpty("", { ignore: { emptyStrings: true } })  // false
 * isEmpty(0, { count: { zeroNumbers: true } })     // true
 * isEmpty({ a: "" }, { noRecursive: true })        // false (object has key)
 * ```
 */
export type IsEmptyOptions = FullyUndefinable<{
  /** Опции игнорирования значений */
  ignore: FullyUndefinable<{
    /** Игнорировать undefined */
    undefined: boolean
    /** Игнорировать null */
    null: boolean
    /** Игнорировать пустые строки */
    emptyStrings: boolean
    /** Игнорировать пустые массивы */
    emptyArrays: boolean
    /** Игнорировать пустые объекты */
    emptyObjects: boolean
  }>

  /** Опции учёта значений */
  count: FullyUndefinable<{
    /** Учитывать пробельные строки */
    blankStrings: boolean
    /** Учитывать нули */
    zeroNumbers: boolean
    /** Учитывать false */
    falseBooleans: boolean
    /** Учитывать функции */
    functions: boolean
    /** Учитывать символы */
    symbols: boolean
  }>

  /** Не рекурсировать во вложенные объекты */
  noRecursive: boolean
}>

/**
 * Проверяет, является ли значение пустым.
 * Учитывает строки, числа, массивы, объекты и опции ignore/count.
 *
 * @param value — значение для проверки
 * @param options — опции проверки (ignore, count, noRecursive)
 * @returns `true`, если значение пустое, иначе `false`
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
