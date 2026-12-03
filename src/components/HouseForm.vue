<script setup>
import { reactive, ref, watch } from 'vue'
import { genderKey } from '../lib/format.js'
import { validateHouse } from '../lib/validate.js'

const props = defineProps({
  initial: { type: Object, default: null },
  error: { type: String, default: '' },
  submitting: { type: Boolean, default: false },
  submitLabel: { type: String, default: 'Save house' }
})

const emit = defineEmits(['submit'])
const errors = ref({})
const form = reactive({
  name: '',
  gender: 'f',
  max_capacity: 8
})

function load(house) {
  form.name = house?.name || ''
  form.gender = genderKey(house?.gender) || 'f'
  form.max_capacity = house?.max_capacity || 8
  errors.value = {}
}

watch(() => props.initial, load, { immediate: true })

function submit() {
  const check = validateHouse({ ...form })
  errors.value = check.errors
  if (!check.ok) return
  emit('submit', check.value)
}
</script>

<template>
  <form @submit.prevent="submit">
    <p class="help">A house holds one gender. Campers are placed here when a bed is open. Age, education, and shared hobbies decide which open house fits best.</p>
    <div class="form-grid">
      <label class="field span-2">
        <span>Name</span>
        <input v-model="form.name" type="text" autocomplete="off" :aria-invalid="Boolean(errors.name)" />
        <p v-if="errors.name" class="field-error">{{ errors.name }}</p>
      </label>
      <fieldset class="field">
        <legend>Gender</legend>
        <div class="choice-row">
          <label class="choice" :class="{ selected: form.gender === 'f' }">
            <input v-model="form.gender" type="radio" value="f" />
            Female
          </label>
          <label class="choice" :class="{ selected: form.gender === 'm' }">
            <input v-model="form.gender" type="radio" value="m" />
            Male
          </label>
        </div>
        <p v-if="errors.gender" class="field-error">{{ errors.gender }}</p>
      </fieldset>
      <label class="field">
        <span>Beds</span>
        <input v-model.number="form.max_capacity" type="number" min="1" max="500" />
        <p v-if="errors.max_capacity" class="field-error">{{ errors.max_capacity }}</p>
      </label>
    </div>
    <p v-if="error" class="alert" role="alert">{{ error }}</p>
    <div class="actions" style="margin-top: 1rem">
      <button class="btn" type="submit" :disabled="submitting">{{ submitting ? 'Saving…' : submitLabel }}</button>
    </div>
  </form>
</template>
