<script setup lang="ts">
import { CalendarDate } from '@internationalized/date'
import VuCalendar from '@vunor/vue/Calendar'
import { shallowRef } from 'vue'

const day = shallowRef(new CalendarDate(2027, 6, 18))
</script>

<template>
  <VuCalendar v-model="day" class="scope-primary" locale="en-GB" />
</template>
