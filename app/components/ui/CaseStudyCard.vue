<script setup lang="ts">
import type { CaseStudy } from '~/data/caseStudies'

defineProps<{ study: CaseStudy }>()
</script>

<template>
  <article :id="study.id" class="case">
    <div class="case-side">
      <span class="label">{{ study.meta }}</span>
      <h3 :style="{ viewTransitionName: `case-${study.id}` }">{{ study.title }}</h3>
      <p class="case-summary">{{ study.summary }}</p>
      <ul class="chips" aria-label="Stack">
        <li v-for="s in study.stack" :key="s">{{ s }}</li>
      </ul>
      <div class="case-links">
        <NuxtLink class="link" :to="`/work/${study.id}`">Open the case study <span class="arr" aria-hidden="true">→</span></NuxtLink>
        <ExternalLink v-if="study.link" :href="study.link.url">{{ study.link.label }}</ExternalLink>
      </div>
    </div>

    <div class="case-body">
      <CaseRows :rows="study.rows" />
      <NimiDiagram v-if="study.diagram === 'nimi'" />
    </div>
  </article>
</template>
