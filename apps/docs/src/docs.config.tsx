import { defineDocsApp } from '@mainset/docs-kit';
import React from 'react';

import { MainSetLogo } from './components';

// mainset's docs: one site, a section per project (`src/pages/<project>/content`), each section
// under its group. A section is a folder of markdown pages,
// `src/pages/<section>/content/<locale>/**/*.md`: a folder is a sidebar category (named after
// it; `content/_categories.json` sets its order and collapsed state, a locale's own its label), a
// `01-` prefix orders a file or folder and is left out of the URL. A page missing in a locale
// shows the default locale's version, with a notice.
export default defineDocsApp({
  title: 'mainset docs',
  defaultLocale: 'en',
  locales: {
    en: { label: 'English' },
    uk: { label: 'Українська' },
  },
  // The header lists the sections in one menu, by group; the home page as cards
  groups: {
    packages: { label: { en: 'Packages', uk: 'Пакети' } },
    services: { label: { en: 'Services', uk: 'Сервіси' } },
  },
  sections: {
    'ui-core': {
      label: 'UI Core',
      group: 'packages',
      description: {
        en: 'Framework-agnostic CSS elements, design tokens and live themes.',
        uk: 'CSS-елементи, дизайн-токени та живі теми, незалежні від фреймворків.',
      },
      // The library's source (the pages themselves are edited in this repository, `editUrl`)
      repositoryUrl: 'https://github.com/mainset/ui-stack',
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
