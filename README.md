# @cutticat/objects

Библиотека утилит для работы с объектами в проекте CuttiCat.

## Содержание

- [Обзор](#обзор)
- [Установка](#установка)
- [Быстрый старт](#быстрый-старт)
- [API](#api)
- [Документация](#документация)
- [Требования](#требования)

## Обзор

Библиотека предоставляет проверки (isPlainObject, isEmpty), преобразования объектов (mapKeys, mapValues, mapEntries), слияние (deepMerge) и глубокое сравнение (deepEqual). Использует типы из `@cutticat/types`.

## Установка

```bash
pnpm i @cutticat/objects
```

## Быстрый старт

```typescript
import {
  isPlainObject,
  isEmpty,
  mapKeys,
  mapValues,
  mapEntries,
  deepMerge,
  deepEqual,
  pick,
  omit,
  pickBy,
  omitBy,
  compact,
  deepCompact,
} from "@cutticat/objects"

// Проверки
isPlainObject({ a: 1 })   // true
isEmpty("")                // true

// Преобразования
mapKeys({ foo: 1 }, k => k.toUpperCase())  // { FOO: 1 }
mapValues({ a: 1, b: 2 }, v => (v as number) * 2)  // { a: 2, b: 4 }
deepMerge([{ a: 1, b: { x: 1 } }, { b: { y: 2 } }])  // { a: 1, b: { x: 1, y: 2 } }
deepEqual({ a: 1 }, { a: 1 })                        // true
deepEqual({ a: 1 }, { a: 2 })                        // false

// Выбор и фильтрация
pick({ a: 1, b: 2, c: 3 }, ["a", "c"])  // { a: 1, c: 3 }
omit({ a: 1, b: 2, c: 3 }, ["b"])       // { a: 1, c: 3 }
compact({ a: 1, b: null, c: undefined })  // { a: 1 }
deepCompact({ a: { b: undefined, c: 1 } })  // { a: { c: 1 } }
```

## API

### Checks

- `isPlainObject(value)` — проверяет, является ли значение plain object (исключает Date, RegExp, массивы)
- `isEmpty(value, options?)` — проверяет пустоту (строки, массивы, объекты; рекурсивно — пусто только если все элементы пустые)
- `IsEmptyOptions` — опции: `ignore`, `count`, `noRecursive`

### Functional

- `mapKeys(object, callback)` — преобразует ключи
- `mapValues(object, callback)` — преобразует значения
- `mapEntries(object, callback)` — преобразует пары ключ-значение
- `deepMerge(objects, options?)` — рекурсивно объединяет объекты из **массива** `objects` (слева направо, последний выигрывает); `null`/`undefined` в массиве пропускаются
  - по умолчанию **массивы в значениях** заменяются целиком (как в v2)
  - `options.arrayMergePolicy: "merge"` — сливать массивы по индексу (объекты в элементах — рекурсивно; примитивы — правый операнд)
  - для кортежей из 2–4 объектов тип результата выводится как пересечение (`T1 & T2 & …`)
  - типы: `DeepMergeOptions`, `ArrayDeepMergePolicy`
- `deepEqual(a, b, options?)` — рекурсивно сравнивает значения; plain object и массивы — по содержимому, `Date` — по `getTime()`, прочие объекты — только по ссылке
  - `options.nullAsUndefined` — `null` и `undefined` равны друг другу
  - `options.missingKeyAsUndefined` — отсутствующий ключ в plain object равен явному `undefined`
  - тип: `DeepEqualOptions`
- `pick(object, keys)` — выбирает указанные ключи
- `omit(object, keys)` — исключает указанные ключи
- `pickBy(object, predicate)` — выбирает пары по предикату
- `omitBy(object, predicate)` — исключает пары по предикату
- `compact(object)` — удаляет null и undefined только на верхнем уровне объекта
- `deepCompact(object)` — рекурсивно удаляет null и undefined в plain-объектах; в массивах отбрасывает null/undefined элементы

## Документация

Подробная документация:

- [Структура проекта](documents/STRUCTURE.md)
- [Скрипты](documents/SCRIPTS.md)
- [Руководство по стилю](documents/STYLE_GUIDE.md)

Полная документация API доступна в JSDoc-комментариях. Используйте автодополнение IDE для просмотра.

## Требования

- Node.js >= 22.0.0
- pnpm >= 10.17.0
- TypeScript >= 5.9.0
