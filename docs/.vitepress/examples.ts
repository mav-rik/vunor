import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, isField, listed } from './theme/prop-texts'

import type { PropMeta } from './theme/prop-texts'

/**
 * Short lines for the pages:
 * - `@example theme/Scopes` shows `demos/theme/Scopes.vue` live, with its source;
 * - `@code components/AppLayout` shows only the source;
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

/** The part between `<!-- #region example -->` and `<!-- #endregion -->`, or the whole file. */
function source(name: string): string {
  const file = read(`demos/${name}.vue`)
  const region = /^ *<!-- #region example -->\n(.*?)^ *<!-- #endregion -->/ms.exec(file)
  if (!region) return `\`\`\`vue\n${file.trim()}\n\`\`\``
  const lines = region[1].trimEnd().split('\n')
  const indent = Math.min(...lines.filter(Boolean).map(line => line.search(/\S/)))
  return `\`\`\`html\n${lines.map(line => line.slice(indent)).join('\n')}\n\`\`\``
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

export function expand(markdown: string, live: boolean): string {
  return markdown
    .replaceAll(/^@example (\S+)$/gm, (_, name: string) =>
      live ? `<Example name="${name}">\n\n${source(name)}\n\n</Example>` : source(name)
    )
    .replaceAll(/^@code (\S+)$/gm, (_, name: string) => source(name))
    .replaceAll(/^@props (\S+)$/gm, (_, name: string) =>
      live ? `<PropsTable name="${name}" />` : propsAsText(name)
    )
}

export const examples = {
  name: 'vunor-docs:examples',
  enforce: 'pre' as const,
  transform: (text: string, id: string) => (id.endsWith('.md') ? expand(text, true) : undefined),
}
