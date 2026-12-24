import { defineShortcuts, mergeVunorShortcuts } from 'vunor/theme'

export const library = defineShortcuts({
  chip: 'surface-100 px-$l py-$xs rounded-r2',
})

export const app = defineShortcuts({
  chip: 'rounded-full p-$s',
})

export const merged = mergeVunorShortcuts([library, app])
