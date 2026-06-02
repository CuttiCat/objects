# Структура @cutticat/objects

> Организация файлов и директорий библиотеки утилит для работы с объектами CuttiCat

## Содержание

- [Обзор](#обзор)
- [Корневая директория](#корневая-директория)
- [Конфигурация](#конфигурация)

## Обзор

`@cutticat/objects` — библиотека утилит для работы с объектами (проверки, преобразования). Собирается в ESM-модуль через tsdown. Исходники в `lib/`, тесты в `tests/`, артефакты — в `dist/`.

## Корневая директория

```txt
objects/
├── lib/                    # Исходный код библиотеки
├── tests/                  # Тесты
├── documents/              # Документация (SCRIPTS.md, STYLE_GUIDE.md, STRUCTURE.md)
├── dist/                   # Артефакты сборки (генерируется)
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.json           # Конфигурация TypeScript
├── tsconfig.build.json     # Конфигурация для сборки
├── tsdown.config.ts        # Конфигурация tsdown
├── biome.json              # Линтер и форматтер Biome
├── gitflic-ci.yaml
├── .editorconfig
├── .gitignore
├── .cursorignore
├── .gitattributes
├── .npmrc
├── LICENSE.txt
└── README.md
```

## Конфигурация

- **tsconfig.json** — конфигурация TypeScript (включает `lib/` и `tests/`)
- **tsconfig.build.json** — расширяет tsconfig, только `lib/` для сборки
- **tsdown.config.ts** — сборка из `lib/index.ts` в `dist/`
- **biome.json** — форматирование и линтинг
