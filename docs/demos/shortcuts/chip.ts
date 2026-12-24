import { defineShortcuts } from 'vunor/theme'

export const chip = defineShortcuts({
  'status-chip': {
    '': [
      'surface-100 inline-flex items-center gap-$xs px-$s py-$xs',
      'rounded-fingertip-half text-callout',
    ],
    'before:': 'content-empty size-0.5em rounded-full bg-scope-color-500',
  },
})
