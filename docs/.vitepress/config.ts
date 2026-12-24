import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import UnoCSS from 'unocss/vite'
import { defineConfig, postcssIsolateStyles } from 'vitepress'
import { llmstxtPlugin } from 'vitepress-plugin-llmstxt'

import { examples, expand } from './examples'
import { nav, sidebar } from './nav'
import { SITE_URL } from './site'

const NAME = 'Vunor'
const DESCRIPTION =
  'A theme for UnoCSS. Pick your colours, spacing and rounding, and buttons, inputs, cards and menus follow, in light and dark. With Vue components.'

export default defineConfig({
  lang: 'en-US',
  title: NAME,
  titleTemplate: `:title | ${NAME}`,
  description: DESCRIPTION,
  cleanUrls: true,
  srcExclude: ['demos/**'],
  sitemap: { hostname: SITE_URL },
  // One address per page for search engines: the same as in the sitemap
  transformHead: ({ pageData }) => {
    if (pageData.isNotFound) return []
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
    const url = `${SITE_URL}/${path}`
    return [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:title', content: pageData.title || NAME }],
      ['meta', { property: 'og:description', content: pageData.description || DESCRIPTION }],
    ]
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:image', content: `${SITE_URL}/og.png` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'theme-color', content: '#004eaf' }],
  ],

  vite: {
    plugins: [
      examples,
      // One type for two versions of Vite: the one of VitePress and the one of the packages
      UnoCSS() as never,
      llmstxtPlugin({
        hostname: SITE_URL,
        transform: ({ page }) => ({ ...page, content: expand(page.content, false) }),
      }),
    ],
    // The styles of the pages leave the live examples alone
    css: { postcss: { plugins: [postcssIsolateStyles({ includeFiles: [/vp-doc\.css/] })] } },
    resolve: {
      alias: [
        // `vunor/theme` also runs in the browser, on the home page
        {
          find: /^unocss$/,
          replacement: fileURLToPath(new URL('vunor/unocss.browser.ts', import.meta.url)),
        },
      ],
    },
    worker: { format: 'es' },
    ssr: { noExternal: ['@vunor/vue', 'vunor'] },
  },

  // Every colour of the code has 4.5 : 1 or more on its ground
  markdown: { theme: { light: 'github-light-high-contrast', dark: 'github-dark-default' } },

  themeConfig: {
    logo: '/logo.svg',
    search: {
      provider: 'local',
      options: { _render: (src, env, md) => md.renderAsync(expand(src, false), env) },
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/mav-rik/vunor' }],
    editLink: {
      pattern: 'https://github.com/mav-rik/vunor/edit/main/docs/:path',
      text: 'Suggest changes to this page',
    },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2024-present Artem Maltsev',
    },
    nav,
    sidebar,
    outline: [2, 3],
  },

  // robots.txt with the address of this site
  buildEnd: ({ outDir }) =>
    writeFile(
      `${outDir}/robots.txt`,
      `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
    ),
})
