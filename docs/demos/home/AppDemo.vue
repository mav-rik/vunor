<script setup lang="ts">
import { CalendarDate } from '@internationalized/date'
import VuButton from '@vunor/vue/Button'
import VuCard from '@vunor/vue/Card'
import VuCardHeader from '@vunor/vue/CardHeader'
import VuCheckbox from '@vunor/vue/Checkbox'
import VuDatePicker from '@vunor/vue/DatePicker'
import VuDialog from '@vunor/vue/Dialog'
import VuIcon from '@vunor/vue/Icon'
import VuInput from '@vunor/vue/Input'
import VuPopover from '@vunor/vue/Popover'
import VuProgressBar from '@vunor/vue/ProgressBar'
import VuRadioGroup from '@vunor/vue/RadioGroup'
import VuSelect from '@vunor/vue/Select'
import VuSlider from '@vunor/vue/Slider'
import VuTabs from '@vunor/vue/Tabs'
import { computed, ref, shallowRef } from 'vue'

const tab = ref('stay')
const name = ref('')
const cabin = ref('Lake view')
const arrival = shallowRef(new CalendarDate(2027, 6, 18))
const nights = ref([3])
const guests = ref([2])
const board = ref('Breakfast')
const dog = ref(true)
const sauna = ref(false)
const wood = ref(true)
const paying = ref(false)

const RATES: Record<string, number> = { 'Lake view': 95, 'Forest edge': 80, 'Hilltop': 110 }
const total = computed(() => nights.value[0] * RATES[cabin.value] + (dog.value ? 20 : 0))
</script>

<template>
  <div class="scope-neutral layer-2 border rounded-$l overflow-clip">
    <header
      class="scope-primary bg-scope-color-700 text-white current-icon-white flex items-center gap-$s px-$m py-$xs"
    >
      <VuIcon name="i--cabin" class="icon-size-[1.6em]" />
      <strong class="text-h6 mr-auto">Pinewood Cabins</strong>
      <VuPopover align="end" :side-offset="6">
        <VuButton class="c8-filled btn-square btn-round" icon="i--more-vert" aria-label="Menu" />
        <template #content="{ close }">
          <div class="popup-card menu-root p-$xs min-w-14em">
            <button
              v-for="[icon, label] in [
                ['i--calendar', 'My bookings'],
                ['i--config', 'Settings'],
                ['i--close', 'Sign out'],
              ]"
              :key="label"
              type="button"
              class="btn menu-item"
              @click="close()"
            >
              <VuIcon :name="icon" />{{ label }}
            </button>
          </div>
        </template>
      </VuPopover>
    </header>

    <div class="flex flex-wrap items-start gap-$m p-$m">
      <VuCard level="h4" rounded class="scope-primary layer-0 border flex-[1.618_1_20em] min-w-0">
        <VuCardHeader class="mb-$s">Book a stay</VuCardHeader>
        <VuTabs
          v-model="tab"
          indicator
          tab-grow
          tabs-list-class="flex relative border-b mb-$m overflow-x-auto overflow-y-hidden"
          :tabs="[
            { value: 'stay', label: 'Stay' },
            { value: 'guests', label: 'Guests' },
            { value: 'extras', label: 'Extras' },
          ]"
        >
          <template #stay>
            <div class="flex flex-col gap-$m">
              <VuInput v-model="name" label="Your name" design="filled" />
              <VuSelect v-model="cabin" label="Cabin" design="filled" :items="Object.keys(RATES)" />
              <VuDatePicker v-model="arrival" label="Arrival" design="filled" locale="en-GB" />
              <VuSlider v-model="nights" label="Nights" display-value :min="1" :max="14" />
            </div>
          </template>
          <template #guests>
            <div class="flex flex-col gap-$m">
              <VuSlider v-model="guests" label="Guests" display-value :min="1" :max="6" />
              <VuRadioGroup
                v-model="board"
                label="Meals"
                label-visible
                :items="['None', 'Breakfast', 'Dinner']"
              />
            </div>
          </template>
          <template #extras>
            <div class="flex flex-col gap-$m">
              <VuCheckbox v-model="dog" label="Bring a dog" />
              <VuCheckbox v-model="sauna" label="Heat the sauna" />
              <VuCheckbox v-model="wood" label="Wood for the fire" />
            </div>
          </template>
        </VuTabs>
      </VuCard>

      <div class="flex flex-col gap-$m flex-[1_1_15em] min-w-0">
        <VuCard level="h5" rounded class="scope-primary layer-0 border flex flex-col gap-$s">
          <VuCardHeader>Your booking</VuCardHeader>
          <div class="flex items-baseline justify-between">
            <span class="text-callout">{{ nights[0] }} nights, {{ cabin }}</span>
            <strong class="text-h4 text-current-hl">€{{ total }}</strong>
          </div>
          <VuProgressBar :model-value="66" :loading="false" class="h-$xs" />
          <span class="text-caption">Step 2 of 3</span>
          <VuButton
            class="scope-primary c8-filled rounded-base"
            label="Pay"
            @click="paying = true"
          />
          <div class="flex gap-$s">
            <VuButton class="c8-chrome rounded-base flex-1" label="Save" />
            <VuButton class="scope-error c8-flat rounded-base flex-1" label="Cancel" />
          </div>
        </VuCard>
        <div class="scope-good surface-100 rounded-base flex items-center gap-$s p-$s">
          <VuIcon name="i--checkmark" /><span class="text-callout">The cabin is free.</span>
        </div>
        <div class="scope-warn surface-100 rounded-base flex items-center gap-$s p-$s">
          <VuIcon name="i--alert" /><span class="text-callout">Rain on Saturday.</span>
        </div>
      </div>
    </div>

    <VuDialog
      v-model:open="paying"
      title="Pay for your stay?"
      modal
      rounded
      close-button
      class="layer-0 max-w-26em"
      :footer-buttons="[
        { label: 'Cancel', class: 'c8-flat', closeDialog: true },
        { label: 'Pay', class: 'scope-primary c8-filled', closeDialog: true },
      ]"
    >
      <p>
        {{ nights[0] }} nights in “{{ cabin }}” for €{{ total }}. This is a demo: nothing is sent.
      </p>
    </VuDialog>
  </div>
</template>
