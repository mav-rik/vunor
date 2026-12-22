import { defineConfig } from 'unocss'
import { presetVunorVue } from '@vunor/vue/preset'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [presetVunor(), presetVunorVue()],
  shortcuts: [vunorShortcuts()],
})
