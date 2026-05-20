import { isPlainObject } from "@/checks/plain.js"

/**
 * Рекурсивно сравнивает два значения на глубокое равенство.
 *
 * - примитивы и `null`/`undefined` — через `Object.is` (в т.ч. `NaN`, `+0`/`-0`);
 * - массивы — по длине и элементам;
 * - plain object — по собственным ключам (`Reflect.ownKeys`) и значениям;
 * - `Date` — по `getTime()`;
 * - остальные объекты (RegExp, классы, `Object.create(null)` и т.д.) — только по ссылке.
 *
 * @param a — первое значение
 * @param b — второе значение
 * @returns `true`, если значения глубоко равны
 *
 * @example
 * ```ts
 * deepEqual({ a: 1, b: { x: 2 } }, { a: 1, b: { x: 2 } })  // true
 * deepEqual([1, { y: 2 }], [1, { y: 2 }])                  // true
 * deepEqual(new Date(0), new Date(0))                        // true
 * deepEqual({ a: 1 }, { a: 2 })                              // false
 * ```
 */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true

  if (typeof a !== typeof b) return false

  // Будет ловить только пары null/undefined,
  // но не null/null или undefined/undefined из-за проверок выше
  if (a == null || b == null) return false

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    return a.every((item, index) => deepEqual(item, b[index]))
  }

  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime()

  if (isPlainObject(a) && isPlainObject(b)) {
    const keysA = Reflect.ownKeys(a)
    const keysB = Reflect.ownKeys(b)

    if (keysA.length !== keysB.length) return false

    for (const key of keysA) {
      if (!Reflect.has(b, key)) return false
      if (!deepEqual(a[key as keyof typeof a], b[key as keyof typeof b])) return false
    }

    return true
  }

  return false
}
