import { defineShortcuts, mergeVunorShortcuts, replaceShortcut, whenHover } from 'vunor/theme'

export const library = defineShortcuts({
  chip: {
    '': 'px-$m py-$xs rounded-r2 bg-scope-color-200',
    [whenHover]: 'bg-scope-color-300 underline',
    'dark:': 'bg-scope-color-700 ring-2 ring-white',
  },
})

export const app = defineShortcuts({
  chip: {
    [whenHover]: '',
    'dark:': replaceShortcut('bg-scope-color-800'),
  },
})

export const merged = mergeVunorShortcuts([library, app])
