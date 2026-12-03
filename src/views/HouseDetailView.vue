<script setup>
import { onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import OccupantList from '../components/OccupantList.vue'
import { bedsLabel, capacityOf, fillPercent, genderLabel, occupantCount } from '../lib/format.js'
import { useCampStore } from '../stores/camp.js'

const route = useRoute()
const store = useCampStore()
const house = ref(null)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    house.value = await store.fetchHouse(route.params.id)
    if (!house.value) error.value = 'That house is not on the roster.'
    else document.title = `${house.value.name} · SU Camp`
  } catch (err) {
    house.value = null
    error.value = err.message || 'Could not load this house.'
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(() => route.params.id, load)
</script>

<template>
  <p><RouterLink to="/houses">All houses</RouterLink></p>
  <p v-if="loading" class="muted">Loading house…</p>
  <p v-else-if="error" class="alert" role="alert">{{ error }}</p>
  <article v-else-if="house" class="panel">
    <p class="eyebrow">Occupants</p>
    <div class="house-top">
      <h1>{{ house.name }}</h1>
      <span class="chips">
        <span v-if="house.sample" class="chip">Sample</span>
        <span class="chip">{{ genderLabel(house.gender) }}</span>
      </span>
    </div>
    <p class="muted">{{ bedsLabel(house) }}</p>
    <div
      class="meter"
      :class="{ full: occupantCount(house) >= capacityOf(house) }"
      role="meter"
      :aria-valuenow="occupantCount(house)"
      :aria-valuemin="0"
      :aria-valuemax="capacityOf(house)"
      :aria-label="`${occupantCount(house)} of ${capacityOf(house)} beds filled`"
    >
      <span :style="{ width: `${fillPercent(house)}%` }"></span>
    </div>
    <p>{{ occupantCount(house) }} of {{ capacityOf(house) }} beds filled</p>
    <OccupantList :people="house.occupants" />
  </article>
</template>
