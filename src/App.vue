<script setup>
import { computed } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import DemoBanner from './components/DemoBanner.vue'
import { useCampStore } from './stores/camp.js'

const store = useCampStore()
const demo = computed(() => store.demo)
</script>

<template>
  <div>
    <a class="skip" href="#main">Skip to content</a>
    <div class="sticky-head">
      <AppHeader />
      <DemoBanner v-if="demo" />
    </div>
    <main id="main" class="page">
      <RouterView />
    </main>
    <footer class="site-footer">
      <p>SU Camp housing desk. A house must match gender and have an open bed. Age, education, and hobbies pick among those houses.</p>
    </footer>
  </div>
</template>
