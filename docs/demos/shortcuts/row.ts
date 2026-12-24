import { defineShortcuts, whenEnabled, whenHoverIdle } from 'vunor/theme'

export const row = defineShortcuts({
  'list-row': {
    '': [
      'flex items-center gap-$s px-$m min-h-fingertip w-full',
      'rounded-base text-left disabled-soft',
    ],
    'aria-[current=true]:': 'text-current-hl fw-$bold',
    [whenEnabled]: {
      [whenHoverIdle]: 'bg-current-hover',
      'active:': 'bg-scope-color-500/20',
    },
  },
})
