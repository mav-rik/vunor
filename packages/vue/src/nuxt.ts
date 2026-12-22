import { addComponent, defineNuxtModule } from '@nuxt/kit'

import type { NuxtModule } from '@nuxt/schema'

declare const __vue_files__: string[]
const components = __vue_files__

// eslint-disable-next-line typescript/no-explicit-any
const index: NuxtModule<any> = defineNuxtModule({
  meta: {
    name: '@vunor/vue/nuxt',
    configKey: 'vunor',
    compatibility: {
      nuxt: '>=3.0.0',
    },
  },
  defaults: {
    // prefix: '',
    components: true,
  },
  setup(options) {
    if (options.components) {
      const vueFiles = Array.isArray(options.components)
        ? components.filter(c => (options.components as unknown as string[]).includes(c))
        : components
      for (const component of vueFiles) {
        addComponent({
          name: `Vu${component}`,
          export: 'default',
          filePath: `@vunor/vue/${component}`,
        })
      }
    }
  },
})

export { index as default }
