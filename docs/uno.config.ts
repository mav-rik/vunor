import { fileURLToPath } from 'node:url'

import { FileSystemIconLoader } from '@iconify/utils/lib/loader/node-loaders'
import { defineConfig, presetIcons } from 'unocss'

import { vunorConfig } from './.vitepress/vunor/config'
import { mergeDemoShortcuts } from './demos/merge'
import { ownDemoShortcuts } from './demos/shortcuts'

import type { Preset, StaticShortcutMap } from 'unocss'
import type { TVunorTheme } from 'vunor/theme'

const icons = (dir: string) =>
  FileSystemIconLoader(fileURLToPath(new URL(dir, import.meta.url)), svg =>
    svg.replaceAll(/#fff|#000|white|black/g, 'currentColor')
  )
const packageIcons = icons('../packages/vue/svg')
const ownIcons = icons('./icons')

const base = vunorConfig()

export default defineConfig<TVunorTheme>({
  ...base,
  presets: [
    ...base.presets!,
    presetIcons({
      collections: { '': async name => (await ownIcons(name)) ?? (await packageIcons(name)) },
    }) as Preset<TVunorTheme>,
  ],
  shortcuts: [...(base.shortcuts as StaticShortcutMap[]), ownDemoShortcuts, mergeDemoShortcuts],
  // Icons the components show by themselves
  safelist: [
    'calendar',
    'checkmark',
    'dash',
    'chevron-down',
    'chevron-up',
    'chevron-left',
    'chevron-right',
    'chevron-left-2',
    'chevron-right-2',
    'clear',
    'close',
    'more-vert',
    'search',
  ].map(name => `i--${name}`),
  // Only the demos use Vunor classes: words in the pages must not turn into CSS
  content: { pipeline: { include: [/\/demos\/.*\.vue($|\?)/] } },
})
