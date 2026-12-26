# @mainset/bundler-webpack

Готові налаштування webpack для вебзастосунків: рендеринг на сервері й у браузері, TypeScript, React, SCSS, зображення та Module Federation.

## Встановлення

```bash
npm install -D @mainset/cli @mainset/dev-stack-fe @mainset/bundler-webpack
```

Команду, що запускає збірку, має [`@mainset/cli`](../../../cli/content/uk/index.md). webpack, Babel, Sass і PostCSS уже входять до цього пакета: окремо їх не встановлюйте.

Новий застосунок, де все вже налаштовано, створює `npx @mainset/cli init my-app`.

## Змінити збірку

Файл налаштувань не обов'язковий. Щоб щось змінити, додайте `config/webpack.config.mjs`:

```js
// config/webpack.config.mjs
import { generateEnvBasedWebpackConfig } from '@mainset/bundler-webpack';

export default generateEnvBasedWebpackConfig({
  output: { publicPath: 'https://cdn.example.com/my-app/' },
});
```

Перший аргумент приймає будь-які параметри webpack і додається до готових налаштувань.

## Документація

| Сторінка                                    | Про що                                                                |
| ------------------------------------------- | --------------------------------------------------------------------- |
| [Налаштування](./configuration.md)          | Які файли шукає збірка, `config/webpack.config.mjs`, усі значення     |
| [Стилі та файли](./styles-and-assets.md)    | SCSS, CSS Modules, PostCSS, зображення, шрифти, SVG, тека `public`    |
| [Браузери](./browsers.md)                   | У яких браузерах працює збірка і як їх обрати                         |
| [Рецепти](./recipes.md)                     | Абсолютні імпорти, CDN, константи, Tailwind, сервер розробки          |
| [Плагіни](./plugins.md)                     | Значення, відомі під час збірки, і стилі всередині сторінки           |
| [Критичний CSS](./critical-css.md)          | Лише той CSS, який потрібен сторінці, прямо в її HTML                 |
| [Module Federation](./module-federation.md) | Частини сторінки з інших застосунків, також із рендерингом на сервері |

Ці сторінки поки англійською.
