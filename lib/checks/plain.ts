/**
 * Проверяет, является ли значение «плоским» объектом (plain object).
 * Исключает null, undefined, массивы, функции и объекты с кастомным прототипом (Date, RegExp и т.д.).
 * Объекты без прототипа (Object.create(null)) возвращают false.
 *
 * @param value — значение для проверки
 * @returns `true`, если значение — plain object (Record<string, unknown>)
 *
 * @example
 * ```ts
 * isPlainObject({ a: 1 })           // true
 * isPlainObject([])                 // false
 * isPlainObject(null)               // false
 * isPlainObject(() => {})           // false
 * isPlainObject(new Date())         // false
 * ```
 */
// biome-ignore lint/suspicious/noExplicitAny: Ok here
export function isPlainObject(value: unknown): value is Record<keyof any, unknown> {
  return value != null && Object.getPrototypeOf(value) === Object.prototype
}
