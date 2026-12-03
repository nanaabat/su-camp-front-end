<script setup>
import { educationLabel, genderLabel } from '../lib/format.js'

defineProps({
  people: { type: Array, default: () => [] }
})
</script>

<template>
  <p v-if="!people.length" class="muted">No one has been assigned here yet.</p>
  <table v-else class="people">
    <thead>
      <tr>
        <th>Name</th>
        <th>Gender</th>
        <th>Age</th>
        <th>Education</th>
        <th>Hobbies</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="person in people" :key="person._id">
        <td data-label="Name">{{ person.name }}</td>
        <td data-label="Gender">{{ genderLabel(person.gender) }}</td>
        <td data-label="Age">{{ person.age }}</td>
        <td data-label="Education">{{ educationLabel(person.education) }}</td>
        <td data-label="Hobbies">{{ person.hobbies?.length ? person.hobbies.join(', ') : '—' }}</td>
      </tr>
    </tbody>
  </table>
</template>
