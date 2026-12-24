import { defineShortcuts } from '../../utils/define-sc'
import { whenHover } from '../../utils/hover'

export const comboboxShortcuts = defineShortcuts({
  'combobox-multi-input': 'i8-input relative flex items-center',
  'combobox-multi-items':
    // clips only x, as `btn-label` does: the line is as high as the letters
    'text-ellipsis overflow-x-clip overflow-y-visible whitespace-nowrap absolute max-w-full pr-$m lh-1em',
  'combobox-embedded-input': 'text-left outline-0 outline-offset-0',
  'combobox-c8-icon': {
    '': 'cursor-pointer',
    [whenHover]: 'current-icon-scope-color-500 icon-current',
    'group-[[aria-expanded=true]]/i8:': '-scale-100',
  },
})
