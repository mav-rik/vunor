/**
 * Writes `components/props.json`, the props tables of the component pages, from the
 * source of @vunor/vue. Run `pnpm -F docs props` after a component changes.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { createChecker } from 'vue-component-meta'

const root = fileURLToPath(new URL('../..', import.meta.url))
const source = join(root, 'packages/vue/src/components')
const exported = Object.keys(
  JSON.parse(readFileSync(join(root, 'packages/vue/package.json'), 'utf8')).exports
)
  .filter(path => /^\.\/[A-Z]/.test(path))
  .map(path => path.slice(2))

const checker = createChecker(join(root, 'packages/vue/tsconfig.app.json'), {
  schema: false,
  noDeclarations: false,
})
const files = readdirSync(source, { recursive: true }).filter(file => file.endsWith('.vue'))

const result = {}
for (const name of exported) {
  const file = files.find(path => path.split('/').pop() === `${name}.vue`)
  const meta = checker.getComponentMeta(join(source, file))
  const props = meta.props.filter(prop => !prop.global)
  /** Declared in this package, or passed on from Reka UI. */
  const isOwn = prop =>
    prop.getDeclarations().every(({ file: at }) => !relative(root, at).includes('node_modules'))
  result[name] = {
    props: props.filter(isOwn).map(prop => ({
      name: prop.name,
      type: prop.type.replace(/ \| undefined$/, ''),
      required: prop.required,
      // `undefined` and the helper that stands for it are no defaults
      default: /^(undefined|unsetBoolean)$/.test(prop.default) ? undefined : prop.default,
      description: prop.description,
    })),
    passed: props.filter(prop => !isOwn(prop)).map(prop => prop.name),
    events: meta.events.map(event => event.name),
    slots: meta.slots.map(slot => slot.name),
  }
}
writeFileSync(join(root, 'docs/components/props.json'), `${JSON.stringify(result, undefined, 2)}\n`)
console.log(`${Object.keys(result).length} components`)
