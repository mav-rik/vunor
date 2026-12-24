<script setup lang="ts">
import VuPagination from '@vunor/vue/Pagination'
import { ref } from 'vue'

const page = ref(2)
</script>

<template>
  <VuPagination v-model="page" class="scope-primary" :total="80" :items-per-page="20" />
</template>
