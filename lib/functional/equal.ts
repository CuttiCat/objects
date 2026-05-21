import type { FullyUndefinable } from "@moontalk/types"
import { isPlainObject } from "@/checks/plain.js"

/** Опции для {@link deepEqual}. */
export type DeepEqualOptions = FullyUndefinable<{
  /** Считать `null` и `undefined` равными друг другу */
  nullAsUndefined: boolean
  /** Считать отсутствующий ключ в plain object равным явному `undefined` */
  missingKeyAsUndefined: boolean
}>

/**
 * Рекурсивно сравнивает два значения на глубокое равенство.
 *
 * - примитивы — через `Object.is` (в т.ч. `NaN`, `+0`/`-0`);
 * - `null`/`undefined` — по умолчанию различаются; с `nullAsUndefined` — равны;
 * - массивы — по длине и элементам;
 * - plain object — по собственным ключам (`Reflect.ownKeys`) и значениям;
 *   с `missingKeyAsUndefined` ключ, есть только в одном объекте, сравнивается с `undefined`;
 * - `Date` — по `getTime()`;
 * - остальные объекты (RegExp, классы, `Object.create(null)` и т.д.) — только по ссылке.
 *
 * @param a — первое значение
 * @param b — второе значение
 * @param options — {@link DeepEqualOptions}
 * @returns `true`, если значения глубоко равны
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
