# @mainset/builder-rslib

Збирає npm-пакет із TypeScript, SCSS і компонентів React за допомогою [Rslib](https://rslib.rs): ES-модулі, CommonJS і типи. Власних налаштувань писати не треба.

## Встановлення

```bash
npm install -D @mainset/builder-rslib @mainset/cli @mainset/dev-stack-fe
```

[`@mainset/cli`](../../../cli/content/uk/index.md) має команду, що запускає збірку, [`@mainset/dev-stack-fe`](../../../dev-stack-fe/content/uk/index.md) — TypeScript і його налаштування. Потрібні обидва.

## Зібрати пакет

Додайте `tsconfig.build-type.json`:

```json
{
  "extends": "@mainset/dev-stack-fe/tsconfig--type-only",
  "include": ["src"]
}
```

Далі оберіть команду за вмістом пакета:

| У пакеті                              | Команда                                           |
| ------------------------------------- | ------------------------------------------------- |
| TypeScript для Node або для будь-чого | `ms-cli node-sourcer --exec build`                |
| Код для браузера, CSS, SCSS           | `ms-cli node-sourcer --exec build --target web`   |
| Компоненти React                      | `ms-cli node-sourcer --exec build --target react` |

З `--bundless` кожен файл збирається окремо, без нього виходить один файл.

## Документація

| Сторінка                                         | Про що                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------- |
| [Готові налаштування](./presets.md)              | Що робить кожен варіант збірки і які файли пише                       |
| [Налаштування](./configuration.md)               | Як змінити збірку у `rslib.config.mts`                                |
| [Стилі, зображення, типи](./types-and-assets.md) | Що дає імпорт стилів чи зображення і як вони потрапляють у застосунок |
| [Рецепти](./recipes.md)                          | Цілі пакети для типових завдань                                       |

Ці сторінки поки англійською.
