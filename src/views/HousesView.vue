<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import HouseCard from '../components/HouseCard.vue'
import { genderKey, openBeds } from '../lib/format.js'
import { useCampStore } from '../stores/camp.js'

const store = useCampStore()
const query = ref('')
const gender = ref('')
const openOnly = ref(false)
const newHouseTo = computed(() => store.isAdmin
  ? { path: '/admin', query: { create: '1' } }
  : { name: 'login', query: { next: '/admin?create=1' } })

const filtered = computed(() => store.houses.filter(house => {
  if (gender.value && genderKey(house.gender) !== gender.value) return false
  if (openOnly.value && openBeds(house) <= 0) return false
  if (query.value && !house.name.toLowerCase().includes(query.value.trim().toLowerCase())) return false
  return true
}))

onMounted(() => {
  if (!store.houses.length) store.loadHouses()
})
</script>

<template>
  <p class="eyebrow">Directory</p>
  <div class="section-head">
    <h1>Houses</h1>
    <RouterLink class="btn" :to="newHouseTo">New house</RouterLink>
  </div>
  <div class="filters">
    <input v-model="query" class="search" type="search" placeholder="Search by name" aria-label="Search houses" />
    <label class="choice" :class="{ selected: gender === '' }">
      <input v-model="gender" type="radio" value="" name="house-gender" />
      All
    </label>
    <label class="choice" :class="{ selected: gender === 'f' }">
      <input v-model="gender" type="radio" value="f" name="house-gender" />
      Female
    </label>
    <label class="choice" :class="{ selected: gender === 'm' }">
      <input v-model="gender" type="radio" value="m" name="house-gender" />
      Male
    </label>
    <label class="choice" :class="{ selected: openOnly }">
      <input v-model="openOnly" type="checkbox" />
      Open beds
    </label>
  </div>
  <p v-if="store.loading" class="muted">Loading houses…</p>
  <p v-else-if="store.error" class="alert" role="alert">{{ store.error }}</p>
  <p v-else class="muted">Showing {{ filtered.length }} of {{ store.houses.length }}</p>
  <div class="house-grid">
    <HouseCard v-for="house in filtered" :key="house._id" :house="house" />
  </div>
  <p v-if="!store.loading && !filtered.length" class="muted">No houses match that filter.</p>
</template>
