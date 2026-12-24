<script setup lang="ts">
import { CalendarDate } from '@internationalized/date'
import { useAppToasts } from '@vunor/vue'
import VuAppToasts from '@vunor/vue/AppToasts'
import VuButton from '@vunor/vue/Button'
import VuCalendar from '@vunor/vue/Calendar'
import VuCheckbox from '@vunor/vue/Checkbox'
import VuCombobox from '@vunor/vue/Combobox'
import VuInput from '@vunor/vue/Input'
import VuPagination from '@vunor/vue/Pagination'
import VuProgressBar from '@vunor/vue/ProgressBar'
import VuRadioGroup from '@vunor/vue/RadioGroup'
import VuSlider from '@vunor/vue/Slider'
import { ref, shallowRef } from 'vue'

const { create } = useAppToasts()

const date = shallowRef(new CalendarDate(2027, 6, 18))
const fruits = ref(['Apple', 'Cherry'])
const page = ref(3)
const range = ref([25, 70])
const size = ref('Medium')
const news = ref(true)
const all = ref<boolean | 'indeterminate'>('indeterminate')
const note = ref('')
const TILE = 'layer-0 border rounded-$l p-$m min-w-0 flex flex-col gap-$m'
</script>

<template>
  <!-- layer-0 border rounded-$l p-$m min-w-0 flex flex-col gap-$m -->
  <div class="scope-primary grid gap-$m md:grid-cols-2 lg:grid-cols-3 items-stretch">
    <div :class="TILE"><VuCalendar v-model="date" locale="en-GB" class="mx-auto" /></div>
    <div :class="TILE">
      <VuCombobox
        v-model="fruits"
        label="Fruit"
        design="filled"
        multiple
        checkbox-items
        :items="['Apple', 'Banana', 'Cherry', 'Mango', 'Orange', 'Pear']"
      />
      <VuInput
        v-model="note"
        label="Note"
        design="filled"
        type="textarea"
        :rows="3"
        :maxlength="80"
      />
      <VuButton
        class="c8-chrome rounded-base"
        label="Show a message"
        @click="create({ title: 'Saved', message: 'Your changes are saved.' })"
      />
    </div>
    <div :class="TILE">
      <VuRadioGroup
        v-model="size"
        label="Size"
        label-visible
        :items="['Small', 'Medium', 'Large']"
      />
      <VuCheckbox v-model="all" label="Select all" />
      <VuCheckbox v-model="news" label="Send me news" />
      <VuSlider v-model="range" label="Price" display-value :thumbs="2" />
    </div>
    <div :class="TILE" class="md:col-span-2 lg:col-span-3">
      <div class="flex flex-wrap items-center justify-between gap-$m">
        <VuPagination v-model="page" class="overflow-x-auto max-w-full" :total="50" />
        <VuProgressBar :model-value="62" class="h-$xs flex-[1_1_12em]" />
        <VuButton class="c8-filled rounded-base" label="Saving" loading />
      </div>
    </div>
    <VuAppToasts />
  </div>
</template>
