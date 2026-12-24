import DefaultTheme from 'vitepress/theme'

import Example from './Example.vue'
import PropsTable from './PropsTable.vue'

import type { Theme } from 'vitepress'

import './vunor.css'
import 'virtual:uno.css'

import './custom.css'
import './dial.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Example', Example)
    app.component('PropsTable', PropsTable)
  },
} satisfies Theme
