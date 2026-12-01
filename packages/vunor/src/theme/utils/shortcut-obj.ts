import type { TVunorShortcut } from './define-sc'

type TScValue = TVunorShortcut[string]

/**
 * Build uno shortcut from vunor shortcut object
 * @param obj - shortcut object
 * @returns string
 */
export function toUnoShortcut(obj: TVunorShortcut): string {
  return prepareScArray(obj).join(' ')
}

/** The class tokens of a value, each prefixed with `prefix` and the variant keys above it */
function prepareScArray(input: TScValue, prefix = ''): string[] {
  if (typeof input === 'object' && !Array.isArray(input)) {
    return Object.entries(input).flatMap(([key, val]) => prepareScArray(val, `${prefix}${key}`))
  }
  // undefined or an empty value yields no token: a bare variant prefix is not a class
  return toClassString(input)
    .split(/\s+/)
    .filter(Boolean)
    .map(c => `${prefix}${c}`)
}

// Registry symbol, so a value marked by one copy of vunor is recognised by another
const REPLACE = Symbol.for('vunor.replaceShortcut')

/** A shortcut value as one UnoCSS class string */
export const toClassString = (value: TScValue = ''): string =>
  typeof value === 'string' ? value : Array.isArray(value) ? value.join(' ') : toUnoShortcut(value)

const markReplacement = (classes: string[]): string[] =>
  Object.defineProperty(classes, REPLACE, { value: true })

const isReplacement = (value: unknown): value is string[] =>
  Array.isArray(value) && REPLACE in value

/** `""`, `[]` or a `replaceShortcut` value: it drops the earlier classes under its key */
const clearsKey = (value: TScValue): boolean =>
  isReplacement(value) ||
  ((typeof value === 'string' || Array.isArray(value)) && prepareScArray(value).length === 0)

/**
 * Marks a shortcut value as a replacement: when shortcuts are merged
 * (`mergeVunorShortcuts`, `vunorShortcuts`), it drops the earlier classes under
 * its key (on a shortcut name the whole shortcut, on a variant key only that
 * variant) instead of merging into them. Later entries still merge on top of it.
 *
 * @example
 * vunorShortcuts(defineShortcuts({ press: replaceShortcut({ 'active:': 'scale-95' }) }))
 * vunorShortcuts(defineShortcuts({ 'c8-filled': { 'dark:': replaceShortcut('ring-2') } }))
 *
 * @param value the shortcut, in any form a normal entry accepts
 * @returns the shortcut's class string in a marked array
 */
export const replaceShortcut = (value: string | string[] | TVunorShortcut): string[] =>
  markReplacement([toClassString(value)])

/**
 * Merged classes as a shortcut value. The cleared key paths stay in it as `''`
 * entries, so they clear again when the result is merged onto an earlier shortcut.
 */
function toValue(classes: string[], cleared: Set<string>): TScValue {
  if (cleared.has('')) {
    // one string, so a variant group stays whole when the map goes to UnoCSS directly
    return markReplacement([classes.join(' ')])
  }
  if (cleared.size === 0) {
    return classes.join(' ')
  }
  const value: TVunorShortcut = Object.fromEntries([...cleared].map(prefix => [prefix, '']))
  // an empty '' entry would clear the whole shortcut
  if (classes.length > 0) {
    value[''] = classes.join(' ')
  }
  return value
}

/** Merges a later value (source) into an earlier one (target) of the same name */
function mergeValue(target: TScValue, source: TScValue): TScValue {
  if (source === undefined) {
    return target
  }
  if (target === undefined || clearsKey(source)) {
    return source
  }
  let classes: string[] = []
  const cleared = new Set<string>()
  // appends a value's classes; a clearing value first drops every class under its key path
  const apply = (value: TScValue, prefix: string): void => {
    if (clearsKey(value)) {
      classes = classes.filter(c => !c.startsWith(prefix))
      cleared.add(prefix)
    }
    if (typeof value === 'object' && !Array.isArray(value)) {
      for (const [key, val] of Object.entries(value)) {
        apply(val, `${prefix}${key}`)
      }
    } else {
      classes.push(...prepareScArray(value, prefix))
    }
  }
  apply(target, '')
  apply(source, '')
  return toValue(classes, cleared)
}

const ownValue = (obj: TVunorShortcut, key: string): TScValue =>
  Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined

/** Merges a later shortcut map (source) into an earlier one (target) */
const mergeTwoVunorShortcuts = (target: TVunorShortcut, source: TVunorShortcut): TVunorShortcut => {
  const result: TVunorShortcut = {}
  for (const key of new Set([...Object.keys(source), ...Object.keys(target)])) {
    result[key] = mergeValue(ownValue(target, key), ownValue(source, key))
  }
  return result
}

/**
 * Merges an array of vunor shortcut maps; later maps win. A later value's classes
 * are appended after the earlier ones of its name. At any key (the name or a
 * variant), `""` or `[]` drops the earlier classes under that key path, nested
 * variants included; a `replaceShortcut` value drops them and adds its own.
 *
 * @param shortcuts TVunorShortcut[]
 * @returns TVunorShortcut
 */
export const mergeVunorShortcuts = (shortcuts: TVunorShortcut[]): TVunorShortcut =>
  shortcuts.reduce((acc, shortcut) => mergeTwoVunorShortcuts(acc, shortcut), {})
