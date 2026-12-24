<script setup lang="ts">
import VuButton from '@vunor/vue/Button'
import VuCheckbox from '@vunor/vue/Checkbox'
import VuInput from '@vunor/vue/Input'
import VuSelect from '@vunor/vue/Select'
import { computed, reactive, ref } from 'vue'

const form = reactive({ name: '', role: 'Writer', terms: false })
const sent = ref(false)
const error = computed(() => (sent.value && !form.name ? 'Please enter a name.' : undefined))
</script>

<template>
  <form class="scope-primary flex flex-col gap-$m" @submit.prevent="sent = true">
    <VuInput v-model="form.name" label="Name" design="filled" :error />
    <VuSelect v-model="form.role" label="Role" design="filled" :items="['Reader', 'Writer']" />
    <VuCheckbox v-model="form.terms" label="I agree to the terms" />
    <VuButton type="submit" class="c8-filled self-start" label="Create account" />
  </form>
</template>
