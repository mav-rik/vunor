import { vunorShortcuts, whenEnabled, whenHover, whenHoverIdle } from 'vunor/theme'

import * as append from './append'
import * as order from './order'
import * as remove from './remove'
import * as three from './three'

import type { TVunorShortcut } from 'vunor/theme'

/** A map as class strings, without Vunor's own shortcuts under it. */
const strings = (map: TVunorShortcut) => vunorShortcuts(map, {})

/** The merged map of each example on the page about merging. */
const results: Record<string, Record<string, string>> = {
  append: strings(append.merged),
  order: strings(order.merged),
  remove: strings(remove.merged),
  three: three.merged,
}

/** Classes for the live part: `append-library`, `append-result` and so on, as a page has one `chip` only. */
export const mergeDemoShortcuts: Record<string, string> = {
  'append-library': strings(append.library).chip,
  'append-app': strings(append.app).chip,
  'append-result': results.append.chip,
  'order-library': strings(order.library).chip,
  'order-app': strings(order.app).chip,
  'order-result': results.order.chip,
  'remove-library': strings(remove.library).chip,
  'remove-result': results.remove.chip,
  'three-vunor': vunorShortcuts()['c8-filled'],
  'three-library': vunorShortcuts(three.library)['c8-filled'],
  'three-result': three.merged['c8-filled'],
}

const KEYS: Array<[prefix: string, name: string]> = [
  [whenEnabled + whenHoverIdle, 'whenEnabled + whenHoverIdle'],
  [whenEnabled, 'whenEnabled'],
  [whenHover, 'whenHover'],
]

/** `dark:hover:p-1` → `dark:hover:`; a colon inside brackets belongs to the variant. */
function prefixOf(token: string): string {
  let depth = 0
  let end = 0
  for (const [i, char] of [...token].entries()) {
    if (char === '[' || char === '(') depth++
    else if (char === ']' || char === ')') depth--
    else if (char === ':' && depth === 0) end = i + 1
  }
  return token.slice(0, end)
}

/** The tokens in lines of at most `width` characters. */
function wrap(tokens: string[], width: number): string[] {
  const lines: string[] = []
  for (const token of tokens) {
    const last = lines.at(-1)
    if (last !== undefined && last.length + token.length < width) {
      lines[lines.length - 1] = `${last} ${token}`
    } else {
      lines.push(token)
    }
  }
  return lines
}

function keyText(prefix: string): string {
  const known = KEYS.find(([key]) => prefix.startsWith(key))
  if (!known) return `'${prefix}'`
  const rest = prefix.slice(known[0].length)
  return rest ? `[${known[1]} + '${rest}']` : `[${known[1]}]`
}

/** What the merge gives for `name`, written like its input: one line per state. */
export function mergeResult(example: string, name: string): string {
  const states = new Map<string, string[]>()
  for (const token of results[example][name].split(/\s+/)) {
    const prefix = prefixOf(token)
    states.set(prefix, [...(states.get(prefix) ?? []), token.slice(prefix.length)])
  }
  const lines = [...states].map(([key, tokens]) => {
    const line = `    ${keyText(key)}: '${tokens.join(' ')}',`
    // A value may also be a list: a long one is easier to read this way
    return line.length < 78
      ? line
      : `    ${keyText(key)}: [\n${wrap(tokens, 66)
          .map(part => `      '${part}',\n`)
          .join('')}    ],`
  })
  const key = /^\w+$/.test(name) ? name : `'${name}'`
  return `{\n  ${key}: {\n${lines.join('\n')}\n  },\n}`
}
