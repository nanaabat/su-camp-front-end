<script setup>
import { onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { educationLabel, genderLabel } from '../lib/format.js'
import { useCampStore } from '../stores/camp.js'

const route = useRoute()
const store = useCampStore()
const attendee = ref(null)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    attendee.value = await store.fetchAttendee(route.params.id)
    if (!attendee.value) error.value = 'That registration could not be found.'
    else document.title = `${attendee.value.name} · SU Camp`
  } catch (err) {
    attendee.value = null
    error.value = err.message || 'Could not load this registration.'
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(() => route.params.id, load)

function houseName(house) {
  if (!house) return ''
  return house.name || 'Assigned house'
}

function houseId(house) {
  return house?._id || ''
}
</script>

<template>
  <p><RouterLink to="/houses">All houses</RouterLink></p>
  <p v-if="loading" class="muted">Loading registration…</p>
  <p v-else-if="error" class="alert" role="alert">{{ error }}</p>
  <article v-else class="panel">
    <p class="eyebrow">Registration receipt</p>
    <h1>{{ attendee.name }}</h1>
    <dl class="review">
      <div><dt>Age</dt><dd>{{ attendee.age }}</dd></div>
      <div><dt>Gender</dt><dd>{{ genderLabel(attendee.gender) }}</dd></div>
      <div><dt>Education</dt><dd>{{ educationLabel(attendee.education) }}</dd></div>
      <div><dt>Hobbies</dt><dd>{{ attendee.hobbies?.length ? attendee.hobbies.join(', ') : 'None listed' }}</dd></div>
    </dl>
    <template v-if="houseId(attendee.house)">
      <p class="muted">Assigned to</p>
      <p class="receipt-house">
        <RouterLink :to="`/houses/${houseId(attendee.house)}`">{{ houseName(attendee.house) }}</RouterLink>
      </p>
      <p v-if="attendee.house.gender">{{ genderLabel(attendee.house.gender) }}</p>
      <p v-if="attendee.assignment">
        Match score {{ attendee.assignment.score }}
        · age {{ attendee.assignment.age }}
        · education {{ attendee.assignment.education }}
        · hobbies {{ attendee.assignment.hobbies }}
      </p>
    </template>
    <p v-else class="alert">No house has been assigned yet.</p>
  </article>
</template>
