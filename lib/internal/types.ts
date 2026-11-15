import type { KeyToOwn } from "@cutticat/types"

/**
 * An object that is not an array, `Map`, `Set`, or another iterable: what the functions over keys
 * and values take. Their result is always a plain object, which would not match the type of an
 * array or a collection.
 */
export type NotIterable = { readonly [Symbol.iterator]?: never }

/** The keys of every member of a union, not only the shared ones, number keys as strings. */
export type AnyKey<T> = T extends unknown ? KeyToOwn<keyof T> : never

/** The values of every member of a union. */
export type AnyValue<T> = T extends unknown ? T[keyof T] : never
