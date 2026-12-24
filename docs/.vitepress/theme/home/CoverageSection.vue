<script setup lang="ts">
import SectionHead from './SectionHead.vue'

/** The strongest of each kind, and the page that leads to the rest. */
type Link = [text: string, href: string]
const GROUPS: Array<[title: string, all: string, links: Link[], note?: string]> = [
  [
    'Colours',
    '/guide/colors',
    [
      ['Seven colour roles', '/guide/colors'],
      ['Five background layers', '/guide/layers'],
      ['Coloured surfaces', '/guide/layers#surfaces'],
      ['A dark part on a light page', '/guide/dark-mode'],
    ],
  ],
  [
    'Text and sizes',
    '/guide/typography',
    [
      ['Fourteen text styles', '/guide/typography'],
      ['Gaps measured from the letters', '/guide/typography#margins'],
      ['Cards that fit their heading', '/guide/cards'],
      ['Larger buttons on touch screens', '/guide/spacing#touch-screens'],
    ],
  ],
  [
    'Styles',
    '/reference/classes',
    [
      ['Five looks for buttons', '/guide/buttons'],
      ['Three looks for fields', '/guide/forms'],
      ['Add to a style, or replace it', '/guide/custom-styles'],
      ['Styles of your own', '/guide/shortcuts#write-your-own'],
    ],
  ],
  [
    'Vue components',
    '/components/',
    [
      ['Forms', '/components/forms'],
      ['Buttons, menus, tabs', '/components/actions'],
      ['Dialogs and messages', '/components/feedback'],
      ['Page layout', '/components/layout'],
      ['Import by name with Vite or Nuxt', '/guide/nuxt'],
    ],
  ],
]
</script>

<template>
  <section class="band">
    <div class="inner">
      <SectionHead title="What else you get." />
      <div class="groups show">
        <div v-for="[title, all, links, note] in GROUPS" :key="title">
          <h3>{{ title }}<small v-if="note">{{ note }}</small></h3>
          <ul>
            <li v-for="[text, href] in links" :key="text">
              <a :href="href">{{ text }}</a>
            </li>
          </ul>
          <p class="links">
            <a :href="all">See all<span class="visually-hidden"> of {{ title }}</span></a>
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.groups {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px 28px;
}
h3 {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;
  padding-bottom: 10px;
  border-bottom: 3px solid var(--vp-c-brand-1);
  font-size: 20px;
  font-weight: 760;
}
small {
  color: var(--accent);
  font-size: 12.5px;
  line-height: 1;
  font-weight: 650;
  letter-spacing: 0;
}
ul {
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}
li {
  margin: 0;
}
li a {
  display: block;
  padding: 4px 0;
  font-size: 15.5px;
  line-height: 1.45;
}
li a:hover {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.links {
  margin: 10px 0 0;
  font-size: 15px;
}
@media (min-width: 960px) {
  .groups {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 639px) {
  .groups {
    column-gap: 20px;
  }
  li a {
    font-size: 14px;
  }
}
</style>
