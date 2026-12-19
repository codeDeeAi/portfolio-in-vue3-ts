<script setup lang="ts">
import { computed } from 'vue'
import { caseStudies } from '~/data/caseStudies'

const route = useRoute()
const index = computed(() => caseStudies.findIndex((c) => c.id === route.params.slug))
const study = computed(() => caseStudies[index.value])
if (!study.value) throw createError({ statusCode: 404, statusMessage: 'Case study not found', fatal: true })

const prev = computed(() => caseStudies[(index.value - 1 + caseStudies.length) % caseStudies.length]!)
const next = computed(() => caseStudies[(index.value + 1) % caseStudies.length]!)
const [company = '', period = '', role = ''] = study.value.meta.split(' · ')
const url = `https://www.adeolabada.com/work/${study.value.id}`

useSeoMeta({
  title: `${study.value.title} · Adeola Bada`,
  description: study.value.summary,
  ogTitle: study.value.title,
  ogDescription: study.value.summary,
  ogUrl: url,
})
useHead({ link: [{ rel: 'canonical', href: url }] })
</script>

<template>
  <div v-if="study">
    <AppHeader />
    <main class="wrap case-page">
      <nav class="crumbs" aria-label="Breadcrumb">
        <NuxtLink class="link" to="/#work"><span class="arr" aria-hidden="true">←</span> All case studies</NuxtLink>
        <span class="label">{{ index + 1 }} / {{ caseStudies.length }}</span>
      </nav>

      <header class="cp-head">
        <dl class="cp-meta">
          <div><dt class="label">Company</dt><dd>{{ company }}</dd></div>
          <div><dt class="label">When</dt><dd>{{ period }}</dd></div>
          <div><dt class="label">Role</dt><dd>{{ role }}</dd></div>
        </dl>
        <h1 :style="{ viewTransitionName: `case-${study.id}` }">{{ study.title }}</h1>
        <p class="lede">{{ study.summary }}</p>
        <ul class="chips" aria-label="Stack">
          <li v-for="s in study.stack" :key="s">{{ s }}</li>
        </ul>
        <ExternalLink v-if="study.link" :href="study.link.url">{{ study.link.label }}</ExternalLink>
      </header>

      <div class="cp-body">
        <CaseRows :rows="study.rows" />
        <NimiDiagram v-if="study.diagram === 'nimi'" />
      </div>

      <nav class="cp-pager" aria-label="More case studies">
        <NuxtLink :to="`/work/${prev.id}`">
          <span class="label">← Previous</span>
          <b>{{ prev.title }}</b>
        </NuxtLink>
        <NuxtLink :to="`/work/${next.id}`" class="next">
          <span class="label">Next →</span>
          <b>{{ next.title }}</b>
        </NuxtLink>
      </nav>
    </main>
    <AppFooter />
  </div>
</template>
