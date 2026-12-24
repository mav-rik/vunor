import { defineShortcuts } from '../utils/define-sc'
import { whenEnabled } from '../utils/disabled'
import { whenHoverIdle } from '../utils/hover'

// c8 - clickable
//
// The `c8-*-hover` / `c8-*-active` shortcuts are plain paint. Whether they fire
// is decided by each family, and the states split in two:
// - hover, `[data-highlighted]`, `:active` and `[data-active]` sit under
//   `whenEnabled` (utils/disabled.ts), so a disabled element gets no wash when
//   the pointer is over it or presses it;
// - `:focus-visible` and the selected states stay ungated. An element disabled
//   with `aria-disabled` can still take focus, and the hover wash is the only
//   focus indicator c8 ships, so gating it would leave focus invisible. A
//   selected item that is also disabled keeps showing that it is selected.
//
// Hover is also gated on `@media (hover: hover)` (utils/hover.ts), so a tap on a
// touch screen does not leave the wash stuck on. Press (`:active`) is not, so
// touch still gets feedback.
//
// A state class that can be stacked on its base (`class="c8-flat
// c8-flat-selected"`) is one more trigger of that state, listed with the
// attributes: `whenStacked('c8-flat-selected')` compiles to
// `.c8-flat.c8-flat-selected`, the specificity of `.c8-flat[aria-pressed=true]`,
// so it behaves exactly like the attribute. Alone, the class is one class against
// the base's one, and their order is not fixed: UnoCSS merges the rules that
// share a body and emits each group where its first member sorts, so an app's
// shortcuts can put the base's dark rule last.
//
// The hyphen is escaped (`.c8\-flat-selected` is the same class in CSS): UnoCSS
// expands a shortcut under a variant by writing each of its classes back in
// with `raw.replace(name, class)`, which would hit the name inside the bracket.
const whenStacked = (stateClass: string) => `[&.${stateClass.replace('-', '\\-')}]:`

// Coloured text (outlined, light, selected) must reach 4.5:1 on every layer: the scope's
// 700 on light and its 300 on dark, the shades of `text-current-hl`. Where a state lays a
// strong wash under it, one shade more. contrast.spec.ts measures all of it.
export const c8 = defineShortcuts({
  // FILLED
  'c8-filled': {
    '': 'current-bg-scope-color-600 rounded-r1 current-text-white current-icon-white icon-current/100 bg-current  text-current',
    // the inset rim keeps the edge at 3:1+ against dark layers (600-800 are too close)
    'dark:': 'ring-1 ring-inset [--un-ring-color:rgb(var(--scope-color-500))]',
    'focus-visible:': 'c8-filled-hover',
    [whenEnabled]: {
      [whenHoverIdle]: 'c8-filled-hover',
      'data-[highlighted]:': 'c8-filled-hover',
      'active:': 'c8-filled-active',
      'data-[active]:': 'c8-filled-active',
    },
  },
  // White text needs 4.5:1, hence 600 / 700 / 800 in both modes. preset-vunor.spec.ts checks it.
  'c8-filled-hover': 'current-bg-scope-color-700',
  'c8-filled-active': 'current-bg-scope-color-800',

  // FLAT (Transparent)
  'c8-flat': {
    '': 'current-bg-scope-color-500 rounded-r1 current-text-black current-icon-black bg-current/0 text-current/80 icon-current/50',
    'dark:': 'current-text-white current-icon-white',
    'focus-visible:': 'c8-flat-hover',
    [whenEnabled]: {
      [whenHoverIdle]: 'c8-flat-hover',
      'data-[highlighted]:': 'c8-flat-hover',
      'active:': 'c8-flat-active',
      'data-[active]:': 'c8-flat-active',
    },
    'data-[selected=true]:': 'c8-flat-selected',
    'data-[on=true]:': 'c8-flat-selected',
    'aria-[selected=true]:': 'c8-flat-selected',
    'aria-[pressed=true]:': 'c8-flat-selected',
    [whenStacked('c8-flat-selected')]: 'c8-flat-selected',
  },
  // 9%: with 10% the coloured text of a selected item falls just below 4.5:1 on `layer-4`
  'c8-flat-hover': 'bg-current/9',
  'c8-flat-active': 'bg-current/15',
  'c8-flat-selected': {
    '': 'c8-flat-hover current-text-scope-color-700 text-current current-icon-scope-color-700 icon-current/100',
    'dark:': 'current-text-scope-color-300 current-icon-scope-color-300',
  },

  // OUTLINED (Bordered)
  'c8-outlined': {
    '': 'c8-flat border-scope-color-600 rounded-r1 border current-text-scope-color-700 text-current current-icon-scope-color-700 icon-current/100',
    'dark:': 'border-scope-color-400 current-text-scope-color-300 current-icon-scope-color-300',
    'focus-visible:': 'c8-outlined-hover',
    [whenEnabled]: {
      [whenHoverIdle]: 'c8-outlined-hover',
      'data-[highlighted]:': 'c8-outlined-hover',
      'active:': 'c8-outlined-active',
      'data-[active]:': 'c8-outlined-active',
    },
  },
  'c8-outlined-hover': 'c8-flat-hover',
  'c8-outlined-active': 'c8-flat-active',

  // CHROME (Page-chrome / outlined neutral)
  // Composes surface-0 for its base paint — the bg, text, icon, and border all
  // match a surface-0 block exactly. The base surface uses the layer-0 bg and
  // scope-color-100 / 800 for border, which is nearly grey in every scope, so
  // chrome buttons read as neutral even inside scoped subtrees (scope-primary,
  // scope-error, etc.). Use for secondary chrome buttons (Cancel, Select all,
  // None) that should not compete with the primary CTA.
  // Hover / selected / press take the layer-1 / layer-2 bg of each mode
  // (`current-bg-layer-light-1` …): single leaf rules that apply the
  // `layers.reverse*` orientation, paired with `dark:` as the fixed steps were,
  // so they nest no deeper and a `dark:` override behaves as before.
  'c8-chrome': {
    '': 'surface-0 rounded-r1 border',
    'focus-visible:': 'c8-chrome-hover',
    [whenEnabled]: {
      [whenHoverIdle]: 'c8-chrome-hover',
      'data-[highlighted]:': 'c8-chrome-hover',
      'active:': 'c8-chrome-active',
      'data-[active]:': 'c8-chrome-active',
    },
    'data-[selected=true]:': 'c8-chrome-selected',
    'data-[on=true]:': 'c8-chrome-selected',
    'aria-[selected=true]:': 'c8-chrome-selected',
    'aria-[pressed=true]:': 'c8-chrome-selected',
    [whenStacked('c8-chrome-selected')]: 'c8-chrome-selected',
  },
  'c8-chrome-hover': {
    '': 'current-bg-layer-light-1 bg-current',
    'dark:': 'current-bg-layer-dark-1',
  },
  'c8-chrome-active': {
    '': 'current-bg-layer-light-2 bg-current',
    'dark:': 'current-bg-layer-dark-2',
  },
  'c8-chrome-selected': {
    '': 'current-bg-layer-light-1 bg-current current-text-scope-color-700 text-current current-icon-scope-color-700 icon-current/100',
    'dark:': 'current-bg-layer-dark-1 current-text-scope-color-300 current-icon-scope-color-300',
  },

  // LIGHT (Filled/Transparent)
  'c8-light': {
    '': 'current-bg-scope-color-500 rounded-r1 current-text-scope-color-700 current-icon-scope-color-700 bg-current/9 text-current icon-current/80',
    'dark:': 'current-text-scope-color-300 current-icon-scope-color-300',
    'focus-visible:': 'c8-light-hover',
    [whenEnabled]: {
      [whenHoverIdle]: 'c8-light-hover',
      'data-[highlighted]:': 'c8-light-hover',
      'active:': 'c8-light-active',
      'data-[active]:': 'c8-light-active',
    },
    'data-[selected=true]:': 'c8-light-hover',
    'data-[on=true]:': 'c8-light-hover',
    'aria-[selected=true]:': 'c8-light-hover',
    'aria-[pressed=true]:': 'c8-light-hover',
  },
  'c8-light-hover': {
    '': 'bg-current/20 current-text-scope-color-800 current-icon-scope-color-800',
    'dark:': 'current-text-scope-color-200 current-icon-scope-color-200',
  },
  'c8-light-active': {
    '': 'bg-current/30 current-text-scope-color-800 current-icon-scope-color-800',
    'dark:': 'current-text-scope-color-200 current-icon-scope-color-200',
  },
})
