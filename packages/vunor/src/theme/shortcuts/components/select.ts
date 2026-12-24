import { defineShortcuts } from '../../utils/define-sc'
import { QUIET } from '../extras'

export const selectShortcuts = defineShortcuts({
  'select-content': {
    '': 'popup-card min-w-[60px]',
    'data-[design=round]:': 'rounded-fingertip-half',
    '[&>div[data-reka-combobox-viewport]]:':
      'max-h-[var(--reka-popper-available-height)] [scrollbar-width:auto]',
    '[&>div[data-reka-combobox-viewport]::-webkit-scrollbar]:': 'block',
    // 'data-[side=top]:': 'animate-slide-down-and-fade',
    // 'data-[side=right]:': 'animate-slide-left-and-fade',
    // 'data-[side=bottom]:': 'animate-slide-up-and-fade',
    // 'data-[side=left]:': 'animate-slide-right-and-fade',
  },
  'select-scroll-btn': 'flex items-center justify-center h-fingertip cursor-default',
  'select-grp-label': {
    '': 'px-$m h-fingertip flex items-center ',
    'group-data-[design=round]:': 'px-fingertip-half',
    '[&>span]:': `text-label ${QUIET}`,
  },
  'select-item': {
    '': 'disabled-soft text-body-inner leading-none flex items-center min-h-fingertip relative select-none relative',
    'data-[disabled]:': 'pointer-events-none',
    'data-[highlighted]:': 'outline-none bg-scope-color-500/15',
    '[&>span]:': 'px-$m',
    'group-data-[design=round]:[&>span]:': 'px-fingertip-half',
    '[&>span]:data-[state=checked]:': 'text-current-hl fw-700!',
  },
  'select-separator': 'h-[1px] bg-grey-500/10 mx-$s',
})
