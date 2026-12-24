import { computed, ref, shallowRef } from 'vue'

import { data as defaultColors } from '../home/palette.data'
import { CONTROLS, read as readFrom, resolve } from './schema'
import { clean, fromHash, fromJson, toHash, toJson } from './theme'

import type { Value, Values } from './schema'
import type { Opened } from './theme'

const STORED = 'vunor-theme'
const STEPS = 50

export const values = shallowRef<Values>({})
/** The colours of the preview: they arrive with its CSS. */
export const colors = shallowRef(defaultColors)
/** What to say after something happened that the preview alone does not show. */
export const notice = ref('')

const past = shallowRef<Values[]>([])
/** One move of a slider is many changes, but one step back. */
let lastPath = ''
let lastTime = 0

export const canUndo = computed(() => past.value.length > 0)
export const changes = computed(() => Object.keys(values.value).length)

export const read = (path: string) => readFrom(path, values.value)
export const isSet = (path: string) => path in values.value
export const standard = (path: string) =>
  resolve<Value>(CONTROLS.get(path)!.default as Value, values.value)

function show(next: Values) {
  values.value = next
  try {
    localStorage.setItem(STORED, toJson(next))
  } catch {
    // The browser stores nothing: the theme lives as long as the page
  }
}

/** The whole theme at once: a look, a file, a link or the defaults. */
export function replace(next: Values, says = '') {
  past.value = [...past.value, values.value].slice(-STEPS)
  lastPath = ''
  notice.value = says
  show(clean(next))
}

export function set(path: string, value: Value | undefined) {
  const { [path]: _, ...rest } = values.value
  const next = clean(value === undefined ? rest : { ...rest, [path]: value })
  const now = Date.now()
  if (path !== lastPath || now - lastTime > 1000) {
    past.value = [...past.value, values.value].slice(-STEPS)
  }
  lastPath = path
  lastTime = now
  notice.value = ''
  show(next)
}

export function undo() {
  const before = past.value.at(-1)
  if (!before) return
  past.value = past.value.slice(0, -1)
  lastPath = ''
  notice.value = ''
  show(before)
}

let pixel: CanvasRenderingContext2D | null | undefined

/** Any CSS colour as `#rrggbb`. One that lets the ground shine through gives nothing. */
export function toHex(color: string): string | undefined {
  if (
    !CSS.supports('color', color) ||
    /^(?:var|currentcolor|inherit|initial|unset|revert)/i.test(color)
  ) {
    return undefined
  }
  pixel ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!pixel) return undefined
  pixel.clearRect(0, 0, 1, 1)
  pixel.fillStyle = color
  pixel.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data
  if (a < 255) return undefined
  return `#${[r, g, b].map(channel => channel.toString(16).padStart(2, '0')).join('')}`
}

/** Takes over a file or a link, and says what did not fit. */
export function open(opened: Opened, from: string): string[] {
  const count = Object.keys(opened.values).length
  if (count > 0) {
    replace(opened.values, `The theme from ${from} is open. Undo brings yours back.`)
  }
  return opened.problems
}

/** The theme of the link somebody followed, or the one from the last visit. */
export function restore() {
  past.value = []
  notice.value = ''
  try {
    const stored = localStorage.getItem(STORED)
    if (stored) values.value = fromJson(stored, toHex).values
  } catch {
    // Nothing stored
  }
  return followLink()
}

/** Opens the theme in the address, then takes it out: a reload must not undo later changes. */
export function followLink(): string[] {
  const opened = fromHash(location.hash, toHex)
  if (!opened) return []
  history.replaceState(history.state, '', location.pathname + location.search)
  return open(opened, 'the link')
}

export const link = () => location.origin + location.pathname + toHash(values.value)
