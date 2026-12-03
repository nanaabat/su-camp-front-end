<script setup>
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import HouseCard from '../components/HouseCard.vue'
import { useCampStore } from '../stores/camp.js'

const store = useCampStore()
const preview = computed(() => store.houses.slice(0, 4))
const newHouseTo = computed(() => store.isAdmin
  ? { path: '/admin', query: { create: '1' } }
  : { name: 'login', query: { next: '/admin?create=1' } })

onMounted(() => {
  store.loadHouses()
})
</script>

<template>
  <section class="hero">
    <div>
      <p class="eyebrow">Camp housing</p>
      <h1 class="display">Where campers <em>sleep</em> tonight.</h1>
      <p class="lede">
        Attendees sign up once. The desk keeps them with their gender, in a house that still has a bed, preferring a similar age, the same schooling, and shared hobbies.
      </p>
      <div class="actions">
        <RouterLink class="btn" to="/signup">Sign up for camp</RouterLink>
        <RouterLink class="btn secondary" to="/houses">Browse houses</RouterLink>
        <RouterLink class="btn secondary" :to="newHouseTo">New house</RouterLink>
      </div>
    </div>
    <aside class="rules">
      <p class="eyebrow on-dark">Assignment rules</p>
      <ol>
        <li><strong>Gender.</strong> Every house holds one gender. Mixed houses are not used.</li>
        <li><strong>An open bed.</strong> A full house is never chosen.</li>
        <li><strong>Fit.</strong> Age counts most, then schooling, then shared hobbies. An empty house is a neutral match.</li>
      </ol>
      <p class="rules-note">
        {{ store.demo
          ? 'Demo mode applies these rules on this device. The roster is sample data.'
          : 'The camp API assigns the house when someone signs up.' }}
      </p>
    </aside>
  </section>

  <p v-if="store.loading" class="muted">Loading the roster…</p>
  <p v-else-if="store.error" class="alert" role="alert">{{ store.error }}</p>

  <section v-else class="stats" aria-label="Roster summary">
    <article class="stat"><b>{{ store.stats.houses }}</b><span>Houses</span></article>
    <article class="stat"><b>{{ store.stats.beds }}</b><span>Beds</span></article>
    <article class="stat"><b>{{ store.stats.filled }}</b><span>Filled</span></article>
    <article class="stat"><b>{{ store.stats.open }}</b><span>Open</span></article>
  </section>

  <div class="section-head">
    <h2>Tonight’s board</h2>
    <RouterLink to="/houses">All houses</RouterLink>
  </div>
  <div class="house-grid">
    <HouseCard v-for="house in preview" :key="house._id" :house="house" />
  </div>
</template>
