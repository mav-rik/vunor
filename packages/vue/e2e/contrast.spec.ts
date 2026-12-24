import { test, expect } from './test'
import { navigateTo } from './utils'

/**
 * Text of the components as the browser paints it. The looks themselves, in every scope and on
 * every layer, are measured in packages/vunor/src/theme/contrast.spec.ts.
 */
const TEXT = [
  '.i8-label',
  '.i8-hint span',
  '.i8-counter',
  '.rb-label',
  '.slider-value',
  '.text-current-hl',
  '.btn-label',
  'input::placeholder',
].join(',')

// It runs in the page, which sees nothing outside of this function.
/* eslint-disable unicorn/consistent-function-scoping */
function weakTexts(least: number, selector: string) {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  const read = (css: string) => {
    canvas.clearRect(0, 0, 1, 1)
    canvas.fillStyle = css
    canvas.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data
    return [r, g, b, a / 255]
  }
  const over = (top: number[], below: number[]) =>
    [0, 1, 2].map(i => top[i] * top[3] + below[i] * (1 - top[3]))
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb
      .map(v => v / 255)
      .map(v => (v <= 0.040_45 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const found: string[] = []
  let count = 0
  const main = document.querySelector('main')!
  const off = ':disabled, [disabled], [aria-disabled=true], [data-disabled], [data-disabled=true]'
  const [pseudo, plain] = [
    selector.split(',').filter(s => s.includes('::')),
    selector.split(',').filter(s => !s.includes('::')),
  ]
  const samples = [
    ...[...main.querySelectorAll<HTMLElement>(plain.join(','))].map(el => ({ el, part: '' })),
    ...pseudo.flatMap(s => {
      const [tag, part] = s.split('::')
      return [...main.querySelectorAll<HTMLInputElement>(tag)]
        .filter(el => el.placeholder && !el.value)
        .map(el => ({ el: el as HTMLElement, part: `::${part}` }))
    }),
  ]
  for (const { el, part } of samples) {
    const text = part ? (el as HTMLInputElement).placeholder : el.textContent?.trim()
    if (!text || el.closest(off) || !el.checkVisibility({ visibilityProperty: true })) continue
    const chain: number[][] = []
    for (let at: HTMLElement | null = el; at; at = at.parentElement) {
      chain.unshift(read(getComputedStyle(at).backgroundColor))
    }
    let ground = [255, 255, 255]
    for (const paint of chain) ground = over(paint, ground)
    const color = over(read(getComputedStyle(el, part || null).color), ground)
    const [hi, lo] = [luminance(color), luminance(ground)].toSorted((a, b) => b - a)
    const ratio = (hi + 0.05) / (lo + 0.05)
    count++
    if (ratio < least) found.push(`${text.slice(0, 30)} (${el.className}): ${ratio.toFixed(2)}`)
  }
  return { count, found }
}
/* eslint-enable unicorn/consistent-function-scoping */

for (const mode of ['light', 'dark'] as const) {
  test.describe(`contrast of component text, ${mode} mode`, () => {
    test.use({ colorScheme: mode })
    for (const section of ['Inputs', 'Checkboxes', 'Radiobuttons', 'Sliders', 'Selects', 'Tabs']) {
      test(section, async ({ page }) => {
        await navigateTo(page, section)
        const { count, found } = (await page.evaluate(
          `(${weakTexts.toString()})(4.5, ${JSON.stringify(TEXT)})`
        )) as ReturnType<typeof weakTexts>
        expect(found).toEqual([])
        expect(count).toBeGreaterThan(0)
      })
    }
  })
}

test('the label is paler in the place of the value than above it', async ({ page }) => {
  await navigateTo(page, 'Inputs')
  const field = page.locator(
    '.i8:has(input.i8-input:not([readonly], [disabled])):has(.i8-label):not([data-has-placeholder])'
  )
  const color = () =>
    field
      .first()
      .locator('.i8-label')
      .evaluate(el => getComputedStyle(el).color)
  const input = field.first().locator('input')
  // the colour changes in a transition
  await input.fill('')
  await input.blur()
  await expect.poll(color).toBe('rgba(0, 0, 0, 0.56)')
  await input.fill('Jane')
  await input.blur()
  await expect.poll(color).toBe('rgb(91, 93, 102)')
})

test('the text of an error is red, whatever the scope of the field', async ({ page }) => {
  await navigateTo(page, 'Inputs')
  const text = page.locator('.i8-hint span', { hasText: 'Error Message' }).first()
  const [own, inPrimary] = await text.evaluate(el => {
    // `<VuInput class="scope-primary" error="…">`: both scopes are on the same element
    const field = el.closest('[data-error=true]')!
    const color = () => getComputedStyle(el).color
    const before = color()
    field.classList.add('scope-primary')
    return [before, color()]
  })
  expect(inPrimary).toBe(own)
})
