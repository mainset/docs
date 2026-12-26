import { generateReactRslibConfig } from '@mainset/builder-rslib';

// NOTE: compiled for the root `.browserslistrc`, the Node half (`src/node`) too: Node 26
// handles everything the 2021 browsers do, so one target fits both
export default generateReactRslibConfig(
  {},
  {
    // NOTE: ESM only. The browser half is consumed by a bundler and the Node half by webpack /
    // the `ms-docs` bin, all of which import ESM; a CJS copy would only double the package
    formats: ['esm'],
    // NOTE: the engine's HTML template ships as a source file, html-webpack-plugin reads it
    exclude: ['**/*.html'],
  },
);
