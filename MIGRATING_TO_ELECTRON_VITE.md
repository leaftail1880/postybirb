# Electron build migration

The Electron shell is now built by electron-vite, invoked and cached by Nx.
Nx remains the workspace task runner: `start`, `build`, and `build:prod`
still invoke Nx targets. The renderer is built as part of the electron-vite
pipeline, so it is not also run as a separate Nx build.

## Build layout

- Main: `dist/apps/postybirb/main/index.js`
- Preload: `dist/apps/postybirb/preload/index.js`
- Electron assets and migrations: `dist/apps/postybirb/assets` and
  `dist/apps/postybirb/migrations`
- Startup loader: `dist/apps/postybirb/app/loader`
- Renderer: `dist/apps/postybirb-ui`

The main bundle resolves the existing `apps/client-server/src/main` dynamic
import through the `apps` alias. It is included in the main bundle; there is no
separate client-server build step in this Electron pipeline. Native modules
remain external so electron-builder can package and unpack their binaries.

The shared TypeScript configuration is unchanged. The sandboxed preload remains
CommonJS, and the main entry still imports
`bootstrap-electron-config` before other application modules.

## Validation still required

Run `yarn install` with Yarn 4.9.4 to regenerate `yarn.lock`, then run
`yarn install --immutable`, `yarn build:prod`, `yarn test`, and
`yarn typecheck`. The branch was edited through GitHub's API; these commands
could not be executed in the editing environment.
