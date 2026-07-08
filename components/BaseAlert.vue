<template>
  <div v-if="message" class="alert" :class="alertClass" role="alert">
    {{ message }}
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  message: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'success',
  },
})

const alertClass = computed(() => {
  return props.type === 'error' ? 'alert-danger' : 'alert-success'
})
</script>
