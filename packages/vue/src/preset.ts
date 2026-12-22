import { componentClasses } from './generated/component-classes'

import type { Extractor, Preset } from 'unocss'

export { componentClasses, getComponentClasses } from './generated/component-classes'

function createVunorExtractor(): Extractor {
  return {
    name: 'vunor-component-classes',
    order: -1,
    extract({ code }) {
      const matched = new Set<string>()

      // Match direct imports: import X from '@vunor/vue/Button'
      for (const [, name] of code.matchAll(/['"]@vunor\/vue\/(\w+)['"]/g)) {
        if (componentClasses[name]) {
          for (const cls of componentClasses[name]) {
            matched.add(cls)
          }
        }
      }

      // Match template tags: <VuButton, <VuInput, etc.
      for (const [, name] of code.matchAll(/<Vu(\w+)/g)) {
        if (componentClasses[name]) {
          for (const cls of componentClasses[name]) {
            matched.add(cls)
          }
        }
      }

      if (matched.size > 0) {
        return matched
      }
    },
  }
}

/**
 * Adds the classes of the used vunor components to the app's CSS. UnoCSS does not scan
 * the compiled components, so without it they render with part of their styles missing.
 *
 * The theme type is `any` so it fits next to presetVunor() as well as plain `Preset`s.
 */
// eslint-disable-next-line typescript/no-explicit-any
export const presetVunorVue = (): Preset<any> => ({
  name: 'vunor-vue',
  extractors: [createVunorExtractor()],
})
