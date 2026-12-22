import { defineConfig } from 'rolldown'
import { dts } from 'rolldown-plugin-dts'

export default defineConfig({
  input: {
    theme: 'src/theme.ts',
    palette: 'src/palette.ts',
  },
  output: {
    dir: 'dist',
    format: 'esm',
    entryFileNames: '[name].mjs',
    // .mjs, so a chunk's declarations are named .d.mts like those of the entries
    chunkFileNames: '[name]-[hash].mjs',
  },
  external: ['@prostojs/palitra', 'defu', /^unocss(\/.*)?$/],
  plugins: [
    dts({
      tsconfig: './tsconfig.json',
    }),
  ],
})
