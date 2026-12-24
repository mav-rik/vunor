import { color } from '@prostojs/palitra'
import { Window } from 'happy-dom'
import { createGenerator } from 'unocss'

import { vunorShortcuts } from '../theme'
import { presetVunor } from './preset-vunor'

import type { TVunorPresetOptions } from './types'

/**
 * Colours as the browser paints them, computed from the generated CSS: cascade, inheritance,
 * `var()`, transparency over what lies below. For the specs only.
 */

type Rgb = [number, number, number]
interface Rule {
  selector: string
  pseudo: string
  /** A class the element must have: most rules drop out before the slow `matches()`. */
  cls?: string
  weight: number
  props: Array<[name: string, value: string]>
}

/** One element of a nested sample, outermost first. */
export interface Box {
  cls: string
  /** Attributes: `data-selected="true"`. */
  attrs?: string
  /** `hover`, `active`, `focus-visible` … */
  is?: string
}

const STATES = ['hover', 'active', 'focus-visible', 'focus-within', 'focus']

/** The arguments of `:is()`, `:not()` and `:where()` count by their heaviest one, or not at all. */
function specificity(selector: string): number {
  let rest = selector
  let total = 0
  for (;;) {
    const open = /:(is|not|where)\(/.exec(rest)
    if (!open) break
    let depth = 1
    let end = open.index + open[0].length
    while (depth > 0) {
      const char = rest[end++]
      depth += char === '(' ? 1 : char === ')' ? -1 : 0
    }
    const inner = rest.slice(open.index + open[0].length, end - 1)
    if (open[1] !== 'where') {
      total += Math.max(...splitList(inner).map(specificity))
    }
    rest = rest.slice(0, open.index) + rest.slice(end)
  }
  const plain = rest.replaceAll(/\\./g, 'x')
  const classes = plain.match(/\.[\w-]+|\[[^\]]*\]|(?<!:):[\w-]+/g)?.length ?? 0
  const types =
    plain.replaceAll(/\.[\w-]+|\[[^\]]*\]|::?[\w-]+/g, ' ').match(/[a-z_][\w-]*/gi)?.length ?? 0
  return total + classes * 1000 + types
}

/** At the commas outside of brackets. */
function splitList(list: string): string[] {
  const parts: string[] = []
  let depth = 0
  let from = 0
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '\\') i++
    else if ('(['.includes(list[i])) depth++
    else if (')]'.includes(list[i])) depth--
    else if (list[i] === ',' && depth === 0) {
      parts.push(list.slice(from, i))
      from = i + 1
    }
  }
  return [...parts, list.slice(from)].map(part => part.trim())
}

function readRules(css: string): Rule[] {
  const rules: Rule[] = []
  // `@media (hover: hover)` applies here, animations do not matter
  const flat = css
    .replaceAll(/\/\*.*?\*\//gs, '')
    .replaceAll(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '')
  for (const [, before, body] of flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const props = body
      .split(';')
      .map(decl => /^\s*([\w-]+)\s*:(.*)$/s.exec(decl))
      .filter(match => match !== null)
      .map((match): [string, string] => [match[1], match[2].trim()])
    for (const full of splitList(before)) {
      const [, element, pseudo] = /^(.*?)(::[\w-]+)?$/s.exec(full)!
      let own = element || '*'
      for (const state of STATES)
        own = own.replaceAll(new RegExp(`:${state}(?![\\w-])`, 'g'), `[data-is~="${state}"]`)
      const last =
        /(?:^|[\s>+~])((?:\\.|\[[^\]]*\]|\((?:[^()]|\([^()]*\))*\)|[^\s>+~])*)$/.exec(own)?.[1] ??
        ''
      const cls = /^\.((?:\\.|[\w-])+)/.exec(last)?.[1].replaceAll(/\\(.)/g, '$1')
      // happy-dom does not match a descendant selector inside `:is()`
      const inDark = own.replace(/:(?:is|where)\(\.dark \*\)/, '').replace(':not(_)', '')
      const selector = /\(\.dark \*\)/.test(own) ? `.dark ${inDark}` : inDark
      rules.push({ selector, pseudo: pseudo ?? '', cls, weight: specificity(own), props })
    }
  }
  return rules
}

/** Compiles `classes` and measures samples made of them. */
export async function painter(options: TVunorPresetOptions, classes: string[]) {
  const uno = await createGenerator({
    presets: [presetVunor(options)],
    shortcuts: [vunorShortcuts()],
  })
  const { css } = await uno.generate(classes, { preflights: true })
  const rules = readRules(css)
  const { document } = new Window()
  const known = new Map<string, Record<string, string>>()

  /** Own and inherited properties of the innermost box. */
  function style(boxes: Box[], pseudo = ''): Record<string, string> {
    const key = JSON.stringify([boxes, pseudo])
    const cached = known.get(key)
    if (cached) return cached

    // First: it puts a sample of its own into the document
    const parent = pseudo ? style(boxes) : boxes.length > 0 ? style(boxes.slice(0, -1)) : {}
    document.body.innerHTML =
      boxes.map(b => `<div class="${b.cls}" data-is="${b.is ?? ''}" ${b.attrs ?? ''}>`).join('') +
      '</div>'.repeat(boxes.length)
    let element = boxes.length > 0 ? document.body : document.documentElement
    for (const _ of boxes) element = element.firstElementChild as typeof element

    // Custom properties and the text colour go on to what is inside
    const result: Record<string, string> = {}
    for (const [name, value] of Object.entries(parent)) {
      if (name.startsWith('--') || name === 'color') result[name] = value
    }
    const names = new Set(element.className.split(/\s+/))
    const found = rules
      .filter(
        rule =>
          rule.pseudo === pseudo && (!rule.cls || names.has(rule.cls)) && matches(element, rule)
      )
      .toSorted((a, b) => a.weight - b.weight)
    const own: Record<string, string> = {}
    const important: Record<string, string> = {}
    for (const { props } of found) {
      for (const [name, value] of props) {
        if (value.endsWith('!important')) important[name] = value.slice(0, -10).trim()
        else own[name] = value
      }
    }
    Object.assign(own, important)
    const vars = { ...result, ...own }
    for (const [name, value] of Object.entries(own)) {
      const resolved = substitute(value, vars)
      // An invalid colour falls back to what is inherited, as in the browser
      if (resolved !== undefined) result[name] = resolved
      else if (name.startsWith('--')) delete result[name]
    }
    known.set(key, result)
    return result
  }

  /** What lies under the innermost box, with its own background. */
  function ground(boxes: Box[]): Rgb {
    let below: Rgb = [255, 255, 255]
    for (let i = 1; i <= boxes.length; i++) {
      const paint = parseColor(style(boxes.slice(0, i))['background-color'])
      if (paint) below = over(paint, below)
    }
    return below
  }

  return {
    css,
    style,
    /** Contrast of a painted property with the ground it stands on. */
    contrast(sample: Box[], dark: boolean, prop = 'color', pseudo = ''): number {
      const boxes = dark ? [{ cls: 'dark' }, ...sample] : sample
      // The border of a box stands between its ground and the one around it
      const bg = ground(prop === 'border-color' ? boxes.slice(0, -1) : boxes)
      const paint = parseColor(style(boxes, pseudo)[prop])
      if (!paint) throw new Error(`${prop} is not set on ${JSON.stringify(boxes)}`)
      const [hi, lo] = [luminance(over(paint, bg)), luminance(bg)].toSorted((a, b) => b - a)
      return (hi + 0.05) / (lo + 0.05)
    },
  }
}

const matches = (element: { matches: (selector: string) => boolean }, rule: Rule) => {
  try {
    return element.matches(rule.selector)
  } catch {
    return false
  }
}

/** Fills in `var()`; nothing when one of them has no value. */
function substitute(value: string, vars: Record<string, string>, depth = 0): string | undefined {
  const at = value.indexOf('var(')
  if (at < 0) return value
  if (depth > 20) return undefined
  let level = 1
  let end = at + 4
  while (level > 0 && end < value.length) {
    level += value[end] === '(' ? 1 : value[end] === ')' ? -1 : 0
    end++
  }
  const [name, ...fallback] = splitList(value.slice(at + 4, end - 1))
  const own = vars[name] === 'initial' ? undefined : vars[name]
  const found = own ?? (fallback.length > 0 ? fallback.join(', ') : undefined)
  if (found === undefined) return undefined
  return substitute(value.slice(0, at) + found + value.slice(end), vars, depth + 1)
}

function parseColor(value?: string): [...Rgb, number] | undefined {
  if (!value || value === 'transparent') return undefined
  const [r, g, b, a] =
    value
      .match(/^rgba?\(([^)]*)\)/)?.[1]
      .match(/[\d.]+/g)
      ?.map(Number) ?? []
  if (b !== undefined) return [r, g, b, a ?? 1]
  const [red, green, blue, alpha] = color(value).rgba()
  return [red, green, blue, alpha / 255]
}

const over = ([r, g, b, a]: [...Rgb, number], below: Rgb): Rgb =>
  [r, g, b].map((v, i) => v * a + below[i] * (1 - a)) as Rgb

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb
    .map(v => v / 255)
    .map(v => (v <= 0.040_45 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
