import { onBeforeUnmount, onMounted } from 'vue'

import type { Place } from '../../../vunor/config'
import type { Answer, Order } from './worker'
import type { TVunorPresetOptions } from 'vunor/theme'

/**
 * Compiles a theme in a worker and puts its CSS on the page. While the worker is busy,
 * only the newest options wait: a slider can move faster than the worker.
 */
export function useCompiler(
  place: Place,
  options: () => TVunorPresetOptions,
  arrived: (answer: Answer) => void
) {
  let worker: Worker | undefined
  let style: HTMLStyleElement | undefined
  let busy = false
  let waiting = false

  function compile() {
    start()
    if (busy) {
      waiting = true
      return
    }
    busy = true
    // Plain data: a worker takes no reactive objects
    const order: Order = { options: JSON.parse(JSON.stringify(options())), place }
    // eslint-disable-next-line unicorn/require-post-message-target-origin -- a worker has no origin
    worker!.postMessage(order)
  }
  function start() {
    if (worker) return
    worker = new Worker(new URL('worker.ts', import.meta.url), { type: 'module' })
    worker.addEventListener('message', ({ data }: MessageEvent<Answer>) => {
      busy = false
      if (data.css !== undefined && style) style.textContent = data.css
      if (data.error) console.error(`[theme] ${data.error}`)
      arrived(data)
      if (waiting) {
        waiting = false
        compile()
      }
    })
  }

  onMounted(() => {
    style = document.createElement('style')
    style.dataset.theme = place
    document.head.append(style)
  })
  onBeforeUnmount(() => {
    worker?.terminate()
    style?.remove()
  })

  /** `start` loads the worker early, when somebody comes near the controls. */
  return { compile, start }
}
