import { describe, expect, it } from '@mainset/cli/test';
import { colorSchemeScript } from '@mainset/react/hooks';
import { readFileSync } from 'node:fs';

const template = readFileSync(
  new URL('../engine/index.template.html', import.meta.url),
  'utf8',
);

// NOTE: Prettier lays the template's copy out over lines: compare the code, not its spacing
const asCode = (script: string) => script.replace(/[\s;"']/g, '');

describe('index.template.html', () => {
  it("inlines @mainset/react's color-scheme script, so the template and the hook share a key", () => {
    const [, inlineScript = ''] =
      /<script>([\s\S]*?)<\/script>/.exec(template) ?? [];

    expect(asCode(inlineScript)).toBe(asCode(colorSchemeScript()));
  });
});
