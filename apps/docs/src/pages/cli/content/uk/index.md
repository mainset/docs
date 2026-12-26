# @mainset/cli

Одна команда, `ms-cli`, щоб збирати, запускати, перевіряти й тестувати вебзастосунки та npm-пакети.

## Швидкий старт

Новий застосунок на React із рендерингом на сервері:

```bash
npx @mainset/cli init my-app
cd my-app
cp .env.example .env
npm install
npm run dev
```

Він відкриється на http://localhost:3000. Потрібен Node 26.15.1 або новіший.

У вже наявному проєкті встановіть пакети й додайте потрібні команди до `package.json`:

```bash
npm install -D @mainset/cli @mainset/dev-stack-fe
```

```json
{
  "scripts": {
    "dev": "cross-env NODE_ENV=development ms-cli web-app --exec serve",
    "build": "ms-cli web-app --exec build",
    "serve": "ms-cli web-app --exec serve-static",
    "lint": "ms-cli lint",
    "check": "ms-cli source-code --exec check",
    "test": "ms-cli test"
  }
}
```

Для вебзастосунку додайте ще [`@mainset/bundler-webpack`](../../../bundler-webpack/content/uk/index.md), для пакета зі стилями чи компонентами — [`@mainset/builder-rslib`](../../../builder-rslib/content/uk/index.md).

> [!WARNING]
> У терміналі пишіть `npx @mainset/cli <команда>`, а не `npx ms-cli`. Там, де `@mainset/cli` не встановлено, `npx ms-cli` завантажить і запустить чужий пакет із такою назвою.

## Команди

| Команда                                    | Що робить                                                         |
| ------------------------------------------ | ----------------------------------------------------------------- |
| [`ms-cli init`](./init.md)                 | Створює застосунок або додає файли налаштувань до проєкту         |
| [`ms-cli web-app`](./web-app.md)           | Збирає вебзастосунок, запускає сервер розробки, віддає збірку     |
| [`ms-cli source-code`](./source-code.md)   | Компілює пакет із TypeScript або лише перевіряє типи              |
| [`ms-cli node-sourcer`](./node-sourcer.md) | Збирає пакет за допомогою Rslib                                   |
| [`ms-cli lint`](./lint.md)                 | Запускає ESLint і Stylelint для всього проєкту чи змінених файлів |
| [`ms-cli test`](./test.md)                 | Модульні, інтеграційні та e2e-тести, звіт про покриття            |
| [`ms-cli purge`](./purge.md)               | Видаляє теки `node_modules` і `dist`                              |

Докладніше: [рендеринг на сервері](./ssr-server.md), [проксі](./proxy.md), [змінні середовища](./environment.md), [production і Docker](./production.md), [помилки та що з ними робити](./troubleshooting.md). Ці сторінки поки англійською.
