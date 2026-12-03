<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import HouseCard from '../components/HouseCard.vue'
import HouseForm from '../components/HouseForm.vue'
import Modal from '../components/Modal.vue'
import { educationLabel, genderLabel } from '../lib/format.js'
import { useCampStore } from '../stores/camp.js'

const store = useCampStore()
const route = useRoute()
const router = useRouter()
const formOpen = ref(false)
const editing = ref(null)
const formError = ref('')
const saving = ref(false)
const pendingDelete = ref(null)
const removeError = ref('')
const removing = ref(false)
const notice = ref('')
const problem = ref('')
const query = ref('')

const waiting = computed(() => store.attendees.filter(attendee => !attendee.house))
const placed = computed(() => store.attendees.filter(attendee => {
  if (!attendee.house) return false
  if (!query.value.trim()) return true
  const haystack = `${attendee.name} ${attendee.house.name || ''}`.toLowerCase()
  return haystack.includes(query.value.trim().toLowerCase())
}))

const formTitle = computed(() => editing.value ? `Edit ${editing.value.name}` : 'New house')

function officeExpired(error) {
  if (error?.status !== 401) return false
  router.push({ name: 'login', query: { next: '/admin?create=1', reason: 'expired' } })
  return true
}

onMounted(async () => {
  await store.loadHouses()
  try {
    await store.loadAttendees()
  } catch (error) {
    if (!officeExpired(error)) notice.value = error.message
  }
  if (route.query.create === '1') openCreate()
})

watch(() => route.query.create, value => {
  if (value === '1') openCreate()
})

function openCreate() {
  editing.value = null
  formError.value = ''
  formOpen.value = true
}

function openEdit(house) {
  editing.value = house
  formError.value = ''
  formOpen.value = true
}

async function save(value) {
  saving.value = true
  formError.value = ''
  const wasEdit = Boolean(editing.value)
  try {
    if (wasEdit) await store.updateHouse(editing.value._id, value)
    else await store.createHouse(value)
    formOpen.value = false
    await store.loadAttendees()
    problem.value = ''
    notice.value = wasEdit ? `Updated ${value.name}.` : `Created ${value.name}.`
  } catch (error) {
    if (officeExpired(error)) return
    formError.value = error.message || 'Could not save that house.'
  } finally {
    saving.value = false
  }
}

async function remove() {
  removing.value = true
  removeError.value = ''
  try {
    const name = pendingDelete.value.name
    await store.deleteHouse(pendingDelete.value._id)
    pendingDelete.value = null
    problem.value = ''
    notice.value = `Removed ${name}.`
  } catch (error) {
    if (officeExpired(error)) return
    removeError.value = error.message === 'house still has occupants'
      ? 'This house still has occupants, so it cannot be removed.'
      : (error.message || 'Could not remove that house.')
  } finally {
    removing.value = false
  }
}

async function reassign(attendee) {
  notice.value = ''
  problem.value = ''
  try {
    await store.reassignAttendee(attendee._id)
    notice.value = `Placed ${attendee.name} again using the camp rules.`
  } catch (error) {
    if (officeExpired(error)) return
    problem.value = error.message || 'Could not place that camper again.'
  }
}
</script>

<template>
  <p class="eyebrow">Camp office</p>
  <div class="section-head">
    <h1>Houses and occupants</h1>
    <button class="btn" type="button" @click="openCreate">New house</button>
  </div>
  <p v-if="store.demo" class="note">You are changing the sample roster in this browser. A live API would require the office token on these edits.</p>
  <p v-else class="note">House and roster changes are sent with your office token.</p>
  <p v-if="notice" class="ok" role="status">{{ notice }}</p>
  <p v-if="problem" class="alert" role="alert">{{ problem }}</p>
  <p v-if="store.error" class="alert" role="alert">{{ store.error }}</p>

  <div class="house-grid">
    <HouseCard v-for="house in store.houses" :key="house._id" :house="house">
      <div class="row-actions">
        <button class="btn small secondary" type="button" @click="openEdit(house)">Edit</button>
        <button class="btn small danger" type="button" @click="pendingDelete = house; removeError = ''">Remove</button>
      </div>
    </HouseCard>
  </div>

  <section class="panel" style="margin-top: 1.2rem">
    <div class="section-head">
      <h2>Waiting for a house</h2>
    </div>
    <p v-if="!waiting.length" class="muted">Everyone on the roster has a house. Signup does not keep someone when no bed is free.</p>
    <ul v-else class="split-list">
      <li v-for="attendee in waiting" :key="attendee._id">
        <strong>{{ attendee.name }}</strong>
        · {{ genderLabel(attendee.gender) }}, age {{ attendee.age }}, {{ educationLabel(attendee.education) }}
      </li>
    </ul>
  </section>

  <section class="panel">
    <div class="section-head">
      <h2>In a house</h2>
      <input v-model="query" class="search" type="search" placeholder="Search campers" aria-label="Search campers" />
    </div>
    <table v-if="placed.length" class="people">
      <thead>
        <tr>
          <th>Name</th>
          <th>Gender</th>
          <th>Age</th>
          <th>Education</th>
          <th>House</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="attendee in placed" :key="attendee._id">
          <td data-label="Name">{{ attendee.name }}</td>
          <td data-label="Gender">{{ genderLabel(attendee.gender) }}</td>
          <td data-label="Age">{{ attendee.age }}</td>
          <td data-label="Education">{{ educationLabel(attendee.education) }}</td>
          <td data-label="House">
            {{ attendee.house?.name || 'Assigned' }}
            <button class="btn small secondary" type="button" @click="reassign(attendee)">Reassign</button>
          </td>
        </tr>
      </tbody>
    </table>
    <p v-else class="muted">No placed campers match that search.</p>
  </section>

  <Modal v-if="formOpen" :title="formTitle" @close="formOpen = false">
    <HouseForm
      :initial="editing"
      :error="formError"
      :submitting="saving"
      :submit-label="editing ? 'Save changes' : 'Create house'"
      @submit="save"
    />
  </Modal>

  <Modal v-if="pendingDelete" title="Remove this house?" @close="pendingDelete = null">
    <p>{{ pendingDelete.name }} can be removed only when it is empty. A house that still has campers stays on the roster.</p>
    <p v-if="removeError" class="alert" role="alert">{{ removeError }}</p>
    <div class="actions">
      <button class="btn secondary" type="button" @click="pendingDelete = null">Keep it</button>
      <button class="btn danger" type="button" :disabled="removing" @click="remove">
        {{ removing ? 'Removing…' : 'Remove house' }}
      </button>
    </div>
  </Modal>
</template>
