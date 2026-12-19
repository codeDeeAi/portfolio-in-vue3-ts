<script setup lang="ts">
import '~/assets/css/metro.css'
import { computed, watch } from 'vue'
import { lineNames, lineStops, stations } from '~/data/metro'

/*
  A station's own page: the full case study (or role, or product) told in the Metro theme,
  so reading a case in the Metro view never drops you back into the Standard page.
*/
const route = useRoute()
const station = computed(() => stations.find((s) => s.slug === route.params.station))
if (!station.value) throw createError({ statusCode: 404, statusMessage: 'No such station', fatal: true })

useSeoMeta({
  title: `${station.value.name} · Metro view · Adeola Bada`,
  description: station.value.text,
  robots: 'noindex, follow',
})
useHead({
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=DotGothic16&family=Shippori+Mincho+B1:wght@500;700;800&display=swap' }],
})

const { motionOn, loaded, metroSkin: skin, markSeen } = useViewPrefs()
watch(loaded, (ok) => ok && station.value && markSeen(station.value.code), { immediate: true })

const stops = computed(() => (station.value ? lineStops(station.value.line) : []))
const pos = computed(() => stops.value.findIndex((s) => s.code === station.value?.code))
const prev = computed(() => stops.value[pos.value - 1])
const next = computed(() => stops.value[pos.value + 1])
const lineColor = computed(() => `var(--${station.value?.line ?? 'career'})`)
</script>

<template>
  <div v-if="station" class="metro" :class="[`skin-${skin}`, { still: !motionOn }]" :style="{ '--line-c': lineColor }">
    <MetroHeader />
    <main class="platform">
      <nav class="pf-crumbs" aria-label="Breadcrumb">
        <NuxtLink :to="`/metro?at=${station.slug}`">← Back to the map</NuxtLink>
        <span>{{ lineNames[station.line] }} · stop {{ pos + 1 }} of {{ stops.length }}</span>
      </nav>

      <header class="pf-sign">
        <span class="m-kicker">{{ skin === 'ink' ? '任務 · mission record' : '駅 · station' }} · {{ station.code }}</span>
        <h1><SplitFlap :text="station.name" /></h1>
        <span class="m-when">{{ station.role }} · {{ station.when }}</span>
      </header>

      <p class="pf-summary">{{ station.text }}</p>

      <div class="pf-boards">
        <section v-for="row in station.rows" :key="row.label" class="pf-board" :class="[station.line, { result: row.result }]">
          <span>{{ skin === 'ink' ? '◆' : 'EXIT' }} · {{ row.label }}</span>
          <ul v-if="row.items">
            <li v-for="item in row.items" :key="item">{{ item }}</li>
          </ul>
          <p v-else>{{ row.text }}</p>
        </section>
        <p v-if="!station.rows.length" class="pf-summary">A short stop on the way: no case study for this one.</p>
      </div>

      <ul v-if="station.stack.length" class="pf-chips" aria-label="Stack">
        <li v-for="s in station.stack" :key="s">{{ s }}</li>
      </ul>
      <a v-if="station.external" class="m-link" :href="station.external.href" target="_blank" rel="noopener noreferrer">{{ station.external.label }} ↗</a>

      <nav class="pf-next" aria-label="Along the line">
        <NuxtLink v-if="prev" :to="`/metro/${prev.slug}`"><small>◀ Previous stop</small><b>{{ prev.name }}</b></NuxtLink>
        <span v-else />
        <NuxtLink v-if="next" class="right" :to="`/metro/${next.slug}`"><small>Next stop ▶</small><b>{{ next.name }}</b></NuxtLink>
        <NuxtLink v-else class="right" :to="`/metro?at=${station.slug}`"><small>Terminus</small><b>Back to the map</b></NuxtLink>
      </nav>
    </main>
  </div>
</template>
