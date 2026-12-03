<script setup>
import { reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { educationLabel, genderLabel } from '../lib/format.js'
import { EDUCATION, normalizeHobbies, validateAttendee } from '../lib/validate.js'
import { useCampStore } from '../stores/camp.js'

const store = useCampStore()
const step = ref('details')
const submitting = ref(false)
const error = ref('')
const errors = ref({})
const draft = ref(null)
const result = ref(null)
const hobbyDraft = ref('')
const form = reactive({
  name: '',
  age: '',
  gender: '',
  education: '',
  hobbies: []
})

function addHobby() {
  form.hobbies = normalizeHobbies([...form.hobbies, hobbyDraft.value])
  hobbyDraft.value = ''
}

function removeHobby(hobby) {
  form.hobbies = form.hobbies.filter(item => item !== hobby)
}

function goReview() {
  const check = validateAttendee({
    ...form,
    age: form.age === '' ? form.age : Number(form.age),
    hobbies: normalizeHobbies([...form.hobbies, hobbyDraft.value])
  })
  errors.value = check.errors
  if (!check.ok) return
  form.hobbies = check.value.hobbies
  hobbyDraft.value = ''
  draft.value = check.value
  error.value = ''
  step.value = 'review'
}

async function submit() {
  submitting.value = true
  error.value = ''
  try {
    result.value = await store.signup(draft.value)
    step.value = 'done'
  } catch (err) {
    error.value = err.message || 'Could not complete registration.'
  } finally {
    submitting.value = false
  }
}

function reset() {
  form.name = ''
  form.age = ''
  form.gender = ''
  form.education = ''
  form.hobbies = []
  draft.value = null
  result.value = null
  error.value = ''
  errors.value = {}
  step.value = 'details'
}
</script>

<template>
  <p class="eyebrow">Attendee signup</p>
  <h1>Register for camp</h1>

  <form v-if="step === 'details'" class="panel" @submit.prevent="goReview">
    <p class="steps">Step 1 of 2 — Your details</p>
    <div class="form-grid">
      <label class="field span-2">
        <span>Name</span>
        <input v-model="form.name" type="text" autocomplete="name" :aria-invalid="Boolean(errors.name)" />
        <p v-if="errors.name" class="field-error">{{ errors.name }}</p>
      </label>
      <label class="field">
        <span>Age</span>
        <input v-model="form.age" type="number" min="1" max="120" inputmode="numeric" :aria-invalid="Boolean(errors.age)" />
        <p v-if="errors.age" class="field-error">{{ errors.age }}</p>
      </label>
      <fieldset class="field">
        <legend>Gender</legend>
        <div class="choice-row">
          <label class="choice" :class="{ selected: form.gender === 'f' }">
            <input v-model="form.gender" type="radio" value="f" name="signup-gender" />
            Female
          </label>
          <label class="choice" :class="{ selected: form.gender === 'm' }">
            <input v-model="form.gender" type="radio" value="m" name="signup-gender" />
            Male
          </label>
        </div>
        <p v-if="errors.gender" class="field-error">{{ errors.gender }}</p>
      </fieldset>
      <label class="field span-2">
        <span>Education</span>
        <select v-model="form.education" :aria-invalid="Boolean(errors.education)">
          <option value="">Choose a level</option>
          <option v-for="item in EDUCATION" :key="item.value" :value="item.value">{{ item.label }}</option>
        </select>
        <p v-if="errors.education" class="field-error">{{ errors.education }}</p>
      </label>
      <div class="field span-2">
        <span>Hobbies</span>
        <div class="actions">
          <span v-for="hobby in form.hobbies" :key="hobby" class="chip">
            {{ hobby }}
            <button type="button" :aria-label="`Remove ${hobby}`" @click="removeHobby(hobby)">×</button>
          </span>
        </div>
        <input
          v-model="hobbyDraft"
          type="text"
          placeholder="Add a hobby and press Enter"
          @keydown.enter.prevent="addHobby"
        />
        <p class="help">Optional. Press Enter to add each one.</p>
      </div>
    </div>
    <div class="actions" style="margin-top: 1rem">
      <button class="btn" type="submit">Review registration</button>
    </div>
  </form>

  <section v-else-if="step === 'review'" class="panel">
    <p class="steps">Step 2 of 2 — Check this, then send it</p>
    <h2>{{ draft.name }}</h2>
    <dl class="review">
      <div><dt>Age</dt><dd>{{ draft.age }}</dd></div>
      <div><dt>Gender</dt><dd>{{ genderLabel(draft.gender) }}</dd></div>
      <div><dt>Education</dt><dd>{{ educationLabel(draft.education) }}</dd></div>
      <div><dt>Hobbies</dt><dd>{{ draft.hobbies.length ? draft.hobbies.join(', ') : 'None listed' }}</dd></div>
    </dl>
    <p class="note">
      {{ store.demo
        ? 'Demo mode places you on this device: same gender, an open bed, then the best age, schooling, and hobby match.'
        : 'The camp API places you with your gender if a house has a bed, then scores age, schooling, and hobbies.' }}
    </p>
    <p v-if="error" class="alert" role="alert">{{ error }}</p>
    <div class="actions">
      <button class="btn secondary" type="button" :disabled="submitting" @click="step = 'details'">Back</button>
      <button class="btn" type="button" :disabled="submitting" @click="submit">
        {{ submitting ? 'Sending…' : 'Submit registration' }}
      </button>
    </div>
  </section>

  <section v-else class="panel" aria-live="polite">
    <p class="eyebrow">Registration receipt</p>
    <h1>{{ result.attendee.name }}</h1>
    <template v-if="result.house">
      <p class="muted">Assigned to</p>
      <p class="receipt-house">
        <RouterLink :to="`/houses/${result.house._id}`">{{ result.house.name }}</RouterLink>
      </p>
      <p>{{ genderLabel(result.house.gender) }}</p>
      <p v-if="result.attendee.assignment">
        Match score {{ result.attendee.assignment.score }}
        · age {{ result.attendee.assignment.age }}
        · education {{ result.attendee.assignment.education }}
        · hobbies {{ result.attendee.assignment.hobbies }}
      </p>
      <p class="muted">A higher score is a closer age, the same schooling, and more shared hobbies. An empty house scores 50.</p>
    </template>
    <p v-else class="alert" role="alert">The signup did not include a house.</p>
    <div class="actions">
      <RouterLink class="btn" :to="`/attendees/${result.attendee._id}`">Open a page you can save</RouterLink>
      <button class="btn secondary" type="button" @click="reset">Register someone else</button>
    </div>
  </section>
</template>
