import { createGenerator, defineConfig } from 'unocss'
import { describe, expect, it } from 'vitest'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

import { componentClasses, presetVunorVue } from './preset'

// The default extractor is off, so only what presetVunorVue() finds is returned
async function extract(code: string) {
  const uno = await createGenerator({ presets: [presetVunorVue()], extractorDefault: false })
  return [...(await uno.applyExtractors(code))].toSorted()
}

describe('presetVunorVue', () => {
  it('knows the classes of Button', () => {
    expect(componentClasses.Button).toContain('btn')
  })

  it("a component import yields that component's classes", async () => {
    expect(await extract(`import X from '@vunor/vue/Button'`)).toEqual(componentClasses.Button)
  })

  it("a component tag yields that component's classes", async () => {
    expect(await extract('<VuButton label="Save" />')).toEqual(componentClasses.Button)
  })

  it('an import from the old path (vunor/<Name>) yields none', async () => {
    expect(await extract(`import X from 'vunor/Button'`)).toEqual([])
  })

  it('unrelated code yields none', async () => {
    const code = `import { vunorShortcuts } from 'vunor/theme'
import Button from './Button'
<Button class="btn" /><VuUnknown />`
    expect(await extract(code)).toEqual([])
  })

  it('works next to presetVunor in a typed config', async () => {
    const config = defineConfig({
      presets: [presetVunor(), presetVunorVue()],
      shortcuts: [vunorShortcuts()],
    })
    const uno = await createGenerator(config)
    const { css } = await uno.generate('<VuButton />')
    expect(css).toContain('.btn-label')
  })
})
