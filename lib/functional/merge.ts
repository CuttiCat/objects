import type { FullyUndefinable, IsOptional, IsPlainObject, Simplify } from "@cutticat/types"
import { isPlainObject } from "@/checks/plain.js"
import { defineValue, ownKeys, readValue } from "@/internal/own.js"
import type { NotIterable } from "@/internal/types.js"

/** How {@link deepMerge} treats two arrays under the same key. */
export type ArrayDeepMergePolicy = "replace" | "merge"

/**
 * Options for {@link deepMerge}.
 *
 * @typeParam Policy - Array policy, so the result type can follow it.
 */
export type DeepMergeOptions<Policy extends ArrayDeepMergePolicy = ArrayDeepMergePolicy> =
  FullyUndefinable<{
    /**
     * Two arrays under the same key: `replace` takes the right one, `merge` merges them element
     * by element, plain objects recursively, the right element winning unless it is
     * `undefined`. Defaults to `replace`.
     */
    arrayMergePolicy: Policy
  }>

/**
 * Merges objects from left to right: a right value overwrites a left one, and two plain objects
 * under the same key are merged recursively. Arrays follow `arrayMergePolicy`. Other objects,
 * such as `Date`, `Map`, or class instances, are taken from the right as they are. `null` and
 * `undefined` in `objects` are skipped; an explicit `undefined` value overwrites. Keys such as
 * `"__proto__"` become plain properties, so merging parsed JSON cannot pollute a prototype. Plain
 * objects that lead back to themselves are not supported: merging them recurses without end.
 *
 * @typeParam Objects - Merged objects, left to right.
 * @typeParam Policy - Array policy, read from `options`.
 * @param objects - Objects to merge, not arrays or other iterables; a tuple gives a precise result
 *   type.
 * @param options - Merge options.
 * @returns A new object; values that are not merged are shared with the inputs.
 *
 * @example
 * ```typescript
 * deepMerge([{ a: 1, b: { x: 1 } }, { b: { y: 2 } }]) // { a: 1, b: { x: 1, y: 2 } }
 * deepMerge([{ items: [1, 2] }, { items: [3] }]) // { items: [3] }
 * deepMerge([{ items: [{ x: 1 }] }, { items: [{ y: 1 }] }], { arrayMergePolicy: "merge" })
 * // { items: [{ x: 1, y: 1 }] }
 * ```
 */
export function deepMerge<
  Objects extends ((object & NotIterable) | null | undefined)[],
  Policy extends ArrayDeepMergePolicy = "replace",
>(
  objects: readonly [...Objects],
  options?: Readonly<DeepMergeOptions<Policy>>
): DeepMerged<Objects, Policy>

export function deepMerge(
  objects: readonly (object | null | undefined)[],
  options: Readonly<DeepMergeOptions> = {}
): object {
  const result = {}

  for (const object of objects) {
    if (object == null) continue

    for (const key of ownKeys(object)) {
      const value = readValue(object, key)
      const previous = Object.hasOwn(result, key) ? readValue(result, key) : undefined
      defineValue(result, key, mergeValue(previous, value))
    }
  }

  return result

  // Helpers

  /** The value under one key after merging `right` over `left`. */
  function mergeValue(left: unknown, right: unknown): unknown {
    if (isPlainObject(right)) {
      return deepMerge([isPlainObject(left) ? left : undefined, right], options)
    }

    if (options.arrayMergePolicy === "merge" && Array.isArray(left) && Array.isArray(right)) {
      return Array.from({ length: Math.max(left.length, right.length) }, (_, index) =>
        right[index] === undefined ? left[index] : mergeValue(left[index], right[index])
      )
    }

    return right
  }
}

// Result type

/**
 * The result of {@link deepMerge} over `Objects`: a right value overwrites a left one, two plain
 * objects merge recursively, arrays follow `Policy`. A key that may be absent on the right keeps
 * the left value; a left value that may be absent, `null`, or not a plain object may also leave
 * the right one alone. An element of `Objects` that may be `null` or `undefined`, or an array of
 * unknown length, counts as possibly absent.
 *
 * Some limits of TypeScript show here. An index signature on one side absorbs the literal keys of
 * the other: `string | "a"` is `string`, so `a` gets the value type of the signature. The keys `1`
 * and `"1"` stay apart, though they are one key at runtime. And inside a generic function the
 * result is computed only once the type parameters are known, so its properties are not visible
 * there. Unions merge member by member, so merging several large unions multiplies their members
 * and may hit the depth limit of TypeScript.
 *
 * @typeParam Objects - Merged objects, left to right.
 * @typeParam Policy - Array policy.
 */
export type DeepMerged<
  Objects extends readonly unknown[],
  Policy extends ArrayDeepMergePolicy = "replace",
> = MergeAll<Objects, Policy, Empty>

/** The result before any object is merged. */
type Empty = Record<never, never>

type MergeAll<Objects extends readonly unknown[], Policy, Result> = Objects extends readonly [
  infer First,
  ...infer Rest,
]
  ? MergeAll<Rest, Policy, MergeStep<Result, First, Policy>>
  : Objects extends readonly [...infer Init, infer Last]
    ? MergeStep<MergeAll<Init, Policy, Result>, Last, Policy>
    : number extends Objects["length"]
      ? MergeStep<Result, Objects[number] | undefined, Policy>
      : Result

/**
 * One object over the result so far; a possibly absent one only partly. A union on either side
 * merges member by member, as each member has keys of its own.
 */
type MergeStep<Result, Next, Policy> = [NonNullable<Next>] extends [never]
  ? Result
  : null extends Next
    ? MergeAcross<Result, Partial<NonNullable<Next>>, Policy>
    : undefined extends Next
      ? MergeAcross<Result, Partial<NonNullable<Next>>, Policy>
      : MergeAcross<Result, Next, Policy>

type MergeAcross<A, B, Policy> = A extends unknown
  ? B extends unknown
    ? Merge<A, B, Policy>
    : never
  : never

/**
 * `B` over `A`, key by key; a key is optional when it may be absent from both. An empty half is
 * left out, so the result is one plain object type.
 */
type Merge<A, B, Policy> = [OptionalKeys<A, B>] extends [never]
  ? { [K in keyof A | keyof B]: MergedValue<A, B, K, Policy> }
  : [Exclude<keyof A | keyof B, OptionalKeys<A, B>>] extends [never]
    ? { [K in OptionalKeys<A, B>]?: MergedValue<A, B, K, Policy> }
    : Simplify<
        {
          [K in Exclude<keyof A | keyof B, OptionalKeys<A, B>>]: MergedValue<A, B, K, Policy>
        } & { [K in OptionalKeys<A, B>]?: MergedValue<A, B, K, Policy> }
      >

/** Keys absent or optional on both sides. */
type OptionalKeys<A, B> =
  | (Exclude<keyof A, keyof B> & OptionalOf<A>)
  | (Exclude<keyof B, keyof A> & OptionalOf<B>)
  | (OptionalOf<A> & OptionalOf<B>)

type OptionalOf<T> = Extract<
  { [K in keyof T]-?: IsOptional<T, K> extends true ? K : never }[keyof T],
  PropertyKey
>

type MergedValue<A, B, K, Policy> = K extends keyof B
  ? IsOptional<B, K> extends true
    ? Either<MergeValue<LeftValue<A, K>, Required<B>[K], Policy>, KeptValue<A, K>>
    : MergeValue<LeftValue<A, K>, Required<B>[K], Policy>
  : KeptValue<A, K>

/** The left value under `K` as the right one meets it: `undefined` where it may be absent. */
type LeftValue<A, K> = K extends keyof A
  ? IsOptional<A, K> extends true
    ? Required<A>[K] | undefined
    : A[K]
  : undefined

/** The left value under `K` where the right side has none. */
type KeptValue<A, K> = K extends keyof A ? Required<A>[K] : never

/** Two values under one key: each member on the right against the matching part on the left. */
type MergeValue<Left, Right, Policy> = Right extends unknown
  ? IsPlainObject<Right> extends true
    ? OrReplaced<Left, PlainPart<Left>, MergeEach<PlainPart<Left>, Right, Policy>, Right>
    : Policy extends "merge"
      ? Right extends readonly (infer RightElement)[]
        ? OrReplaced<
            Left,
            Extract<Left, readonly unknown[]>,
            // The left element where the right array is shorter, the right one alone where the
            // left array is
            (
              | ArrayElement<Left>
              | MergeValue<ArrayElement<Left> | undefined, RightElement, Policy>
            )[],
            Right
          >
        : Right
      : Right
  : never

/**
 * `Merged`, the value when `Left` is `Part` and merges with the right one, joined by `Right`
 * itself when the rest of `Left`, such as an absent value, `null`, or a `Date`, is replaced.
 */
type OrReplaced<Left, Part, Merged, Right> = [Exclude<Left, Part>] extends [never]
  ? [Left] extends [never]
    ? Right
    : Merged
  : Either<Merged, Right>

type MergeEach<Left, Right, Policy> = Left extends unknown ? Merge<Left, Right, Policy> : never

type PlainPart<T> = T extends unknown ? (IsPlainObject<T> extends true ? T : never) : never

type ArrayElement<T> = T extends readonly (infer E)[] ? E : never

/** `X | Y`, or `X` alone when the two describe the same values, so the result reads as one type. */
type Either<X, Y> = [X] extends [Y] ? ([Y] extends [X] ? X : X | Y) : X | Y
