<script setup lang="ts" generic="T extends TSelectItem, M extends boolean = false">
import {
  SelectRoot,
  SelectTrigger,
  SelectPortal,
  SelectContent,
  SelectScrollUpButton,
  SelectScrollDownButton,
  SelectViewport,
  SelectSeparator,
  SelectLabel,
  SelectGroup,
  SelectItem,
  SelectItemText,
  SelectValue,
} from 'reka-ui'
import { computed } from 'vue'

import {
  claimToggle,
  unsetBoolean,
  useForwardToRoot,
  useModelState,
  useRootBinding,
} from '../forward-root'
import VuIcon from '../Icon/Icon.vue'

import type { TSelectBaseProps, TSelectItem, TSelectModel } from './types'

// SelectRoot renders no element of its own: fallthrough attrs go to the default
// trigger (a custom default slot receives the trigger role instead).
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TSelectBaseProps<T, M>>(), {
  // forwarded booleans: absent stays undefined (see forward-root.ts)
  defaultOpen: undefined,
  multiple: undefined,
  disabled: undefined,
  required: undefined,
})

const open = defineModel<boolean>('open', { default: unsetBoolean })
const modelValue = defineModel<TSelectModel<M>>()

// SelectRoot props (name, by, dir, multiple, ...) declared on this component
const rootProps = useForwardToRoot(SelectRoot, props, undefined, ['modelValue', 'open'])
// what the slot and openPopup() see: equals SelectRoot's state (also when uncontrolled)
const isOpen = useModelState(open, SelectRoot, 'defaultOpen', props)
const value = useModelState(modelValue, SelectRoot, 'defaultValue', props)
const rootOpen = useRootBinding(open, isOpen)

const groups = computed(() => {
  if (Array.isArray(props.items)) {
    return [
      {
        grp: '',
        items: props.items.map(item =>
          typeof item === 'string' ? ({ value: item, label: item } as T) : item
        ),
      },
    ]
  } else {
    const r: Array<{ grp: string; items: T[] }> = []
    for (const [key, val] of Object.entries(props.items)) {
      r.push({
        grp: key,
        items: val.map(item =>
          typeof item === 'string' ? ({ value: item, label: item } as T) : item
        ),
      })
    }
    return r
  }
})

const flatItems = computed(() => {
  const r = new Map<string | null | undefined, T>()
  for (const grp of groups.value) {
    for (const item of grp.items) {
      r.set(item.value, item)
    }
  }
  return r
})

function isItemDisabled(val: string | null | undefined) {
  return props.disabledValues?.includes(val)
}

function openPopup(event?: Event) {
  if (claimToggle(event) && !props.disabled) {
    isOpen.value = !isOpen.value
  }
}

const displayItem = computed<T | undefined>(() => {
  const current = value.value
  if (!Array.isArray(current)) {
    return flatItems.value.get(current)
  }
  if (current.length === 0) {
    return undefined
  }
  const label = current.map(v => flatItems.value.get(v)?.label ?? v).join(', ')
  return { value: current.join(', '), label } as T
})

function getSearchValue(item: T) {
  return item.search || item.label?.replace(/[^\p{L}\p{N}\p{P}\p{M}\p{Zs}]/gu, '').trim()
}
</script>

<template>
  <SelectRoot
    v-bind="rootProps"
    v-model="modelValue"
    :open="rootOpen"
    @update:open="(value: boolean) => (open = value)"
  >
    <slot
      :displayItem="displayItem"
      :value="value"
      :openPopup
      :open="isOpen"
      :icon="'i--chevron-down'"
    >
      <SelectTrigger v-bind="$attrs" :class>
        <VuIcon
          v-if="!!displayItem?.icon"
          :name="displayItem.icon"
          class="inline-block vertical-middle mr-$xs"
          style="color: currentColor"
        />
        <SelectValue :placeholder :class="valueClass">
          {{ displayItem?.label }}
        </SelectValue>
        <VuIcon name="i--chevron-down" :class="iconClass" />
      </SelectTrigger>
    </slot>

    <SelectPortal>
      <SelectContent
        class="select-content group"
        :style="{
          'min-width': 'var(--reka-popper-anchor-width)',
          'max-height': popupPosition === 'popper' ? 'var(--reka-popper-available-height)' : '',
          'overflow': popupPosition === 'popper' ? 'auto' : '',
        }"
        :data-design="popupRound ? 'round' : undefined"
        :class="popupClass"
        :position="popupPosition"
        :side
        :side-offset
        :sticky
        :update-position-strategy
      >
        <SelectScrollUpButton class="select-scroll-btn">
          <VuIcon name="i--chevron-up" class="size-1em" />
        </SelectScrollUpButton>

        <SelectViewport>
          <template v-for="(g, grpIndex) of groups" :key="grpIndex">
            <SelectSeparator v-if="grpIndex > 0" class="select-separator" />
            <SelectLabel class="select-grp-label" v-if="!!g.grp">
              <slot name="group" v-bind="g">
                <span>{{ g.grp }}</span>
              </slot>
            </SelectLabel>
            <SelectGroup>
              <SelectItem
                v-for="(item, index) in g.items"
                :key="index"
                class="select-item relative"
                :value="String(item.value)"
                :disabled="disabled || item.disabled || isItemDisabled(item.value)"
                :aria-disabled="disabled || item.disabled || isItemDisabled(item.value)"
              >
                <SelectItemText class="absolute">
                  <span class="hidden">
                    {{ getSearchValue(item) }}
                  </span>
                </SelectItemText>
                <span>
                  <slot name="item" v-bind="item">
                    <VuIcon
                      v-if="!!item.icon"
                      :name="item.icon"
                      class="inline-block vertical-middle mr-$xs"
                      style="color: currentColor"
                    />
                    {{ item.label }}
                  </slot>
                </span>
              </SelectItem>
            </SelectGroup>
          </template>
        </SelectViewport>

        <SelectScrollDownButton class="select-scroll-btn">
          <VuIcon name="i--chevron-down" class="size-1em" />
        </SelectScrollDownButton>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
