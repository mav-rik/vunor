import { defineShortcuts } from 'vunor/theme'

export const field = defineShortcuts({
  'line-field': {
    '': [
      'h-fingertip w-full px-$xs bg-transparent text-current',
      'border-b-2 border-scope-color-300 outline-none',
    ],
    'placeholder:': 'text-current-muted',
    'focus:': 'border-scope-color-600',
    'dark:': {
      '': 'border-scope-color-700',
      'focus:': 'border-scope-color-400',
    },
  },
})
