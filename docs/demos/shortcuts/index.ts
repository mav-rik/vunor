import { mergeVunorShortcuts, vunorShortcuts } from 'vunor/theme'

import { chip } from './chip'
import { field } from './field'
import { pill } from './pill'
import { row } from './row'

/** The styles that the page about shortcuts writes. */
export const ownDemoShortcuts = vunorShortcuts(mergeVunorShortcuts([pill, row, chip, field]), {})
