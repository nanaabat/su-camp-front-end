<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DEMO_ADMIN } from '../demo/sample.js'
import { useCampStore } from '../stores/camp.js'

const store = useCampStore()
const route = useRoute()
const router = useRouter()
const username = ref(store.demo ? DEMO_ADMIN.username : '')
const password = ref(store.demo ? DEMO_ADMIN.password : '')
const error = ref('')
const submitting = ref(false)
const addingHouse = computed(() => String(route.query.next || '').includes('create=1'))
const expired = computed(() => route.query.reason === 'expired')

function nextPath() {
  const value = route.query.next
  if (typeof value !== 'string') return '/admin'
  if (!value.startsWith('/') || value.startsWith('//')) return '/admin'
  return value
}

async function submit() {
  submitting.value = true
  error.value = ''
  try {
    await store.login(username.value, password.value)
    router.push(nextPath())
  } catch (err) {
    error.value = err.message || 'Could not sign in.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="panel" style="max-width: 34rem">
    <p class="eyebrow">Camp office</p>
    <h1>{{ addingHouse ? 'Sign in to add a house' : 'Sign in' }}</h1>
    <p>New houses and roster edits need an office login. Attendee signup does not.</p>
    <p v-if="expired" class="note">That office session ended. Sign in again to change houses.</p>
    <aside v-if="store.demo" class="sample-login">
      <p class="eyebrow">Sample office login</p>
      <p>These credentials only work in demo mode. They are not a real account.</p>
      <p><strong>Username</strong> {{ DEMO_ADMIN.username }}</p>
      <p><strong>Password</strong> {{ DEMO_ADMIN.password }}</p>
    </aside>
    <form @submit.prevent="submit">
      <div class="form-grid">
        <label class="field span-2">
          <span>Username</span>
          <input v-model="username" type="text" autocomplete="username" spellcheck="false" />
        </label>
        <label class="field span-2">
          <span>Password</span>
          <input v-model="password" type="password" autocomplete="current-password" />
        </label>
      </div>
      <p v-if="error" class="alert" role="alert">{{ error }}</p>
      <div class="actions" style="margin-top: 1rem">
        <button class="btn" type="submit" :disabled="submitting">{{ submitting ? 'Signing in…' : 'Sign in' }}</button>
      </div>
    </form>
  </section>
</template>
