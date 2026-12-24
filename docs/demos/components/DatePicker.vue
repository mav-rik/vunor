<script setup lang="ts">
import { CalendarDate } from '@internationalized/date'
import VuDatePicker from '@vunor/vue/DatePicker'
import { shallowRef } from 'vue'

const arrival = shallowRef(new CalendarDate(2027, 6, 18))
</script>

<template>
  <VuDatePicker
    v-model="arrival"
    class="scope-primary"
    label="Arrival"
    design="filled"
    locale="en-GB"
  />
</template>
