<script setup>
import { useCampStore } from '../stores/camp.js'

const store = useCampStore()

function restore() {
  store.resetDemo()
  window.location.reload()
}
</script>

<template>
  <div class="demo-banner" role="note">
    <p><strong>Sample data.</strong> These houses and campers are fictional, marked [SAMPLE], and stay in this browser until you connect the camp API.</p>
    <button class="btn small secondary" type="button" @click="restore">Restore sample roster</button>
  </div>
</template>
