import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { mergeResult } from '../demos/merge'
import { describe, isField, listed } from './theme/prop-texts'

import type { PropMeta } from './theme/prop-texts'

/**
 * Short lines for the pages:
 * - `@example theme/Scopes` shows `demos/theme/Scopes.vue` live, with its source;
 * - `@code components/AppLayout` shows only the source, `@code shortcuts/pill.ts` of a TypeScript file;
 * - `@example-code merge/Append merge/append.ts` shows an example live, with another file as its source;
 * - `@merged append chip` shows what the merge in `demos/merge/append.ts` gives for `chip`;
 * - `<Flatness />`, with an import in `<script setup>`, is a picture: the text of the page says the same;
 * - `@props Button` shows the props, events and slots of a component.
 *
 * The page gets the live parts, llms.txt and the page's .md file plain Markdown.
 */

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(`${root}/${path}`, 'utf8')

interface ComponentMeta {
  props: PropMeta[]
  passed: string[]
  events: string[]
  slots: string[]
}

const kind = (token: string) => (token.startsWith('dark:') ? 2 : token.includes(':') ? 1 : 0)

/** A long `class` in lines that fit the page: plain classes first, then states, then `dark:`. */
function wrapClasses(line: string): string {
  const [, before, value, after] = /^(.*?class=")([^"]{70,})(".*)$/.exec(line) ?? []
  if (!value) return line
  const indent = ' '.repeat(line.search(/\S/))
  const lines: string[][] = []
  for (const token of value.split(' ')) {
    const last = lines.at(-1)
    const fits = last && last.join(' ').length + token.length < 66
    if (last && fits && kind(last[0]) === kind(token)) last.push(token)
    else lines.push([token])
  }
  return `${before}\n${lines.map(l => `${indent}  ${l.join(' ')}`).join('\n')}\n${indent}${after}`
}

/** The part between `<!-- #region example -->` and `<!-- #endregion -->`, or the whole file. */
function source(name: string): string {
  if (name.endsWith('.ts')) return `\`\`\`ts\n${read(`demos/${name}`).trim()}\n\`\`\``
  const file = read(`demos/${name}.vue`)
  const region = /^ *<!-- #region example -->\n(.*?)^ *<!-- #endregion -->/ms.exec(file)
  if (!region) return `\`\`\`vue\n${file.trim()}\n\`\`\``
  const lines = region[1].trimEnd().split('\n')
  const indent = Math.min(...lines.filter(Boolean).map(line => line.search(/\S/)))
  return `\`\`\`html\n${lines.map(line => wrapClasses(line.slice(indent))).join('\n')}\n\`\`\``
}

const kebab = (text: string) => text.replaceAll(/[A-Z]/g, c => `-${c.toLowerCase()}`)
const code = (text: string) => `\`${text.replaceAll('|', '\\|')}\``

function propsAsText(name: string): string {
  const { props, events, slots, passed } = (
    JSON.parse(read('components/props.json')) as Record<string, ComponentMeta>
  )[name]
  const list = (title: string, items: string[]) =>
    items.length > 0 ? `\n${title}: ${items.map(code).join(', ')}.\n` : ''
  const rows = listed(name, props).map(
    prop =>
      `| ${code(kebab(prop.name))}${prop.required ? ' (required)' : ''} | ${code(prop.type)} | ${
        prop.default ? code(prop.default) : ''
      } | ${describe(name, prop)} |`
  )
  const table =
    rows.length > 0
      ? `| Prop | Type | Default | What it does |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n`
      : ''
  return (
    (isField(name) ? 'Besides these, it takes the props of Input.\n\n' : '') +
    table +
    list('Events', events) +
    list('Slots', slots) +
    list('Passed on to Reka UI', passed.map(kebab))
  )
}

/** Pictures: the import at the top of a page, and lines such as `<Flatness />`. */
const PICTURES = /^<script setup>\nimport [\s\S]*?<\/script>\n+|^<[A-Z]\w+ \/>\n+/gm

export function expand(markdown: string, live: boolean): string {
  return (live ? markdown : markdown.replaceAll(PICTURES, ''))
    .replaceAll(/^@example (\S+)$/gm, (_, name: string) =>
      live ? `<Example name="${name}">\n\n${source(name)}\n\n</Example>` : source(name)
    )
    .replaceAll(/^@example-code (\S+) (\S+)$/gm, (_, name: string, file: string) =>
      live ? `<Example name="${name}">\n\n${source(file)}\n\n</Example>` : source(file)
    )
    .replaceAll(/^@code (\S+)$/gm, (_, name: string) => source(name))
    .replaceAll(
      /^@merged (\S+) (\S+)$/gm,
      (_, example: string, name: string) => `\`\`\`ts\n${mergeResult(example, name)}\n\`\`\``
    )
    .replaceAll(/^@props (\S+)$/gm, (_, name: string) =>
      live ? `<PropsTable name="${name}" />` : propsAsText(name)
    )
}

export const examples = {
  name: 'vunor-docs:examples',
  enforce: 'pre' as const,
  transform: (text: string, id: string) => (id.endsWith('.md') ? expand(text, true) : undefined),
}
