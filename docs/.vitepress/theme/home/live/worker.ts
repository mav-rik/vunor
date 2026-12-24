import { createGenerator } from '@unocss/core'

import { vunorConfig } from '../../../vunor/config'

import type { ThemeOptions } from '../../../vunor/config'
import type { UnoGenerator } from '@unocss/core'
import type { TVunorTheme } from 'vunor/theme'

/**
 * Compiles the theme in the browser: the same preset, shortcuts and sources as the build,
 * with other options. In a worker, so that the page stays smooth while a slider moves.
 */

// The preset encodes its palette options with Node's Buffer
;(globalThis as Record<string, unknown>).Buffer ??= {
  from: (text: string) => ({ toString: () => btoa(text) }),
}

/** The demos of the home page, as the build reads them. */
const sources = Object.values(
  import.meta.glob<string>('../../../../demos/home/*.vue', {
    query: '?raw',
    import: 'default',
    eager: true,
  })
).join('\n')

let classes: Set<string> | undefined

async function compile(options: ThemeOptions): Promise<string> {
  const uno: UnoGenerator<TVunorTheme> = await createGenerator<TVunorTheme>(vunorConfig(options))
  const found = classes ?? (await uno.applyExtractors(sources, undefined, new Set<string>()))
  const { css, matched } = await uno.generate(found, { minify: true })
  // The words of the sources that are classes: the next runs look at these only
  classes ??= matched
  return css
}

export interface Answer {
  css?: string
  error?: string
}

self.addEventListener('message', async (event: MessageEvent<ThemeOptions>) => {
  let answer: Answer
  try {
    answer = { css: await compile(event.data) }
  } catch (error) {
    answer = { error: String(error) }
  }
  self.postMessage(answer)
})
