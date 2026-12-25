// Checks the BUILT package (dist/), as consumers get it. Run after `pnpm build`
// via `pnpm test:dist` (the build script runs it as its last step).
import fs from 'node:fs'
import { builtinModules, createRequire } from 'node:module'
import path from 'node:path'

import { parseAst } from 'rolldown/parseAst'
import { describe, expect, it } from 'vitest'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as {
  name: string
  exports: Record<string, unknown>
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

if (!fs.existsSync(dist)) {
  throw new Error('dist/ not found: run `pnpm build` first')
}

const distFiles = fs.readdirSync(dist)
const jsFiles = distFiles.filter(f => /\.m?js$/.test(f))
const dtsFiles = distFiles.filter(f => f.endsWith('.d.mts'))

type TNode = Record<string, unknown> & { type?: string }

function walk(node: unknown, visit: (n: TNode) => void) {
  if (!node || typeof node !== 'object') {
    return
  }
  if (Array.isArray(node)) {
    for (const child of node) {
      walk(child, visit)
    }
    return
  }
  visit(node as TNode)
  for (const value of Object.values(node)) {
    if (value && typeof value === 'object') {
      walk(value, visit)
    }
  }
}

function literal(node: unknown): string | undefined {
  const n = node as { type?: string; value?: unknown; literal?: unknown } | undefined
  if (n?.type === 'Literal' && typeof n.value === 'string') {
    return n.value
  }
  if (n?.type === 'TSLiteralType') {
    return literal(n.literal)
  }
  return undefined
}

function parse(file: string) {
  const code = fs.readFileSync(path.join(dist, file), 'utf8')
  return parseAst(
    code,
    { sourceType: 'module', lang: file.endsWith('.d.mts') ? 'dts' : 'js' },
    file
  )
}

/** import / export-from / dynamic import / import('x') type specifiers of a dist file */
function specifiersOf(file: string): string[] {
  const out: string[] = []
  walk(parse(file), n => {
    if (
      n.type === 'ImportDeclaration' ||
      n.type === 'ExportNamedDeclaration' ||
      n.type === 'ExportAllDeclaration' ||
      n.type === 'ImportExpression'
    ) {
      const value = literal(n.source)
      if (value !== undefined) {
        out.push(value)
      }
    } else if (n.type === 'TSImportType') {
      const value = literal(n.argument) ?? literal(n.source)
      if (value !== undefined) {
        out.push(value)
      }
    }
  })
  return out
}

function packageName(specifier: string) {
  const parts = specifier.split('/')
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
}

describe('dist imports', () => {
  const declared = new Set([
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.peerDependencies ?? {}),
  ])
  const builtins = new Set(builtinModules)
  const undeclaredIn = (file: string) =>
    specifiersOf(file).filter(spec => {
      if (spec.startsWith('./') || spec.startsWith('../')) {
        const resolved = path.join(dist, spec)
        return !fs.existsSync(resolved) && !fs.existsSync(resolved.replace(/\.(m?js)$/, '.d.mts'))
      }
      if (spec.startsWith('node:') || builtins.has(spec)) {
        return false
      }
      if (packageName(spec) === pkg.name) {
        // self-reference: must be a subpath the package exports
        const subpath = spec === pkg.name ? '.' : `.${spec.slice(pkg.name.length)}`
        return !(subpath in pkg.exports)
      }
      return !declared.has(packageName(spec))
    })

  it('dist contains the built entries and their declarations', () => {
    expect(jsFiles.length).toBeGreaterThan(0)
    expect(dtsFiles.length).toBeGreaterThan(0)
  })

  it.each(jsFiles)('%s: every bare import is a declared dependency or peerDependency', file => {
    expect(undeclaredIn(file)).toEqual([])
  })

  it.each(dtsFiles)(
    '%s: every bare type import is a declared dependency or peerDependency',
    file => {
      expect(undeclaredIn(file)).toEqual([])
    }
  )
})

function exportedFiles(): string[] {
  const files: string[] = []
  const collect = (value: unknown) => {
    if (typeof value === 'string') {
      files.push(path.normalize(path.join(root, value)))
    } else if (value && typeof value === 'object') {
      for (const nested of Object.values(value)) {
        collect(nested)
      }
    }
  }
  collect(pkg.exports)
  return files.filter(f => f.startsWith(dist + path.sep))
}

function resolveDistFile(from: string, spec: string): string | undefined {
  let base: string
  if (spec.startsWith('./') || spec.startsWith('../')) {
    base = path.join(path.dirname(from), spec)
  } else if (packageName(spec) === pkg.name) {
    return undefined // self-references go through package exports, all of which are entries
  } else {
    return undefined
  }
  const candidates = [
    base,
    base.replace(/\.m?js$/, '.d.mts'),
    `${base}.mjs`,
    `${base}.js`,
    `${base}.d.mts`,
  ]
  return candidates.find(c => fs.existsSync(c))
}

describe('dist files', () => {
  it('every file in dist is reachable from a package export (no stale chunks)', () => {
    const reached = new Set<string>()
    const queue = exportedFiles()
    for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
      if (reached.has(file) || !fs.existsSync(file)) {
        continue
      }
      reached.add(file)
      for (const spec of specifiersOf(path.relative(dist, file))) {
        const target = resolveDistFile(file, spec)
        if (target) {
          queue.push(target)
        }
      }
    }
    const unreachable = distFiles.filter(f => !reached.has(path.join(dist, f)))
    expect(unreachable).toEqual([])
  })
})

describe('dist code', () => {
  it.each(jsFiles)('%s: no build-time constant is left unresolved', file => {
    const constants = new Set<string>()
    walk(parse(file), n => {
      if (n.type === 'Identifier' && typeof n.name === 'string' && /^__\w+__$/.test(n.name)) {
        constants.add(n.name)
      }
    })
    expect([...constants]).toEqual([])
  })
})

// CommonJS apps and packages, on a Node with `require()` of ES modules (20.19, 22.12 or later)
describe('require()', () => {
  const require = createRequire(path.join(root, 'package.json'))

  it.each(['vunor/theme', 'vunor/palette'])('%s gives what `import` gives', async id => {
    expect(Object.keys(require(id))).toEqual(Object.keys(await import(id)))
  })
})

describe('framework-neutral', () => {
  const FRAMEWORK = /\bvue\b|\breka-ui\b|\bnuxt\b/i

  it.each(distFiles)('%s mentions no vue, reka-ui or nuxt', file => {
    expect(fs.readFileSync(path.join(dist, file), 'utf8')).not.toMatch(FRAMEWORK)
  })

  it('package.json mentions no vue, reka-ui or nuxt', () => {
    expect(JSON.stringify(pkg)).not.toMatch(FRAMEWORK)
  })
})
