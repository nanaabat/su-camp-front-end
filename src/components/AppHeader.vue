<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useCampStore } from '../stores/camp.js'

const store = useCampStore()
const router = useRouter()
const open = ref(false)

function close() {
  open.value = false
}

function signOut() {
  store.logout()
  close()
  router.push('/')
}
</script>

<template>
  <header class="topbar">
    <RouterLink class="brand" to="/" @click="close">
      <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 26 16 6l12 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
        <path d="M16 26V15" stroke="#f0d7a2" stroke-width="2" stroke-linecap="round" />
      </svg>
      <span>
        <strong>SU Camp</strong>
        <small>Housing</small>
      </span>
    </RouterLink>
    <button class="menu" type="button" :aria-expanded="open" aria-controls="site-nav" @click="open = !open">
      {{ open ? 'Close' : 'Menu' }}
    </button>
    <nav id="site-nav" class="nav" :class="{ open }">
      <span v-if="store.demo" class="sample-pill">Sample data</span>
      <RouterLink to="/houses" @click="close">Houses</RouterLink>
      <RouterLink to="/signup" @click="close">Sign up</RouterLink>
      <RouterLink v-if="!store.isAdmin" to="/admin" @click="close">Office</RouterLink>
      <template v-else>
        <RouterLink to="/admin" @click="close">Office</RouterLink>
        <button class="linkish" type="button" @click="signOut">Sign out</button>
      </template>
    </nav>
  </header>
</template>
