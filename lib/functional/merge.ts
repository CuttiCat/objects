import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"

/** Array merge policy for deep merge. */
export type ArrayDeepMergePolicy = "replace" | "merge"

/**
 * Options for {@link deepMerge}.
 *
 * All fields are optional: unspecified values match the default behavior
 * (for arrays — see `arrayMergePolicy` below).
 */
export type DeepMergeOptions = FullyUndefinable<{
  /**
   * How to merge values when both the left and right objects have arrays under the same key.
   *
   * - **`replace`** (default) — the right array fully replaces the left.
   * - **`merge`** — element-wise merge by index: plain objects are merged recursively via
   *   `deepMerge`; scalars and type mismatches — the right element wins if defined;
   *   nested arrays are handled with the same policy.
   */
  arrayMergePolicy: ArrayDeepMergePolicy
}>

/**
 * Recursively merges objects. Values from right-hand objects overwrite left-hand ones.
 * By default arrays are replaced entirely (not merged by index).
 * `null` and `undefined` in the arguments array are skipped.
 *
 * @param objects — objects to merge (left to right, last wins)
 * @param options — {@link DeepMergeOptions}
 *
 * @example
 * ```ts
 * deepMerge([{ a: 1, b: { x: 1 } }, { b: { y: 2 } }])
 * // { a: 1, b: { x: 1, y: 2 } }
 *
 * deepMerge([{ items: [1, 2] }, { items: [3, 4] }])
 * // { items: [3, 4] }
 *
 * deepMerge(
 *   [{ items: [{ x: 1 }, { x: 2 }] }, { items: [{ y: 1 }, { y: 2 }] }],
 *   { arrayMergePolicy: "merge" }
 * )
 * // { items: [{ x: 1, y: 1 }, { x: 2, y: 2 }] }
 * ```
 */
export function deepMerge<T1 extends object, T2 extends object>(
  objects: readonly [DeepReadonly<T1>, DeepReadonly<T2>],
  options?: Readonly<DeepMergeOptions>
): DeepReadonly<T1 & T2>

export function deepMerge<T1 extends object, T2 extends object, T3 extends object>(
  objects: readonly [DeepReadonly<T1>, DeepReadonly<T2>, DeepReadonly<T3>],
  options?: Readonly<DeepMergeOptions>
): DeepReadonly<T1 & T2 & T3>

export function deepMerge<
  T1 extends object,
  T2 extends object,
  T3 extends object,
  T4 extends object,
>(
  objects: readonly [DeepReadonly<T1>, DeepReadonly<T2>, DeepReadonly<T3>, DeepReadonly<T4>],
  options?: Readonly<DeepMergeOptions>
): DeepReadonly<T1 & T2 & T3 & T4>

export function deepMerge<T extends object>(
  objects: ReadonlyArray<DeepReadonly<T> | null | undefined>,
  options?: Readonly<DeepMergeOptions>
): T

export function deepMerge(
  objects: ReadonlyArray<DeepReadonly<object> | null | undefined>,
  options?: Readonly<DeepMergeOptions>
): object

export function deepMerge(
  objects: ReadonlyArray<DeepReadonly<object> | null | undefined>,
  options: Readonly<DeepMergeOptions> = {}
): object {
  const { arrayMergePolicy = "replace" } = options
  const result: object = {}

  for (const object of objects) {
    if (object == null) continue

    for (const objectKey of Reflect.ownKeys(object)) {
      const objectValue = object[objectKey as keyof object]

      if (typeof objectValue !== "object" || objectValue === null) {
        result[objectKey as keyof object] = objectValue
        continue
      }

      const oldResultValue = result[objectKey as keyof object]

      if (Array.isArray(objectValue) || Array.isArray(oldResultValue)) {
        if (
          Array.isArray(objectValue) &&
          Array.isArray(oldResultValue) &&
          arrayMergePolicy === "merge"
        ) {
          result[objectKey as keyof object] = mergeArraysByIndex(
            oldResultValue,
            objectValue,
            options
          ) as object[keyof object]
        } else {
          result[objectKey as keyof object] = objectValue
        }
        continue
      }

      result[objectKey as keyof object] = deepMerge(
        [oldResultValue, objectValue],
        options
      ) as object[keyof object]
    }
  }

  return result
}

function mergeArraysByIndex(
  left: unknown[],
  right: unknown[],
  options: Readonly<DeepMergeOptions>
): unknown[] {
  const { arrayMergePolicy } = options
  const length = Math.max(left.length, right.length)
  const result: unknown[] = new Array(length)

  for (let i = 0; i < length; i++) {
    const leftValue = left[i]
    const rightValue = right[i]

    if (rightValue === undefined) {
      result[i] = leftValue
      continue
    }
    if (leftValue === undefined) {
      result[i] = rightValue
      continue
    }

    if (
      typeof leftValue === "object" &&
      leftValue !== null &&
      !Array.isArray(leftValue) &&
      typeof rightValue === "object" &&
      rightValue !== null &&
      !Array.isArray(rightValue)
    ) {
      result[i] = deepMerge([leftValue, rightValue], options)
      continue
    }

    if (Array.isArray(leftValue) && Array.isArray(rightValue) && arrayMergePolicy === "merge") {
      result[i] = mergeArraysByIndex(leftValue, rightValue, options)
      continue
    }

    result[i] = rightValue
  }

  return result
}
