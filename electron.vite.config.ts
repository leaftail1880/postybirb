import { lingui } from '@lingui/vite-plugin';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'electron-vite';
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = __dirname;
const outputRoot = resolve(root, 'dist/apps/postybirb');
const packageVersion = JSON.parse(
  readFileSync(resolve(root, 'package.json'), 'utf8'),
).version;

function copyElectronAssets() {
  return {
    name: 'copy-electron-assets',
    closeBundle() {
      const copy = (from: string, to: string) => {
        if (!existsSync(from)) return;
        mkdirSync(dirname(to), { recursive: true });
        cpSync(from, to, { recursive: true });
      };

      copy(
        resolve(root, 'apps/postybirb/src/assets'),
        resolve(outputRoot, 'main', 'assets'),
      );
      copy(
        resolve(root, 'apps/postybirb/src/migrations'),
        resolve(outputRoot, 'main', 'migrations'),
      );
      copy(
        resolve(root, 'apps/postybirb/src/app/loader'),
        resolve(outputRoot, 'loader'),
      );
      copy(
        resolve(root, 'apps/client-server/src/assets/sharp-worker.js'),
        resolve(outputRoot, 'main', 'assets/sharp-worker.js'),
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const production = mode === 'production';
  const environmentFile = resolve(
    root,
    production
      ? 'apps/postybirb/src/environments/environment.prod.ts'
      : 'apps/postybirb/src/environments/environment.ts',
  );

  return {
    main: {
      resolve: {
        alias: [
          // { find: /environments\/environment$/, replacement: environmentFile },
          { find: 'apps', replacement: resolve(root, 'apps') },
        ],
      },
      plugins: [nxViteTsPaths(), copyElectronAssets()],
      define: {
        __BUILD_VERSION__: JSON.stringify(packageVersion),
      },
      build: {
        outDir: resolve(outputRoot, 'main'),
        emptyOutDir: true,
        lib: {
          entry: resolve(root, 'apps/postybirb/src/main.ts'),
          formats: ['cjs'],
          fileName: () => 'index.js',
        },
        rollupOptions: {
          external: ['better-sqlite3', 'sharp', '@janhapke/sharp-electron'],
          output: {
            entryFileNames: 'index.js',
            chunkFileNames: 'chunk-[name]-[hash].js',
          },
        },
      },
    },
    preload: {
      build: {
        outDir: resolve(outputRoot, 'preload'),
        emptyOutDir: true,
        lib: {
          entry: resolve(root, 'apps/postybirb/src/app/api/preload.ts'),
          formats: ['cjs'],
          fileName: () => 'index.js',
        },
        rollupOptions: {
          output: { entryFileNames: 'index.js' },
        },
      },
    },
    renderer: {
      root: resolve(root, 'apps/postybirb-ui'),
      resolve: {
        alias: {
          '@tiptap/react/menus': resolve(
            root,
            'node_modules/@tiptap/react/dist/menus/index.js',
          ),
        },
      },
      server: {
        port: 4200,
        host: '127.0.0.1',
        fs: { allow: [resolve(root, 'node_modules')] },
      },
      build: {
        outDir: resolve(root, 'dist/apps/postybirb-ui'),
        rollupOptions: { input: resolve(root, 'apps/postybirb-ui/index.html') },
        emptyOutDir: true,
        reportCompressedSize: true,
        commonjsOptions: { transformMixedEsModules: true },
        chunkSizeWarningLimit: 10000,
        minify: 'esbuild',
      },
      plugins: [
        react({ plugins: [['@lingui/swc-plugin', {}]] }),
        nxViteTsPaths(),
        lingui(),
      ],
      define: {
        __BUILD_VERSION__: JSON.stringify(packageVersion),
      },
    },
  };
});
