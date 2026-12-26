# @mainset/toolkit-js

Невеликі функції JavaScript із типами TypeScript для браузера й Node, без залежностей.

```bash
npm install @mainset/toolkit-js
```

```ts
import { clamp, merge } from '@mainset/toolkit-js';

merge({ server: { port: 3000 } }, { server: { host: 'localhost' } });
// { server: { port: 3000, host: 'localhost' } }

clamp(120, 0, 100); // 100
```

| Функція                             | Що робить                                                      |
| ----------------------------------- | -------------------------------------------------------------- |
| [`clamp`](./api.md#clamp)           | Тримає число в заданих межах                                   |
| [`debounce`](./api.md#debounce)     | Викликає функцію один раз, коли виклики припинилися            |
| [`escapeHtml`](./api.md#escapehtml) | Робить текст безпечним для вставлення в HTML                   |
| [`merge`](./api.md#merge)           | Об'єднує два об'єкти з усім, що в них вкладено                 |
| [`set`](./api.md#set)               | Записує вкладене значення за шляхом, наприклад `users[0].name` |

Пакет містить лише ES-модулі: підключайте його через `import`. `require()` працює з Node 22.12.
