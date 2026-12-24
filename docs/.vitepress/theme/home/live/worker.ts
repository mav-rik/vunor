import { createGenerator } from '@unocss/core'

import { vunorConfig } from '../../../vunor/config'

import type { Place } from '../../../vunor/config'
import type { UnoGenerator } from '@unocss/core'
import type { TVunorPresetOptions, TVunorTheme } from 'vunor/theme'

/**
 * Compiles the theme in the browser: the same preset, shortcuts and sources as the build,
 * with other options. In a worker, so that the page stays smooth while a slider moves.
 */

// The preset encodes its palette options with Node's Buffer
;(globalThis as Record<string, unknown>).Buffer ??= {
  from: (text: string) => ({ toString: () => btoa(text) }),
}

type Sources = Record<string, string>

/** What each page shows, as the build reads it. */
const demos: Record<Place, Sources> = {
  page: import.meta.glob<string>('../../../../demos/home/*.vue', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
  preview: import.meta.glob<string>(
    ['../../../../demos/builder/*.vue', '../../../../demos/home/AppDemo.vue'],
    { query: '?raw', import: 'default', eager: true }
  ),
}

let classes: Set<string> | undefined

async function compile({ options, place }: Order): Promise<Answer> {
  const uno: UnoGenerator<TVunorTheme> = await createGenerator<TVunorTheme>(
    vunorConfig(options, place)
  )
  const sources = Object.values(demos[place]).join('\n')
  const found = classes ?? (await uno.applyExtractors(sources, undefined, new Set<string>()))
  const { css, matched } = await uno.generate(found, { minify: true })
  // The words of the sources that are classes: the next runs look at these only
  classes ??= matched
  return { css, colors: uno.config.theme.colors as Record<string, string> }
}

/** A worker serves one page: the place stays the same. */
export interface Order {
  options: TVunorPresetOptions
  place: Place
}
export interface Answer {
  css?: string
  colors?: Record<string, string>
  error?: string
}

self.addEventListener('message', async (event: MessageEvent<Order>) => {
  let answer: Answer
  try {
    answer = await compile(event.data)
  } catch (error) {
    answer = { error: String(error) }
  }
  self.postMessage(answer)
})
