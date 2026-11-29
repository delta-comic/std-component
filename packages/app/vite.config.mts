import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from '@vizejs/vite-plugin/vite-plus'
import browserslist from 'browserslist'
import { browserslistToTargets } from 'lightningcss'
import { lazyPlugins } from 'vite-plus'

export default defineConfig({
  base: './',
  css: {
    lightningcss: { targets: browserslistToTargets(browserslist('> 1%, last 2 versions')) },
    transformer: 'lightningcss',
  },
  plugins: lazyPlugins(async () => {
    const [{ deltaComic }, { default: tailwindcss }, { dts }] = await Promise.all([
      import('@delta-comic/client/vite'),
      import('@tailwindcss/vite'),
      import('rolldown-plugin-dts'),
    ])
    return [
      tailwindcss(),
      deltaComic({
        id: 'std-component',
        name: 'Std Component',
        entry: './src/main.ts',
        supportCoreVersion: '3.0.0-next.36',
        exports: { './expose': './src/expose.ts' },
      }),
      dts({
        tsconfig: './tsconfig.app.json',
        entry: ['./src/main.ts', './src/expose.ts'],
        tsrs: { path: 'node_modules/tsrs/bin/tsrs', runExternalCode: true },
      }),
    ]
  }),
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  run: {
    tasks: {
      build: {
        command: 'vp build',
        dependsOn: [{ task: 'build', from: 'dependencies' }],
        cache: true,
      },
      dev: {
        command: 'vp dev',
        dependsOn: [{ task: 'build', from: 'dependencies' }],
        cache: false,
      },
      typecheck: {
        command: [
          'tsrs --fast --runExternalCode -p tsconfig.app.json --noEmit',
          'tsrs --fast --runExternalCode -p tsconfig.node.json --noEmit',
        ],
        dependsOn: [{ task: 'build', from: 'dependencies' }],
        cache: true,
      },
    },
  },
  server: { host: true, port: 6172, strictPort: true },
}).withVue({})