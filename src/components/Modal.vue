<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
  title: { type: String, required: true }
})

const emit = defineEmits(['close'])
const dialog = ref(null)
const titleId = `dialog-${Math.random().toString(36).slice(2, 8)}`

function onKey(event) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => {
  document.body.style.overflow = 'hidden'
  document.addEventListener('keydown', onKey)
  dialog.value?.querySelector('input[type="text"], input[type="number"], input[type="password"], select, textarea')?.focus()
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div class="modal-back" @click.self="emit('close')">
    <div
      ref="dialog"
      class="modal"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
    >
      <div class="modal-head">
        <h2 :id="titleId">{{ title }}</h2>
        <button class="icon-btn" type="button" aria-label="Close" @click="emit('close')">×</button>
      </div>
      <slot />
    </div>
  </div>
</template>
