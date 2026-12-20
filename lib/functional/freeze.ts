import type { DeepReadonly } from "@cutticat/types"
import { isPlainObject } from "#/checks/objects.ts"

/**
 * Freezes a value in place, every level of plain objects and arrays included: the runtime
 * counterpart of `DeepReadonly`. Other objects, such as `Date`, `Map`, or class instances, are
 * left as they are, as freezing would not stop their methods from changing them.
 *
 * @typeParam T - Value type.
 * @param value - Value to freeze.
 * @returns The same value, typed as read-only.
 *
 * @example
 * ```typescript
 * const config = deepFreeze({ server: { port: 80 }, hosts: ["a"] })
 * config.server.port = 81 // type error, and a `TypeError` in strict mode
 * ```
 */
export function deepFreeze<T>(value: T): DeepReadonly<T> {
  // Values already frozen here, which shared references and cycles lead back to
  const seen = new WeakSet<object>()

  freeze(value)
  return value as DeepReadonly<T>

  // Helpers

  function freeze(value: unknown): void {
    if (!(Array.isArray(value) || isPlainObject(value)) || seen.has(value)) return

    seen.add(value)
    Object.freeze(value)

    // Data properties only: reading an accessor would run its getter
    for (const key of Reflect.ownKeys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key)
      if (descriptor && "value" in descriptor) freeze(descriptor.value)
    }
  }
}
