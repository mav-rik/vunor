import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import { useCompiler } from './compiler'

import type { Scope } from '../../../vunor/config'
import type { TVunorPresetOptions } from 'vunor/theme'

export interface Settings {
  colors: Record<Scope, string>
  spacing: number
  radius: number
  control: number
  text: number
}

/** What `presetVunor()` uses when no option is given, and the browser's text size. */
export const DEFAULTS: Settings = {
  colors: {
    primary: '#004eaf',
    secondary: '#edd812',
    good: '#7bc76a',
    warn: '#ef9421',
    error: '#bf5a5f',
    neutral: '#5da0c5',
    grey: '#858892',
  },
  spacing: 1.618,
  radius: 0.618,
  control: 3,
  text: 16,
}

const copy = (from: Settings): Settings => ({ ...from, colors: { ...from.colors } })

export const settings = reactive<Settings>(copy(DEFAULTS))

/** Settings that differ from the defaults. */
export type Look = Partial<Omit<Settings, 'colors'>> & { colors?: Partial<Settings['colors']> }

export const LOOKS: Array<[name: string, look: Look]> = [
  ['Default', {}],
  [
    'Berry',
    { colors: { primary: '#c2185b', secondary: '#ffb300', neutral: '#b57fa0' }, radius: 1.1 },
  ],
  [
    'Forest',
    { colors: { primary: '#2e7d32', secondary: '#c0a030', neutral: '#7d9a6a' }, radius: 0.3 },
  ],
  [
    'Paper',
    {
      colors: { primary: '#8a4b22', secondary: '#4a7a8c', neutral: '#c8a060' },
      radius: 0.1,
      text: 17,
    },
  ],
  [
    'Compact',
    { colors: { primary: '#5b4be0' }, spacing: 1.35, radius: 0.35, control: 2.6, text: 14 },
  ],
]

export function apply(look: Look) {
  Object.assign(settings, copy(DEFAULTS), look, { colors: { ...DEFAULTS.colors, ...look.colors } })
}

/** Only what differs from the defaults: these options produce exactly what the page shows. */
export const options = computed<TVunorPresetOptions>(() => {
  const changed = Object.entries(settings.colors).filter(
    ([scope, color]) => color !== DEFAULTS.colors[scope as Scope]
  )
  return {
    ...(changed.length > 0 && { palette: { colors: Object.fromEntries(changed) } }),
    ...(settings.spacing !== DEFAULTS.spacing && { spacingFactor: settings.spacing }),
    ...(settings.radius !== DEFAULTS.radius && { baseRadius: `${settings.radius}em` }),
    ...(settings.control !== DEFAULTS.control && { fingertip: { m: `${settings.control}em` } }),
  }
})

export const isDefault = computed(
  () => Object.keys(options.value).length === 0 && settings.text === DEFAULTS.text
)

/** The options as they stand in `uno.config.ts`. */
export const presetCode = computed(() => {
  const { palette, spacingFactor, baseRadius, fingertip } = options.value
  const lines: string[] = []
  if (palette?.colors) {
    lines.push('  palette: {', '    colors: {')
    for (const [scope, color] of Object.entries(palette.colors)) {
      lines.push(`      ${scope}: '${color as string}',`)
    }
    lines.push('    },', '  },')
  }
  if (spacingFactor) lines.push(`  spacingFactor: ${spacingFactor},`)
  if (baseRadius) lines.push(`  baseRadius: '${baseRadius}',`)
  if (fingertip) lines.push(`  fingertip: { m: '${fingertip.m}' },`)
  return lines.length > 0 ? `presetVunor({\n${lines.join('\n')}\n})` : 'presetVunor()'
})

/** Counts the themes that arrived: a component that measures colours looks again. */
export const arrived = ref(0)

/** Compiles the theme whenever the settings change, and gives it to the whole page. */
export function useLiveTheme() {
  const { compile, start } = useCompiler(
    'page',
    () => options.value,
    () => arrived.value++
  )
  watch(options, compile)
  watch(
    () => settings.text,
    size => document.documentElement.style.setProperty('--app-text', `${size}px`)
  )
  onMounted(() => {
    if (!isDefault.value) compile()
  })
  onBeforeUnmount(() => {
    document.documentElement.style.removeProperty('--app-text')
    apply({})
  })
  return { start }
}
