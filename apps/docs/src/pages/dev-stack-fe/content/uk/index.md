# @mainset/dev-stack-fe

Спільні налаштування ESLint, Stylelint, Prettier, TypeScript, commitlint і lint-staged для вебзастосунків, пакетів і сервісів на Node. Кожне працює одразу, і кожне можна доповнити.

## Швидкий старт

Одна команда пише файли налаштувань і пропонує встановити все потрібне:

```bash
npx @mainset/cli init --mode config
```

> [!WARNING]
> Вона замінює файли з такими самими назвами. Щоб залишити свої, додайте `--keep-existing`.

Вам залишається дві речі:

1. Увімкнути Git-хуки: `npm pkg set scripts.prepare=husky && npm run prepare`.
2. Додати `tsconfig.json`. Для вебзастосунку:

```json
{
  "extends": [
    "@mainset/dev-stack-fe/tsconfig--bundler",
    "@mainset/dev-stack-fe/tschunk--react"
  ],
  "compilerOptions": { "noEmit": true },
  "include": ["src"]
}
```

## Документація

| Сторінка                      | Про що                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------- |
| [ESLint](./eslint.md)         | Правила та звідки вони, код для Node, монорепозиторії, код без React            |
| [Stylelint](./stylelint.md)   | Правила для SCSS, назви класів, CSS Modules, кольори                            |
| [Prettier](./prettier.md)     | Стиль коду, порядок імпортів, редактори, файли, які не чіпати                   |
| [TypeScript](./typescript.md) | Який tsconfig обрати для застосунку, бібліотеки, сервісу чи монорепозиторію     |
| [Коміти](./commits.md)        | Повідомлення комітів, перевірки перед комітом, Git-хуки, ті самі перевірки в CI |

Ці сторінки поки англійською.
