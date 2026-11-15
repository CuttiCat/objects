/**
 * Own enumerable keys of an object, symbols included: the keys that spread syntax copies.
 *
 * @param object - Object to read.
 * @returns Its own enumerable string and symbol keys.
 */
export function ownKeys(object: object): PropertyKey[] {
  return Reflect.ownKeys(object).filter(key => isOwnEnumerable(object, key))
}

/**
 * Checks whether a key is an own enumerable property: one that {@link ownKeys} lists.
 *
 * @param object - Object to check.
 * @param key - Property key; a number is looked up as its string.
 * @returns `true` for an own enumerable property.
 */
export function isOwnEnumerable(object: object, key: PropertyKey): boolean {
  return Object.prototype.propertyIsEnumerable.call(object, key)
}

/**
 * The key as {@link ownKeys} lists it: a number as its string, a string or symbol as it is.
 *
 * @param key - Property key.
 * @returns The key in the form of an own key.
 */
export function toOwnKey(key: PropertyKey): string | symbol {
  return typeof key === "number" ? String(key) : key
}

/**
 * Sets an own data property. Unlike assignment, a key such as `"__proto__"` becomes a plain
 * property instead of replacing the prototype, so data from `JSON.parse` cannot pollute it.
 *
 * @param target - Object to write to.
 * @param key - Property key.
 * @param value - Property value.
 */
export function defineValue(target: object, key: PropertyKey, value: unknown): void {
  Object.defineProperty(target, key, {
    value,
    writable: true,
    enumerable: true,
    configurable: true,
  })
}

/**
 * Reads a property by a key from {@link ownKeys}.
 *
 * @param object - Object to read.
 * @param key - Own key.
 * @returns The property value.
 */
export function readValue(object: object, key: PropertyKey): unknown {
  return (object as Record<PropertyKey, unknown>)[key]
}
