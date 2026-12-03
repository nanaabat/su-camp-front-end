<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { bedsLabel, capacityOf, fillPercent, genderLabel, occupantCount } from '../lib/format.js'

const props = defineProps({
  house: { type: Object, required: true }
})

const full = computed(() => occupantCount(props.house) >= capacityOf(props.house) && capacityOf(props.house) > 0)
</script>

<template>
  <article class="house-card">
    <div class="house-top">
      <h3>
        <RouterLink :to="`/houses/${house._id}`">{{ house.name }}</RouterLink>
      </h3>
      <span class="chips">
        <span v-if="house.sample" class="chip">Sample</span>
        <span class="chip">{{ genderLabel(house.gender) }}</span>
      </span>
    </div>
    <div
      class="meter"
      :class="{ full }"
      role="meter"
      :aria-valuenow="occupantCount(house)"
      :aria-valuemin="0"
      :aria-valuemax="capacityOf(house)"
      :aria-label="`${occupantCount(house)} of ${capacityOf(house)} beds filled`"
    >
      <span :style="{ width: `${fillPercent(house)}%` }"></span>
    </div>
    <p>{{ occupantCount(house) }}/{{ capacityOf(house) }} · {{ bedsLabel(house) }}</p>
    <slot />
  </article>
</template>
