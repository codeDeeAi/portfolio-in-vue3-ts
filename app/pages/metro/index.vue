<script setup lang="ts">
import '~/assets/css/metro.css'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { lineNames, lines, stations, type LineId } from '~/data/metro'
import { personal } from '~/data/personal'

useSeoMeta({
  title: 'Metro view · Adeola Bada',
  description: 'My career as a metro map: every role and product is a station.',
  robots: 'noindex, follow',
})
useHead({
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=DotGothic16&family=Shippori+Mincho+B1:wght@500;700;800&display=swap' }],
})

const route = useRoute()
const { prefs, motionOn, loaded, metroSkin: skin, markSeen, resetSeen } = useViewPrefs()
const sound = useMetroSound()

// ?at=<station> brings you back to the station you left from.
const startAt = stations.findIndex((s) => s.slug === route.query.at)
const at = ref(startAt >= 0 ? startAt : stations.findIndex((s) => s.code === 'C06'))
const current = computed(() => stations[at.value]!)
const nextStop = computed(() => stations[(at.value + 1) % stations.length]!)
const seenCodes = computed(() => new Set(prefs.value.metroSeen))
const allSeen = computed(() => stations.every((s) => seenCodes.value.has(s.code)))
const ticketClosed = ref(false)

watch(loaded, (ok) => ok && markSeen(current.value.code), { immediate: true })

function go(i: number) {
  at.value = i
  const s = stations[i]!
  markSeen(s.code)
  sound.arrive(s.name, s.role)
}
function step(d: number) {
  stopRide()
  go((at.value + d + stations.length) % stations.length)
}
function pick(i: number) {
  stopRide()
  go(i)
}

// Ride the line: the train stops at every station in order, then ends at the terminus.
const STOP_MS = 4200
const riding = ref(false)
const rideProgress = ref(0)
let rideTimer: ReturnType<typeof setInterval> | undefined
function startRide() {
  if (at.value === stations.length - 1) go(0)
  riding.value = true
  rideProgress.value = 0
  const t0 = { v: performance.now() }
  rideTimer = setInterval(() => {
    rideProgress.value = Math.min(1, (performance.now() - t0.v) / STOP_MS)
    if (rideProgress.value < 1) return
    if (at.value >= stations.length - 1) return stopRide()
    go(at.value + 1)
    t0.v = performance.now()
    rideProgress.value = 0
  }, 100)
}
function stopRide() {
  clearInterval(rideTimer)
  riding.value = false
  rideProgress.value = 0
}
onBeforeUnmount(stopRide)

// The completion ticket as an image to download or share.
const ticketBusy = ref(false)
async function shareTicket() {
  ticketBusy.value = true
  try {
    const blob = await drawMetroTicket(skin.value, stations.map((s) => s.name), 'adeolabada.com/metro')
    if (!blob) return
    const file = new File([blob], 'adeola-metro-ticket.png', { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Adeola Metro: line complete', url: 'https://www.adeolabada.com/metro' }).catch(() => {})
    } else {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = file.name
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }
  } finally {
    ticketBusy.value = false
  }
}

function replay() {
  resetSeen()
  ticketClosed.value = false
  go(0)
}

// On phones the map becomes a list, one line at a time.
const phoneLine = ref<LineId>(current.value.line)
const phoneStops = computed(() => stations.map((s, i) => ({ s, i })).filter(({ s }) => s.line === phoneLine.value))
</script>

<template>
  <div class="metro fit" :class="[`skin-${skin}`, { still: !motionOn }]">
    <MetroHeader />

    <main class="m-body">
      <h1 class="sr-only">Adeola Bada's career as a metro map</h1>

      <!-- Desktop: the map, scaled to fit the window -->
      <MetroMap :at="at" :seen="seenCodes" :skin="skin" @pick="pick" />

      <!-- Desktop: the station sign / mission scroll -->
      <section class="m-panel" :aria-label="`Station ${current.name}`">
        <div class="m-sign" aria-live="polite">
          <span class="m-kicker">{{ skin === 'ink' ? '任務 · mission record' : '次は · now arriving' }} · {{ lineNames[current.line] }}</span>
          <h2><SplitFlap :text="current.name" /></h2>
          <span class="m-when">{{ current.code }} · {{ current.when }}</span>
          <div class="m-board">
            <span>{{ skin === 'ink' ? '次 · next' : 'NEXT' }}</span>
            <SplitFlap :text="nextStop.name" />
          </div>
        </div>
        <div class="m-ridebar" aria-hidden="true"><i :style="{ transform: `scaleX(${rideProgress})` }" /></div>

        <div v-if="allSeen && !ticketClosed" class="m-ticket" role="status">
          <span class="stamp">{{ skin === 'ink' ? '完 · complete' : skin === 'night' ? 'NIGHT PASS ✓' : 'DAY PASS ✓' }}</span>
          <h3>{{ skin === 'ink' ? 'All seals collected' : 'Line complete: every station visited' }}</h3>
          <p>You've seen the whole map. The next stop is a conversation.</p>
          <div class="m-ticket-actions">
            <a class="primary" :href="`mailto:${personal.email}`">Email me</a>
            <a :href="personal.resumeUrl" target="_blank" rel="noopener noreferrer">Resume ↗</a>
            <button type="button" :disabled="ticketBusy" @click="shareTicket">{{ ticketBusy ? 'Printing…' : 'Save or share the ticket' }}</button>
            <button type="button" @click="replay">Ride again</button>
            <button type="button" aria-label="Close the ticket" @click="ticketClosed = true">✕</button>
          </div>
        </div>

        <div class="m-info">
          <b>{{ current.role }}</b>
          <p>{{ current.text }}</p>
          <p v-for="f in current.facts" :key="f" class="m-fact">{{ f }}</p>
          <span v-if="current.transfer" class="m-transfer">{{ skin === 'ink' ? '乗り換え' : 'のりかえ' }} · transfer → {{ lineNames[current.transfer] }}</span>
          <NuxtLink class="m-link" :to="`/metro/${current.slug}`">{{ skin === 'ink' ? 'Read the full record' : 'Get off at this station' }} →</NuxtLink>
        </div>

        <div class="m-ride">
          <button type="button" :aria-pressed="riding" @click="riding ? stopRide() : startRide()">{{ riding ? '❚❚ Stop the ride' : '▶ Ride the line' }}</button>
          <NuxtLink class="m-cab" to="/metro/ride">🚆 Take the train</NuxtLink>
          <small>{{ riding ? `Stop ${at + 1} of ${stations.length}` : 'Arrow keys move · scroll or pinch to zoom' }}</small>
        </div>
        <div class="m-nav">
          <button type="button" @click="step(-1)">◀ Prev</button>
          <button type="button" @click="step(1)">Next ▶</button>
        </div>
      </section>

      <!-- Phone: a list of stops, one line at a time -->
      <div class="m-phone">
        <NuxtLink class="m-cab m-cab-phone" to="/metro/ride">🚆 Take the train · cab view</NuxtLink>
        <div class="m-tabs" role="group" aria-label="Lines">
          <button v-for="l in lines" :key="l.id" type="button" :class="l.id" :aria-pressed="phoneLine === l.id" @click="phoneLine = l.id">
            <i />{{ l.name.replace(' line', '') }}
          </button>
        </div>
        <ol class="m-stops" :class="phoneLine">
          <li v-for="{ s, i } in phoneStops" :key="s.code">
            <span class="m-rail" aria-hidden="true"><span /></span>
            <div>
              <button type="button" class="m-stop" :aria-expanded="i === at" @click="pick(i)">
                <b>{{ s.name }}</b><small>{{ s.code }} · {{ s.when }}</small>
              </button>
              <div v-if="i === at" class="m-open">
                <b>{{ s.role }}</b>
                <p>{{ s.text }}</p>
                <p v-for="f in s.facts" :key="f" class="m-fact">{{ f }}</p>
                <NuxtLink class="m-link" :to="`/metro/${s.slug}`">{{ skin === 'ink' ? 'Read the full record' : 'Get off at this station' }} →</NuxtLink>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </main>
  </div>
</template>
