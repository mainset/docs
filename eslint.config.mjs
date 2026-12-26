import {
  defineConfig,
  eslintMainsetConfig,
} from '@mainset/dev-stack-fe/eslint';

export default defineConfig([
  ...eslintMainsetConfig,
  {
    rules: {
      // NOTE: the rule wants a flag on every regex. None of them needs one here
      'require-unicode-regexp': 'off',
    },
  },
]);
