<script setup lang="ts">
import type { CaseRow } from '~/data/caseStudies'

defineProps<{ rows: CaseRow[] }>()
</script>

<template>
  <div class="rows">
    <div v-for="row in rows" :key="row.label" :class="{ result: row.result }">
      <span class="label">{{ row.label }}</span>
      <ul v-if="row.items" class="bullets">
        <li v-for="item in row.items" :key="item">{{ item }}</li>
      </ul>
      <p v-else>{{ row.text }}</p>
    </div>
  </div>
</template>
