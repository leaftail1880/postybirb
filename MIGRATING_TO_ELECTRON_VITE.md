# electron-vite migration notes

This branch is the starting point for replacing `nx-electron` with `electron-vite`.
The migration should be performed as one coordinated change; do not change the root
`tsconfig.base.json` module settings because the workspace's other Nx/Webpack consumers
still use them.

## Current Electron entry points

- Main process: `apps/postybirb/src/main.ts`
- Preload: `apps/postybirb/src/app/api/preload.ts`
- Renderer: `apps/postybirb-ui` (already Vite-based)
- Main process project target: `apps/postybirb/project.json`
- Embedded Nest server: `apps/client-server/src/main.ts`
- Packager: `electron-builder.yml`

## Intended layout

Use electron-vite for the Electron main and preload bundles, and keep the existing
React renderer's Vite plugins and aliases in the electron-vite renderer config.
Emit the following stable paths:

- `dist/apps/postybirb/main/index.js`
- `dist/apps/postybirb/preload/index.js`
- `dist/apps/postybirb/assets/**`
- `dist/apps/postybirb/app/loader/**`
- `dist/apps/postybirb-ui/**`

The package entry point and BrowserWindow preload path must be updated to match
those outputs. In development, load the renderer using
`process.env.ELECTRON_RENDERER_URL`; in production, load the built renderer
HTML using a path relative to the main bundle.

## Required changes

1. Add `electron-vite` as a development dependency. Keep the existing Vite 7
   version and verify the selected electron-vite release supports it.
2. Add a root `electron.vite.config.ts` with three sections:
   - `main`: entry `apps/postybirb/src/main.ts`, workspace tsconfig path
     resolution, Electron/Node built-ins external, output under
     `dist/apps/postybirb/main`.
   - `preload`: entry `apps/postybirb/src/app/api/preload.ts`, output under
     `dist/apps/postybirb/preload`, CommonJS output for sandbox compatibility.
   - `renderer`: move the existing `apps/postybirb-ui/vite.config.ts`
     plugins, aliases, server settings and build options into this section,
     retaining `apps/postybirb-ui` as renderer root and its existing output path.
3. Replace the `build` and `serve` targets in `apps/postybirb/project.json`
   with `nx:run-commands` targets invoking `electron-vite build` and
   `electron-vite dev`. Keep lint and test targets. Make production the default
   build mode and preserve the existing environment file replacement behavior
   through Vite's `define`/mode configuration.
4. Update `apps/postybirb/src/app/main-process/window-manager.ts`:
   - preload: `join(__dirname, '../preload/index.js')`
   - development renderer: `process.env.ELECTRON_RENDERER_URL`
   - production renderer: built `dist/apps/postybirb-ui/index.html`, resolved
     relative to the main bundle.
   - update the app icon path to the copied assets directory.
5. Update `apps/postybirb/src/app/loader/loader.js` so its HTML path is
   resolved relative to the new output layout. Copy the loader HTML, CSS,
   fonts and vendor JS into `dist/apps/postybirb/app/loader`.
6. Copy `apps/postybirb/src/assets` and the existing sharp worker asset into
   the Electron output. Preserve the client-server asset copy and ensure the
   server's runtime paths remain unchanged.
7. Update root `package.json`:
   - `main` to the new main bundle path.
   - `start` to launch electron-vite dev (which starts the renderer).
   - `build` and `build:prod` to run the electron-vite build once.
   - remove `nx-electron` and its now-unused webpack-only dependencies only
     after checking workspace usage.
8. Keep `apps/client-server` on its current Nx build executor for now. It is
   not the Electron shell and should not be migrated as part of this change.
9. Update `electron-builder.yml` file inclusion paths to include the new main,
   preload, renderer and copied asset output. Keep native module unpack rules.
10. Regenerate `yarn.lock` with Yarn 4.9.4 and run:
    - `yarn install --immutable`
    - `yarn nx run postybirb-ui:build` (or its new renderer target)
    - `yarn nx run postybirb:build`
    - `yarn nx run client-server:build`
    - `yarn test`
    - `yarn typecheck`

## Important compatibility checks

- The main bundle dynamically imports `apps/client-server/src/main`; confirm
  Rollup resolves the workspace alias and does not accidentally bundle native
  modules such as `better-sqlite3` or sharp.
- Keep Electron native dependencies external and retain their package files in
  the packaged app.
- Preserve the first-import ordering of
  `apps/postybirb/src/bootstrap-electron-config.ts` in the main entry.
- Keep the preload bridge sandboxed with `contextIsolation: true` and
  `nodeIntegration: false`.
- Check runtime references to `__dirname`, `process.resourcesPath`,
  `app.getAppPath()` and relative asset paths before packaging.
- Do not change the workspace's shared TypeScript module/moduleResolution
  settings; electron-vite's bundler should handle the ESM dependency graph.
