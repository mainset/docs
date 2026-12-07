// The project's `src/styles/global.{css,scss}`, the app's last CSS: after ui-core's (the webpack
// entry's), the kit's chrome and the project's components, so its tokens and classes win.
// NOTE: its own module, imported last by `app.routes`: the import sorter puts package imports
// before relative ones, so `@docs-app/global-styles` imported there would precede the chrome
import '@docs-app/global-styles';
