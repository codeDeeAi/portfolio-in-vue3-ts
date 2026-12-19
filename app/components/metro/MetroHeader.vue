<script setup lang="ts">
import { computed } from 'vue'
import { stations } from '~/data/metro'
import type { MetroSkin } from '~/composables/useViewPrefs'

const { prefs, metroSkin, setSkin } = useViewPrefs()
const sound = useMetroSound()
const seen = computed(() => prefs.value.metroSeen.filter((c) => stations.some((s) => s.code === c)).length)

const brand = computed(() =>
  ({
    transit: { title: 'ADEOLA METRO', sub: '路線図 · route map', logo: '' },
    night: { title: 'ADEOLA METRO', sub: '夜行 · night service', logo: '' },
    ink: { title: 'The Ink Line', sub: '春 · spring edition', logo: 'AB' },
  })[metroSkin.value],
)
const skins: { id: MetroSkin; label: string }[] = [
  { id: 'transit', label: 'Transit' },
  { id: 'night', label: 'Night' },
  { id: 'ink', label: 'Ink · spring' },
]
</script>

<template>
  <header class="m-top">
    <NuxtLink class="m-brand" to="/metro">
      <span class="m-logo" aria-hidden="true">{{ brand.logo }}</span>
      <span class="m-title">{{ brand.title }}</span>
      <span class="m-sub">{{ brand.sub }}</span>
    </NuxtLink>
    <div class="m-tools">
      <div class="m-skin" role="group" aria-label="Skin">
        <button v-for="s in skins" :key="s.id" type="button" :aria-pressed="metroSkin === s.id" @click="setSkin(s.id)">{{ s.label }}</button>
      </div>
      <button type="button" class="m-sound" :aria-pressed="prefs.metroSound" :title="prefs.metroSound ? 'Turn station sounds off' : 'Turn on station chimes and announcements'" @click="sound.toggle()">
        {{ prefs.metroSound ? '♪ Sound on' : '♪ Sound off' }}
      </button>
      <span class="m-count">{{ metroSkin === 'ink' ? 'Seals' : 'Visited' }} <b>{{ seen }}</b>/{{ stations.length }}</span>
      <NuxtLink class="m-exit" to="/views">Switch view</NuxtLink>
    </div>
  </header>
</template>
