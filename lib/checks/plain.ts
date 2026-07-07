/**
 * Checks whether a value is a plain object.
 * Excludes null, undefined, arrays, functions, and objects with a custom prototype (Date, RegExp, etc.).
 * Objects without a prototype (Object.create(null)) return false.
 *
 * @param value — value to check
 * @returns `true` if the value is a plain object (Record<string, unknown>)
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
