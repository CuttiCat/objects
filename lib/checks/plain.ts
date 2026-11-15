/**
 * Checks whether a value is a plain object: one created by an object literal,
 * `Object.create(null)`, or `JSON.parse`. Arrays, functions, `Date`, `Map`, class instances,
 * other objects with a prototype of their own, and `arguments` are not. Neither is an object from
 * another realm, such as an iframe or `node:vm`: its prototype is another `Object.prototype`.
 *
 * @param value - Value to check.
 * @returns `true` when the prototype of `value` is `Object.prototype` or `null` and it is not
 *   `arguments`.
 *
 * @example
 * ```typescript
 * isPlainObject({ a: 1 }) // true
 * isPlainObject(Object.create(null)) // true
 * isPlainObject([]) // false
 * isPlainObject(new Date()) // false
 * ```
 */
export function isPlainObject(value: unknown): value is Record<PropertyKey, unknown> {
  if (typeof value !== "object" || value === null) return false
  const prototype = Object.getPrototypeOf(value)
  if (prototype !== Object.prototype && prototype !== null) return false
  // `arguments` has the `Object` prototype too, and an own non-enumerable `callee`; checking it
  // runs no getter, unlike reading `Symbol.toStringTag`
  return !(
    Object.hasOwn(value, "callee") && !Object.prototype.propertyIsEnumerable.call(value, "callee")
  )
}
