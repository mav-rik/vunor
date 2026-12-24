import { defineShortcuts, mergeVunorShortcuts, whenHover } from 'vunor/theme'

export const library = defineShortcuts({
  chip: {
    '': 'px-$m py-$xs rounded-r2 bg-scope-color-200',
    [whenHover]: 'bg-scope-color-300',
    'dark:': 'bg-scope-color-700',
  },
})

export const app = defineShortcuts({
  chip: {
    '': 'rounded-full font-bold',
    [whenHover]: 'bg-scope-color-400',
  },
})

export const merged = mergeVunorShortcuts([library, app])
