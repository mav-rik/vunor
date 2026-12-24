import type { DefaultTheme } from 'vitepress'

const CHANGELOG = 'https://github.com/mav-rik/vunor/blob/main/packages/vunor/CHANGELOG.md'

export const nav: DefaultTheme.NavItem[] = [
  { text: 'Guide', link: '/guide/what-is-vunor', activeMatch: '^/guide/' },
  { text: 'Components', link: '/components/', activeMatch: '^/components/' },
  { text: 'Reference', link: '/reference/options', activeMatch: '^/reference/' },
  {
    text: 'Ecosystem',
    items: [
      { text: 'Atscript', link: 'https://atscript.dev' },
      { text: 'Atscript UI', link: 'https://ui.atscript.dev' },
      { text: 'Atscript DB', link: 'https://db.atscript.dev' },
      { text: 'Atscript Java', link: 'https://java.atscript.dev' },
      { text: 'Atscript OData', link: 'https://odata.atscript.dev' },
      { text: 'Moost', link: 'https://moost.org' },
      { text: 'Wooks', link: 'https://wooks.moost.org' },
      { text: 'Aooth (Auth + RBAC)', link: 'https://aooth.moost.org' },
    ],
  },
  {
    text: 'Resources',
    items: [
      { text: 'AI Skill', link: '/resources/ai-skill' },
      { text: 'Changelog', link: CHANGELOG },
    ],
  },
]

export const sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Introduction',
    items: [
      { text: 'What Is Vunor', link: '/guide/what-is-vunor' },
      { text: 'Why Vunor', link: '/guide/why-vunor' },
      { text: 'Quick Start', link: '/guide/quick-start' },
      { text: 'Quick Start with Vue', link: '/guide/quick-start-vue' },
      { text: 'Core Concepts', link: '/guide/core-concepts' },
    ],
  },
  {
    text: 'Style a Page',
    items: [
      { text: 'Colours', link: '/guide/colors' },
      { text: 'Layers and Surfaces', link: '/guide/layers' },
      { text: 'Typography', link: '/guide/typography' },
      { text: 'Spacing', link: '/guide/spacing' },
      { text: 'Buttons', link: '/guide/buttons' },
      { text: 'Forms', link: '/guide/forms' },
      { text: 'Cards', link: '/guide/cards' },
      { text: 'Icons', link: '/guide/icons' },
      { text: 'Dark Mode', link: '/guide/dark-mode' },
    ],
  },
  {
    text: 'Make It Yours',
    items: [
      { text: 'Theme Settings', link: '/guide/theme-settings' },
      { text: 'Custom Styles', link: '/guide/custom-styles' },
    ],
  },
  {
    text: 'Other Set-ups',
    items: [
      { text: 'Nuxt', link: '/guide/nuxt' },
      { text: 'Without Vue', link: '/guide/without-vue' },
    ],
  },
  {
    text: 'Components',
    items: [
      { text: 'Overview', link: '/components/' },
      { text: 'Forms', link: '/components/forms' },
      { text: 'Actions', link: '/components/actions' },
      { text: 'Feedback', link: '/components/feedback' },
      { text: 'Layout and Helpers', link: '/components/layout' },
    ],
  },
  {
    text: 'Reference',
    items: [
      { text: 'Options', link: '/reference/options' },
      { text: 'Classes', link: '/reference/classes' },
      { text: 'Shortcuts', link: '/reference/shortcuts' },
      { text: 'Packages', link: '/reference/packages' },
    ],
  },
  {
    text: 'Resources',
    items: [
      { text: 'AI Skill', link: '/resources/ai-skill' },
      { text: 'Changelog', link: CHANGELOG },
    ],
  },
]
