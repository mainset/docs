import { defineDocsApp } from '@mainset/docs-kit';
import React from 'react';

import { MainSetLogo } from './components';

// mainset's docs: one site, a section per project (`src/pages/<project>/content`), each section
// under its group. A section is a folder of markdown pages,
// `src/pages/<section>/content/<locale>/**/*.md`: a folder is a sidebar category (named after
// it; `content/_categories.json` sets its order and collapsed state, a locale's own its label), a
// `01-` prefix orders a file or folder and is left out of the URL. A page missing in a locale
// shows the default locale's version, with a notice.
//
// The sections of the "Dev stack" are npm packages whose docs are written beside their code:
// `ms-docs import` (package.json) makes their English pages of the installed versions.
//
// The `reference` of a service that describes its API (`openapi/<section>.json`) is made by
// `ms-docs openapi`. Its text is changed in the service, never here.
export default defineDocsApp({
  title: 'mainset docs',
  description: {
    en: "The documentation of mainset's packages and services: the UI library, the front-end dev stack, sign-in, hosting, secrets and email.",
    uk: 'Документація пакетів і сервісів mainset: UI-бібліотека, інструменти фронтенд-розробки, вхід, хостинг, секрети й пошта.',
  },
  defaultLocale: 'en',
  locales: {
    en: { label: 'English' },
    uk: { label: 'Українська' },
  },
  // The header lists the sections in one menu, by group; the home page as cards
  groups: {
    ui: {
      label: { en: 'UI', uk: 'UI' },
      description: {
        en: 'What your pages are made of.',
        uk: 'З чого складаються ваші сторінки.',
      },
    },
    'dev-stack': {
      label: { en: 'Dev stack', uk: 'Інструменти розробки' },
      description: {
        en: 'npm packages that build, run, lint and test web apps and libraries.',
        uk: 'npm-пакети, що збирають, запускають, перевіряють і тестують вебзастосунки та бібліотеки.',
      },
    },
    services: {
      label: { en: 'Services', uk: 'Сервіси' },
      description: {
        en: 'They run on our servers: you call them, or deploy to them.',
        uk: 'Працюють на наших серверах: ви звертаєтеся до них або розгортаєте на них.',
      },
    },
  },
  sections: {
    'ui-core': {
      label: 'UI Core',
      group: 'ui',
      description: {
        en: 'Framework-agnostic CSS elements, design tokens and live themes.',
        uk: 'CSS-елементи, дизайн-токени та живі теми, незалежні від фреймворків.',
      },
      // The library's source (the pages themselves are edited in this repository, `editUrl`)
      repositoryUrl: 'https://github.com/mainset/ui-stack',
    },
    cli: {
      label: 'CLI',
      group: 'dev-stack',
      description: {
        en: 'One command, ms-cli: builds, dev servers, the production server, lint, tests.',
        uk: 'Одна команда, ms-cli: збірка, сервери розробки, сервер для production, лінтери, тести.',
      },
    },
    'bundler-webpack': {
      label: { en: 'Webpack bundler', uk: 'Збірка з webpack' },
      group: 'dev-stack',
      description: {
        en: 'webpack presets for web apps: server and client rendering, styles, images, Module Federation.',
        uk: 'Готові налаштування webpack для вебзастосунків: рендеринг на сервері й у браузері, стилі, зображення, Module Federation.',
      },
    },
    'builder-rslib': {
      label: { en: 'Rslib builder', uk: 'Збірка з Rslib' },
      group: 'dev-stack',
      description: {
        en: 'Rslib presets for npm packages: for Node, for browsers, with React components.',
        uk: 'Готові налаштування Rslib для npm-пакетів: для Node, для браузерів, із компонентами React.',
      },
    },
    'dev-stack-fe': {
      label: { en: 'Shared configs', uk: 'Спільні налаштування' },
      group: 'dev-stack',
      description: {
        en: 'Configs of ESLint, Stylelint, Prettier, TypeScript, commitlint and lint-staged.',
        uk: 'Налаштування ESLint, Stylelint, Prettier, TypeScript, commitlint і lint-staged.',
      },
    },
    'toolkit-js': {
      label: 'Toolkit JS',
      group: 'dev-stack',
      description: {
        en: 'Small JavaScript functions for the browser and Node, with no dependencies.',
        uk: 'Невеликі функції JavaScript для браузера й Node, без залежностей.',
      },
    },
    // What serves every product: the console's pages of the workspace
    workspace: {
      label: { en: 'Your workspace', uk: 'Робочий простір' },
      group: 'services',
      description: {
        en: 'What all products share: the people of a workspace, its domains and what it pays.',
        uk: 'Що спільного в усіх продуктів: люди робочого простору, його домени та оплата.',
      },
    },
    // What the APIs of all products have in common. Each product's own reference is in its section
    api: {
      label: { en: 'API basics', uk: 'Основи API' },
      group: 'services',
      description: {
        en: 'Keys, answers, lists, errors and sending a request again: the same for every product.',
        uk: 'Ключі, відповіді, списки, помилки й повторні запити: однакові для всіх продуктів.',
      },
    },
    'ms-auth': {
      label: 'msAuth',
      group: 'services',
      description: {
        en: 'Sign-up and sign-in for any app, through an HTTP API: passwords, Google, sessions.',
        uk: 'Реєстрація та вхід для будь-якого застосунку через HTTP API: паролі, Google, сесії.',
      },
    },
    'ms-hosting': {
      label: 'msHosting',
      group: 'services',
      description: {
        en: 'Node.js apps, containers and static sites on our servers, deployed from GitHub Actions without a key.',
        uk: 'Застосунки Node.js, контейнери й статичні сайти на наших серверах: розгортання з GitHub Actions без ключів.',
      },
    },
    'ms-secrets': {
      label: 'msSecrets',
      group: 'services',
      description: {
        en: 'API keys and passwords for your apps and CI: kept encrypted, never shown without a passkey.',
        uk: 'API-ключі й паролі для ваших застосунків і CI: зберігаються зашифрованими, без ключа доступу не показуються.',
      },
    },
    'ms-email': {
      label: 'msEmail',
      group: 'services',
      description: {
        en: 'Transactional email through an API, and broadcasts: your own domains, your own reputation.',
        uk: 'Транзакційні листи через API і розсилки: ваші власні домени, ваша власна репутація.',
      },
    },
    'ms-payments': {
      label: 'msPayments',
      group: 'services',
      description: {
        en: 'Take payments in your app through one API, with your own account at a payment company.',
        uk: 'Приймайте платежі у своєму застосунку через один API — з власним обліковим записом у платіжній компанії.',
      },
    },
  },
  logo: <MainSetLogo />,
  // The header's repository link, on pages without a section's own
  repositoryUrl: 'https://github.com/mainset/docs',
  // The site's pages are mainset.io's `/{lang}/docs/…` (mainset.io's proxy fetches them, on the
  // same paths, from the docs' own app on msHosting): every language in the URL, English too, as
  // on the rest of mainset.io
  prefixDefaultLocale: true,
  basePath: 'docs',
  // The canonical and `hreflang` links are full URLs from it, as search engines require
  url: 'https://mainset.io',
  // mainset.io's language cookie: `mainset.io/` opens in the language picked here
  localeCookie: 'locale',
  editUrl: 'https://github.com/mainset/docs/edit/main/apps/docs/src/pages/',
});
