import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import type { Scope, ThemeOptions } from '../../../vunor/config'
import type { Answer } from './worker'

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

export function apply(
  look: Partial<Omit<Settings, 'colors'>> & { colors?: Partial<Settings['colors']> }
) {
  Object.assign(settings, copy(DEFAULTS), look, { colors: { ...DEFAULTS.colors, ...look.colors } })
}

/** Only what differs from the defaults: these options produce exactly what the page shows. */
export const options = computed<ThemeOptions>(() => {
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
  let worker: Worker | undefined
  let style: HTMLStyleElement | undefined
  let busy = false
  let waiting = false

  const next = () => {
    if (!worker) return
    if (busy) {
      waiting = true
      return
    }
    busy = true
    // eslint-disable-next-line unicorn/require-post-message-target-origin -- a worker has no origin
    worker.postMessage(options.value)
  }
  const start = () => {
    if (worker) return
    worker = new Worker(new URL('worker.ts', import.meta.url), { type: 'module' })
    worker.addEventListener('message', ({ data }: MessageEvent<Answer>) => {
      busy = false
      if (data.css !== undefined && style) {
        style.textContent = data.css
        arrived.value++
      }
      if (data.error) {
        console.error(`[theme] ${data.error}`)
      }
      if (waiting) {
        waiting = false
        next()
      }
    })
  }

  watch(options, () => {
    start()
    next()
  })
  watch(
    () => settings.text,
    size => document.documentElement.style.setProperty('--app-text', `${size}px`)
  )
  onMounted(() => {
    style = document.createElement('style')
    document.head.append(style)
    if (!isDefault.value) {
      start()
      next()
    }
  })
  onBeforeUnmount(() => {
    worker?.terminate()
    style?.remove()
    document.documentElement.style.removeProperty('--app-text')
    apply({})
  })

  /** The worker loads when somebody comes near the controls. */
  return { start }
}
