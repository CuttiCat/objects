import { isPlainObject } from "@/checks/plain.js"

/**
 * Выбирает из объекта только указанные ключи.
 *
 * @param object — исходный объект
 * @param keys — массив ключей для выбора
 * @returns новый объект с выбранными ключами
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
 * Исключает указанные ключи из объекта.
 *
 * @param object — исходный объект
 * @param keys — массив ключей для исключения
 * @returns новый объект без указанных ключей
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
 * Выбирает из объекта только те пары, для которых predicate возвращает true.
 *
 * @param object — исходный объект
 * @param predicate — функция проверки (key, value) => boolean
 * @returns новый объект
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
 * Исключает из объекта пары, для которых predicate возвращает true.
 *
 * @param object — исходный объект
 * @param predicate — функция проверки (key, value) => boolean
 * @returns новый объект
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
 * Удаляет из объекта свойства со значениями null и undefined.
 *
 * @param object — исходный объект
 * @returns новый объект без null/undefined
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
 * Рекурсивно удаляет свойства со значениями `null` и `undefined` в plain-объектах.
 * Массивы обрабатываются по элементам: элементы с `null`/`undefined` отбрасываются,
 * вложенные объекты и массивы сжимаются рекурсивно.
 * Значения, не являющиеся plain object (даты, регулярки, `Object.create(null)` и т.д.), не мутируются.
 *
 * @param object — исходный объект
 * @returns новый объект без null/undefined на всех уровнях plain-объектов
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
