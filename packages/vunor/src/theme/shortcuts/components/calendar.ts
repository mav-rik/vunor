import { defineShortcuts } from '../../utils/define-sc'
import { whenEnabled } from '../../utils/disabled'
import { whenHoverIdle } from '../../utils/hover'
import { EMPTY } from '../extras'

export const calendarShortcuts = defineShortcuts({
  'calendar-root': 'inline-block',
  'calendar-header': 'flex items-center justify-between mb-$s fw-$bold',

  'calendar-grid-row': 'grid grid-cols-7 text-body-s',

  'calendar-month-grid': 'flex flex-col gap-$m sm:flex-row flex-wrap sm:gap-$m',

  'calendar-cell': {
    '': 'disabled-soft c8-flat relative flex items-center justify-center lh-1em rounded-r0 whitespace-nowrap font-normal size-3em outline-none',
    'focus-visible:': 'shadow-[0_0_0_2px] shadow-black',
    // 'data-[highlighted]:': 'bg-red!', // what is highlighted state?
    'data-[unavailable]:': 'pointer-events-none opacity-50 line-through',
    'before:': 'absolute bottom-[0.6em] w-[1.5em] h-[2px] bg-scope-color-500/75 block',
    '[&[data-today]::before]:': "content-['']",
    '[&[data-today][data-selected]::before]:': 'bg-white',
    // idle: the press paint comes from c8-flat's `:active`
    [`${whenEnabled}${whenHoverIdle}`]: {
      '': 'bg-scope-color-200',
      'dark:': 'bg-scope-color-700',
    },
    'data-[selected]:': 'c8-filled!',
  },

  // date-picker — the popup is layer-1 like popup-card: one step above the layer-0 panels
  // (Reka UI copies the z-index to the element that it places)
  'date-picker-root': 'inline-block layer-1 shadow-popup z-[100] animate-easy-zoom-in',
  'date-picker-literal': 'opacity-75 cursor-text',
  'date-picker-input': {
    '': 'cursor-text rounded-r1 p-0.5 text-current',
    'focus:': 'outline-none text-current-hl underline animate-blinking animate-count-infinite',
    'data-[placeholder]:': {
      '': `${EMPTY.light} dark:${EMPTY.dark}`,
      'focus:': 'text-current-hl animate-blinking animate-count-infinite',
    },
  },
})
