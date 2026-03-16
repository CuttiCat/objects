import type { DeepReadonly } from "@moontalk/types"

/**
 * Рекурсивно объединяет объекты. Значения правых объектов перезаписывают левые.
 * Массивы заменяются целиком (не мержатся по индексам).
 * null и undefined в списке аргументов пропускаются.
 *
 * @param objects — объекты для объединения (порядок: слева направо, последний выигрывает)
 * @returns новый объект — результат глубокого слияния
 *
 * @example
 * ```ts
 * deepMerge({ a: 1, b: { x: 1 } }, { b: { y: 2 } })
 * // { a: 1, b: { x: 1, y: 2 } }
 *
 * deepMerge({ items: [1, 2] }, { items: [3, 4] })
 * // { items: [3, 4] }
 * ```
 */
export function deepMerge<T extends object>(
  ...objects: DeepReadonly<T | null | undefined>[]
): T

export function deepMerge<T1 extends object, T2 extends object>(
  object1: DeepReadonly<T1>,
  object2: DeepReadonly<T2>
): DeepReadonly<T1 & T2>

export function deepMerge<T1 extends object, T2 extends object, T3 extends object>(
  object1: DeepReadonly<T1>,
  object2: DeepReadonly<T2>,
  object3: DeepReadonly<T3>
): DeepReadonly<T1 & T2 & T3>

export function deepMerge<
  T1 extends object,
  T2 extends object,
  T3 extends object,
  T4 extends object,
>(
  object1: DeepReadonly<T1>,
  object2: DeepReadonly<T2>,
  object3: DeepReadonly<T3>,
  object4: DeepReadonly<T4>
): DeepReadonly<T1 & T2 & T3 & T4>

export function deepMerge<T extends object>(
  ...objects: DeepReadonly<T | null | undefined>[]
): T {
  const result: T = {} as T

  for (const object of objects) {
    if (object == null) continue

    for (const objectKey of Reflect.ownKeys(object)) {
      const objectValue = object[objectKey as keyof object]

      if (typeof objectValue !== "object" || objectValue === null) {
        result[objectKey as keyof T] = objectValue
        continue
      }

      const oldResultValue = result[objectKey as keyof object]

      if (Array.isArray(objectValue) || Array.isArray(oldResultValue)) {
        result[objectKey as keyof T] = objectValue
        continue
      }

      result[objectKey as keyof T] = deepMerge(oldResultValue, objectValue) as T[keyof T]
    }
  }

  return result
}
