import { i8Rules } from './i8-rules'
import { paletteRules } from './palette'
import { spacingRules } from './spacing'
import { variableRules } from './variables'

import type { TVunorTheme } from '../theme'
import type { Rule } from 'unocss'
import type { Theme } from 'unocss/preset-mini'

// The `current-*` setters ahead of the paints, as they were in one list before:
// the rule order sets the order of declarations and rules in the output.
export const rules: Array<Rule<Theme & TVunorTheme>> = [
  ...spacingRules,
  ...variableRules,
  ...paletteRules,
  ...i8Rules,
]
