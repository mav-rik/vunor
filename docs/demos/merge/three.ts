import { defineShortcuts, mergeVunorShortcuts, vunorShortcuts } from 'vunor/theme'

export const library = defineShortcuts({
  'c8-filled': { '': 'rounded-full shadow-md' },
  'chip': { '': 'surface-100 px-$s py-$xs rounded-r2' },
})

export const app = defineShortcuts({
  'c8-filled': { '': 'rounded-r2', 'dark:': '' },
  'chip': { '': 'rounded-full' },
})

export const merged = vunorShortcuts(mergeVunorShortcuts([library, app]))
