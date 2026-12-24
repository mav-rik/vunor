<script setup lang="ts">
import {
  DatePickerContent,
  DatePickerArrow,
  DatePickerCalendar,
  DatePickerHeader,
  DatePickerPrev,
  DatePickerHeading,
  DatePickerNext,
  DatePickerGrid,
  DatePickerGridHead,
  DatePickerGridRow,
  DatePickerHeadCell,
  DatePickerGridBody,
  DatePickerCell,
  DatePickerCellTrigger,
} from 'reka-ui'

import VuButton from '../Button/Button.vue'
import VuCard from '../Card/Card.vue'
import { useForwardToRoot } from '../forward-root'

import type { TVueCssClass } from '@vunor/vue/utils'
import type { DatePickerContentEmits, DatePickerContentProps } from 'reka-ui'

// Fallthrough attrs are bound explicitly to the card (DatePickerContent is as-child).
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<
    Omit<DatePickerContentProps, 'as' | 'asChild'> & {
      popupRounded?: boolean
      popupClass?: TVueCssClass
    }
  >(),
  {
    // forwarded booleans: absent stays undefined (see forward-root.ts)
    forceMount: undefined,
    sideFlip: undefined,
    alignFlip: undefined,
    avoidCollisions: undefined,
    hideShiftedArrow: undefined,
    hideWhenDetached: undefined,
    disableUpdateOnLayoutShift: undefined,
    prioritizePosition: undefined,
    disableOutsidePointerEvents: undefined,
  }
)
const emit = defineEmits<DatePickerContentEmits>()

// DatePickerContent props/emits declared on this component (side, align, escapeKeyDown, ...)
const contentProps = useForwardToRoot(DatePickerContent, props, emit, ['as', 'asChild'])
</script>
<template>
  <DatePickerContent v-bind="contentProps" as-child>
    <VuCard
      level="body"
      class="date-picker-root"
      v-bind="$attrs"
      :rounded="popupRounded"
      :class="popupClass"
    >
      <DatePickerArrow class="fill-current-bg" />
      <DatePickerCalendar v-slot="{ weekDays, grid }">
        <DatePickerHeader class="calendar-header">
          <DatePickerPrev as-child>
            <VuButton class="c8-flat btn-square" icon="i--chevron-left" />
          </DatePickerPrev>

          <DatePickerHeading />

          <DatePickerNext as-child>
            <VuButton class="c8-flat btn-square" icon="i--chevron-right" />
          </DatePickerNext>
        </DatePickerHeader>

        <div class="calendar-month-grid">
          <DatePickerGrid v-for="month in grid" :key="month.value.toString()" class="select-none">
            <DatePickerGridHead>
              <DatePickerGridRow class="calendar-grid-row">
                <DatePickerHeadCell v-for="day in weekDays" :key="day" class="fw-$bold">
                  {{ day }}
                </DatePickerHeadCell>
              </DatePickerGridRow>
            </DatePickerGridHead>
            <DatePickerGridBody>
              <DatePickerGridRow
                v-for="(weekDates, index) in month.rows"
                :key="`weekDate-${index}`"
                class="calendar-grid-row"
              >
                <DatePickerCell
                  v-for="weekDate in weekDates"
                  :key="weekDate.toString()"
                  :date="weekDate"
                  class="relative text-center"
                >
                  <DatePickerCellTrigger
                    :day="weekDate"
                    :month="month.value"
                    class="calendar-cell"
                  />
                </DatePickerCell>
              </DatePickerGridRow>
            </DatePickerGridBody>
          </DatePickerGrid>
        </div>
      </DatePickerCalendar>
    </VuCard>
  </DatePickerContent>
</template>
