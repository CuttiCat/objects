import type {
  IsLiteralKey,
  KeysOfUnion,
  KeyToOwn,
  NotIterable,
  Simplify,
  ValuesOfUnion,
} from "@cutticat/types"
import { defineValue, ownKeys, readValue } from "@/internal/own.js"

/**
 * An object built from computed keys: a `Record` for keys that are not literals, and a partial one
 * for literal keys, as a callback need not produce each of them.
 *
 * @typeParam K - Computed keys.
 * @typeParam V - Values.
 */
export type MappedRecord<K extends PropertyKey, V> =
  IsLiteralKey<K> extends true ? Partial<Record<K, V>> : Record<K, V>

/**
 * Builds a new object from the entries of another one.
 *
 * @typeParam T - Source object type.
 * @typeParam K - New keys.
 * @typeParam V - New values.
 * @param object - Source object.
 * @param callback - Called with each own enumerable key, number keys as strings, and its value;
 *   returns the new key and value.
 * @returns A new object with the returned entries; a later duplicate key wins.
 *
 * @example
 * ```typescript
 * mapEntries({ a: 1, b: 2 }, (key, value) => [key.toUpperCase(), value + 1]) // { A: 2, B: 3 }
 * ```
 */
export function mapEntries<T extends object, K extends PropertyKey, V>(
  object: T & NotIterable,
  callback: (key: KeyToOwn<KeysOfUnion<T>>, value: ValuesOfUnion<T>) => readonly [K, V]
): MappedRecord<K, V> {
  const result = {}

  for (const key of ownKeys(object)) {
    const [newKey, newValue] = callback(
      key as KeyToOwn<KeysOfUnion<T>>,
      readValue(object, key) as ValuesOfUnion<T>
    )
    defineValue(result, newKey, newValue)
  }

  return result as MappedRecord<K, V>
}

/**
 * Renames the keys of an object.
 *
 * @typeParam T - Source object type.
 * @typeParam K - New keys.
 * @param object - Source object.
 * @param callback - Called with each own enumerable key, number keys as strings, and its value;
 *   returns the new key.
 * @returns A new object with the same values under the new keys; a later duplicate key wins.
 *
 * @example
 * ```typescript
 * mapKeys({ foo: 1, bar: 2 }, key => key.toUpperCase()) // { FOO: 1, BAR: 2 }
 * ```
 */
export function mapKeys<T extends object, K extends PropertyKey>(
  object: T & NotIterable,
  callback: (key: KeyToOwn<KeysOfUnion<T>>, value: ValuesOfUnion<T>) => K
): MappedRecord<K, ValuesOfUnion<T>> {
  return mapEntries(object, (key, value) => [callback(key, value), value])
}

/**
 * Transforms the values of an object; the keys stay.
 *
 * @typeParam T - Source object type.
 * @typeParam V - New values.
 * @param object - Source object.
 * @param callback - Called with each own enumerable value and its key, number keys as strings;
 *   returns the new value.
 * @returns A new object with the same keys and the new values.
 *
 * @example
 * ```typescript
 * mapValues({ a: 1, b: 2 }, value => value * 2) // { a: 2, b: 4 }
 * ```
 */
export function mapValues<T extends object, V>(
  object: T & NotIterable,
  callback: (value: ValuesOfUnion<T>, key: KeyToOwn<KeysOfUnion<T>>) => V
): { -readonly [K in keyof T]: V } {
  return mapEntries(object, (key, value) => [key, callback(value, key)]) as {
    -readonly [K in keyof T]: V
  }
}

/**
 * The string keys of `T`, number keys as strings: what `Object.keys` returns. A union gives the
 * keys of every member.
 *
 * @typeParam T - Object type.
 */
export type StringKey<T> = Extract<KeyToOwn<KeysOfUnion<T>>, string>

/**
 * `Object.keys` with the keys of the type. The type may not list every key an object has at
 * runtime: TypeScript lets an object carry more properties than its type declares.
 *
 * @typeParam T - Source object type.
 * @param object - Source object.
 * @returns Its own enumerable string keys.
 *
 * @example
 * ```typescript
 * keys({ a: 1, 2: "b" }) // ["2", "a"], typed ("a" | "2")[]
 * ```
 */
export function keys<T extends object>(object: T & NotIterable): StringKey<T>[] {
  return Object.keys(object) as StringKey<T>[]
}

/**
 * A `[key, value]` pair of `T`, the key as a string: what `Object.entries` returns. Symbol keys are
 * left out, and a union gives the pairs of every member.
 *
 * @typeParam T - Object type.
 */
export type Entry<T> = T extends unknown
  ? { [K in keyof T]-?: K extends symbol ? never : [KeyToOwn<K>, T[K]] }[keyof T]
  : never

/**
 * `Object.entries` with pairs of the type: each key comes with the value type of that key. As with
 * {@link keys}, an object may carry more entries than its type declares.
 *
 * @typeParam T - Source object type.
 * @param object - Source object.
 * @returns Its own enumerable string-keyed entries.
 *
 * @example
 * ```typescript
 * entries({ a: 1, b: "x" }) // [["a", 1], ["b", "x"]], typed (["a", number] | ["b", string])[]
 * ```
 */
export function entries<T extends object>(object: T & NotIterable): Entry<T>[] {
  return Object.entries(object) as Entry<T>[]
}

/**
 * The object built from `[key, value]` pairs: each key gets the value type of its pairs. A pair
 * whose key is one of several literals gives each of them as optional, as only one is set.
 *
 * @typeParam E - The pairs.
 */
export type FromEntries<E extends readonly (readonly [PropertyKey, unknown])[]> = Simplify<
  { [P in E[number] as IsOneOfSeveral<P[0]> extends true ? never : P[0]]: P[1] } & {
    [P in E[number] as IsOneOfSeveral<P[0]> extends true ? P[0] : never]?: P[1]
  }
>

/** True for a union of several literal keys. */
type IsOneOfSeveral<K extends PropertyKey> =
  IsLiteralKey<K> extends true ? (IsSingle<K> extends true ? false : true) : false

type IsSingle<K, All = K> = K extends unknown ? ([All] extends [K] ? true : false) : never

/**
 * `Object.fromEntries` with the object type of the pairs. Literal pairs keep their literal keys and
 * values; pairs built at runtime give their declared types.
 *
 * @typeParam E - The pairs.
 * @param pairs - `[key, value]` pairs; a later duplicate key wins.
 * @returns A new object.
 *
 * @example
 * ```typescript
 * fromEntries([["a", 1], ["b", "x"]]) // { a: 1, b: "x" }, typed { a: 1; b: "x" }
 * ```
 */
export function fromEntries<const E extends readonly (readonly [PropertyKey, unknown])[]>(
  pairs: E
): FromEntries<E> {
  const result = {}
  for (const [key, value] of pairs) defineValue(result, key, value)
  return result as FromEntries<E>
}
