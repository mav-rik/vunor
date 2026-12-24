<script setup lang="ts">
import { computed } from 'vue'

import meta from '../../components/props.json'
import { describe, isField, listed } from './prop-texts'

import type { PropMeta } from './prop-texts'

/** The props, events and slots of a component, from the source of @vunor/vue. */
const { name } = defineProps<{ name: keyof typeof meta }>()

const component = computed(() => meta[name])
const props = computed<PropMeta[]>(() => listed(name, component.value.props))
const kebab = (text: string) => text.replaceAll(/[A-Z]/g, c => `-${c.toLowerCase()}`)
</script>

<template>
  <details class="details custom-block">
    <summary>Props, events and slots of {{ name }}</summary>
    <p v-if="isField(name)">
      Besides these, it takes the <a href="#input">props of Input</a>, such as <code>label</code>,
      <code>design</code> and <code>error</code>.
    </p>
    <table v-if="props.length > 0" tabindex="0">
      <thead>
        <tr>
          <th>Prop</th>
          <th>Type</th>
          <th>Default</th>
          <th>What it does</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="prop in props" :key="prop.name">
          <td>
            <code>{{ kebab(prop.name) }}</code><template v-if="prop.required"> (required)</template>
          </td>
          <td>
            <code>{{ prop.type }}</code>
          </td>
          <td>
            <code v-if="prop.default">{{ prop.default }}</code>
          </td>
          <td>{{ describe(name, prop) }}</td>
        </tr>
      </tbody>
    </table>
    <p v-if="component.events.length > 0">
      Events:
      <template v-for="(event, i) in component.events" :key="event"
        >{{ i ? ', ' : '' }}<code>{{ event }}</code></template
      >.
    </p>
    <p v-if="component.slots.length > 0">
      Slots:
      <template v-for="(slot, i) in component.slots" :key="slot"
        >{{ i ? ', ' : '' }}<code>{{ slot }}</code></template
      >.
    </p>
    <p v-if="component.passed.length > 0">
      Passed on to Reka UI:
      <template v-for="(prop, i) in component.passed" :key="prop"
        >{{ i ? ', ' : '' }}<code>{{ kebab(prop) }}</code></template
      >.
    </p>
  </details>
</template>
