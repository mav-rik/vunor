import { defineShortcuts } from '../utils/define-sc'
import { whenDisabled, whenEnabled } from '../utils/disabled'

/**
 * Quiet text: labels, hints, counters. The lightest grey that reaches
 * 4.5:1 on `layer-0` to `layer-4` (contrast.spec.ts).
 */
export const QUIET = 'text-grey-700 dark:text-grey-400'

/**
 * Text in the place of a value: placeholders, the label of an empty field. Paler than
 * `QUIET`, so that it does not look like something typed. Transparent, not a lighter grey:
 * it gets darker with the layer below. On `layer-0` it looks like grey-600, which itself
 * would fall below 4.5:1 from `layer-2` on.
 */
export const EMPTY = { light: 'text-black/56', dark: 'text-grey-400' }

// Public surface primitive — popover/menu/listbox content chrome. Symmetric
// partner of dialog-card. Consumers add min-w-/max-w- per use.
// layer-1, not layer-0: panels are layer-0, and a popup over one must not take its colour.
// shadow-popup is shipped here too so popup-card has its companion utility; the
// light shadow cannot be seen on a dark layer, so dark mode gets a deeper one.
export const popupCard = defineShortcuts({
  'shadow-popup': {
    '': 'shadow-[0_0_10px_rgba(0,0,0,0.1),0_4px_20px_rgba(0,0,0,0.15)]',
    'dark:': 'shadow-[0_2px_8px_rgba(0,0,0,0.5),0_12px_36px_rgba(0,0,0,0.7)]',
  },
  'popup-card': {
    '':
      'layer-1 rounded-r2 overflow-hidden shadow-popup z-[100] ' +
      'border current-border-grey-400 border-current/20',
  },
})

// Canonical "visually disabled" treatment. Auto-fires on the shared disabled
// definition (utils/disabled.ts) that also switches off the c8 hover/press washes.
// Compose on non-btn clickables, links, and list rows. <VuButton> already
// paints opacity-80 via `btn`.
export const disabledSoft = defineShortcuts({
  'disabled-soft': {
    [whenDisabled]: 'opacity-40 cursor-not-allowed',
  },
})

// Press feedback for any clickable. Only `:active`: `data-active` means "current"
// (selected tab, pressed toggle) and must not stay shrunk. Uses `scale`, not
// `transform`, so it stacks with translate/rotate utilities.
export const press = defineShortcuts({
  press: {
    '': '[-webkit-tap-highlight-color:transparent]',
    [`${whenEnabled}active:`]: '[scale:var(--press-scale,0.97)]',
  },
})
