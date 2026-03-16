import type { OwnKey, KeyToOwn, Key } from "@moontalk/types"

/**
 * Преобразует ключи объекта через callback.
 *
 * @param object — исходный объект
 * @param callback — функция преобразования ключа
 * @returns новый объект с преобразованными ключами
 *
 * @example
 * ```ts
 * mapKeys({ foo: 1, bar: 2 }, k => k.toUpperCase())
 * // { FOO: 1, BAR: 2 }
 * ```
 */
export function mapKeys<T extends object>(object: T, callback: (key: keyof T) => OwnKey): object {
  return mapEntries(object, (key, value) => [callback(key as keyof T), value])
}

/**
 * Преобразует значения объекта через callback.
 *
 * @param object — исходный объект
 * @param callback — функция преобразования значения
 * @returns новый объект с преобразованными значениями
 *
 * @example
 * ```ts
 * mapValues({ a: 1, b: 2 }, v => (v as number) * 2)
 * // { a: 2, b: 4 }
 * ```
 */
export function mapValues<T extends object>(
  object: T,
  callback: (value: T[keyof T]) => unknown
): object {
  return mapEntries(object, (key, value) => [key, callback(value as T[keyof T])])
}

/**
 * Преобразует пары ключ-значение объекта через callback.
 * Базовая функция для mapKeys и mapValues.
 *
 * @param object — исходный объект
 * @param callback — функция, возвращающая [новыйКлюч, новоеЗначение]
 * @returns новый объект
 *
 * @example
 * ```ts
 * mapEntries({ a: 1, b: 2 }, (k, v) => [k.toUpperCase(), (v as number) + 1])
 * // { A: 2, B: 3 }
 * ```
 */
export function mapEntries<T extends object>(
  object: T,
  callback: (key: KeyToOwn<keyof T>, value: T[keyof T]) => [Key, unknown]
): object {
  return Object.fromEntries(
    Reflect.ownKeys(object).map(key => callback(key as KeyToOwn<keyof T>, object[key as keyof T]))
  )
}
