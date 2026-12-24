import { CONTROLS, ELSEWHERE, read, resolve, tidy } from './schema'

import type { ThemeOptions } from '../../vunor/config'
import type { Control, Value, Values } from './schema'

/** What the theme file holds: plain values and objects of them. */
interface Tree {
  [key: string]: Value | Tree
}

const COLOR_ENTRY = /^palette\.colors\.[a-z]+$/

export const LENGTH = /^(\d*\.?\d+)(em|rem|px)$/
const PER_EM: Record<string, number> = { em: 1, rem: 1, px: 16 }
/** The limits of a length in its own unit: 3em are 48px. */
export const inUnit = (em: number, unit: string) => em * PER_EM[unit]

export function limits(control: Control, values: Values): [min: number, max: number] {
  if (control.kind !== 'number' && control.kind !== 'length') return [0, 0]
  return [control.min, control.kind === 'number' ? resolve(control.max, values) : control.max]
}

const equal = (a: Value, b: Value) =>
  typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 : a === b

/** Without the settings that say the same as the default, and inside the limits of Vunor. */
export function clean(values: Values): Values {
  const result: Values = {}
  for (const control of CONTROLS.values()) {
    let value = values[control.path]
    if (value === undefined) continue
    // The limit of one setting can depend on another one: it follows
    if (control.kind === 'number' && typeof control.max === 'function') {
      value = Math.min(value as number, control.max(values))
    }
    if (!equal(value, resolve<Value>(control.default as Value, values)))
      result[control.path] = value
  }
  return result
}

/** The options for `presetVunor()`: only what differs from its defaults. */
export function toOptions(values: Values): ThemeOptions {
  const tree: Tree = {}
  for (const path of CONTROLS.keys()) {
    if (values[path] === undefined) continue
    const keys = path.split('.')
    const last = keys.pop()!
    let place = tree
    for (const key of keys) place = (place[key] ??= {}) as Tree
    place[last] = values[path]
  }
  // `{ color: '#c2185b' }` alone and '#c2185b' mean the same
  const colors = (tree.palette as Tree | undefined)?.colors as Tree | undefined
  for (const [scope, color] of Object.entries(colors ?? {})) {
    const { color: own, ...more } = color as Tree
    if (own && Object.keys(more).length === 0) colors![scope] = own
  }
  // The type of this option wants both numbers
  if (tree.cardSpacingFactor) {
    tree.cardSpacingFactor = {
      regular: read('cardSpacingFactor.regular', values),
      dense: read('cardSpacingFactor.dense', values),
    }
  }
  return tree as ThemeOptions
}

export const toJson = (values: Values) => `${JSON.stringify(toOptions(values), null, 2)}\n`

/** A value as somebody writes it in TypeScript. What fits stays on one line. */
function literal(value: unknown, indent = ''): string {
  if (typeof value === 'string') return `'${value}'`
  if (typeof value !== 'object' || value === null) return String(value)
  const entries = Object.entries(value).map(
    ([key, inner]) => `${/^\w+$/.test(key) ? key : `'${key}'`}: ${literal(inner, `${indent}  `)}`
  )
  const line = `{ ${entries.join(', ')} }`
  if (indent && !line.includes('\n') && line.length + indent.length < 60) return line
  return `{\n${entries.map(entry => `${indent}  ${entry},\n`).join('')}${indent}}`
}

/** The same theme for `uno.config.ts`, without a file. */
export function toCode(values: Values): string {
  const options = toOptions(values)
  return `presetVunor(${Object.keys(options).length > 0 ? literal(options) : ''})`
}

/* ---- Reading a file somebody made earlier ---- */

/** Reads a CSS colour, if it is one without transparency. */
export type ToHex = (color: string) => string | undefined

export interface Opened {
  values: Values
  /** What was left out, and why. */
  problems: string[]
}

const isTree = (value: unknown): value is Tree =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const shown = (value: unknown) => {
  const text = JSON.stringify(value) ?? String(value)
  return text.length > 40 ? `${text.slice(0, 40)}…` : text
}

/** The names Vunor knows one step below a path. */
function known(path: string): string[] {
  const start = path && `${path}.`
  const names = [...CONTROLS.keys()]
    .filter(key => key.startsWith(start))
    .map(key => key.slice(start.length).split('.')[0])
  return [...new Set(names)]
}

/** Why a value does not fit its control, or nothing. */
function fault(control: Control, value: unknown, values: Values): string | undefined {
  if (control.kind === 'switch') {
    return typeof value === 'boolean' ? undefined : 'must be true or false'
  }
  const [min, max] = limits(control, values)
  if (control.kind !== 'length') {
    if (typeof value !== 'number') return `must be a number from ${min} to ${max}`
    return value >= min && value <= max ? undefined : `must be from ${min} to ${max}`
  }
  const parts = typeof value === 'string' ? LENGTH.exec(value) : null
  if (!parts) return `must be a length in em, rem or px, such as "${control.default}"`
  const [low, high] = [inUnit(min, parts[2]), inUnit(max, parts[2])]
  const size = Number(parts[1])
  return size >= low && size <= high
    ? undefined
    : `must be from ${low}${parts[2]} to ${high}${parts[2]}`
}

/** Takes over what fits, and says what does not. */
export function fromOptions(options: unknown, toHex: ToHex): Opened {
  const problems: string[] = []
  const found: Values = {}

  const visit = (tree: Tree, parent: string) => {
    for (const [key, value] of Object.entries(tree)) {
      const path = parent ? `${parent}.${key}` : key
      if (ELSEWHERE.some(pattern => pattern.test(path))) {
        problems.push(`${path}: this page has no control for it. Write it in uno.config.ts.`)
      } else if (COLOR_ENTRY.test(path) && known(path).length > 0 && typeof value === 'string') {
        take(`${path}.color`, value, path)
      } else if (CONTROLS.has(path)) {
        take(path, value)
      } else if (known(path).length === 0) {
        problems.push(
          `${path}: Vunor has no such option. ${parent ? `"${parent}"` : 'A theme'} takes ${known(parent).join(', ')}.`
        )
      } else if (isTree(value)) {
        visit(value, path)
      } else {
        problems.push(
          `${path}: must be an object with ${known(path).join(', ')}, not ${shown(value)}.`
        )
      }
    }
  }
  const take = (path: string, value: unknown, name = path) => {
    const control = CONTROLS.get(path)!
    if (control.kind === 'color') {
      const hex = typeof value === 'string' ? toHex(value) : undefined
      if (hex) found[path] = hex
      else problems.push(`${name}: ${shown(value)} is not a CSS colour without transparency.`)
      return
    }
    // A limit can follow a value that stands later in the file: numbers are checked at the end
    found[path] = value as Value
  }

  if (isTree(options)) visit(options, '')
  else problems.push(`A theme is an object: { … }, not ${shown(options)}.`)

  const rest = [...CONTROLS.values()].filter(({ path, kind }) => path in found && kind !== 'color')
  // First what others depend on: a wrong value must not decide their limits
  rest.sort((a, b) => Number(hasMovingLimit(a)) - Number(hasMovingLimit(b)))
  for (const control of rest) {
    const value = found[control.path]
    const reason = fault(control, value, found)
    if (reason) {
      delete found[control.path]
      problems.push(`${control.path}: ${reason}, not ${shown(value)}.`)
    }
  }
  return { values: clean(found), problems }
}
const hasMovingLimit = (control: Control) =>
  control.kind === 'number' && typeof control.max === 'function'

export function fromJson(text: string, toHex: ToHex): Opened {
  let options: unknown
  try {
    options = JSON.parse(text)
  } catch (error) {
    return { values: {}, problems: [`This is not valid JSON. ${(error as Error).message}`] }
  }
  return fromOptions(options, toHex)
}

/* ---- In a link ---- */

const HASH = '#theme='

/** The theme in the address: after `#`, so it never leaves the browser. */
export function toHash(values: Values): string {
  const text = btoa(JSON.stringify(toOptions(values)))
  return HASH + text.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

export function fromHash(hash: string, toHex: ToHex): Opened | undefined {
  if (!hash.startsWith(HASH)) return undefined
  try {
    return fromJson(atob(hash.slice(HASH.length).replaceAll('-', '+').replaceAll('_', '/')), toHex)
  } catch {
    return { values: {}, problems: ['The link is damaged: a part of it is missing.'] }
  }
}

/** A value from a slider or a number field, inside the limits. */
export function fit(control: Control, value: number, values: Values, unit?: string): Value {
  const [min, max] = limits(control, values).map(limit => (unit ? inUnit(limit, unit) : limit))
  const fitted = tidy(Math.min(max, Math.max(min, value)))
  const standard = resolve<Value>((control as { default: Value }).default, values)
  if (unit) return `${fitted}${unit}`
  // 5.39 in the field is the default 5.3886…: the field shows two decimals of it
  const { step } = control as { step: number }
  return Math.abs(fitted - (standard as number)) < step / 2 ? standard : fitted
}
