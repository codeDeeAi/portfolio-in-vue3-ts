<script setup lang="ts">
import '~/assets/css/metro.css'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { lineNames, stations } from '~/data/metro'
import { personal } from '~/data/personal'
import { createCabScene, START_Z, stopZ, type CabScene } from '~/utils/cabRide'

/*
  Take the train: a driver's-cab ride through every station on the network, drawn with
  Three.js. The train speeds up, cruises, brakes into each platform and waits there, then
  leaves on its own unless you pause. With motion off, "Next station" jumps straight to the
  next platform instead of driving there.
*/
useSeoMeta({
  title: 'Take the train · Metro view · Adeola Bada',
  description: 'A cab-view train ride through every role and product on Adeola Bada’s career map.',
  robots: 'noindex, follow',
})
useHead({
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=DotGothic16&family=Shippori+Mincho+B1:wght@500;700;800&display=swap' }],
})

const { motionOn, metroSkin: skin, markSeen } = useViewPrefs()
const sound = useMetroSound()

const VMAX = 26 // m/s, about 94 km/h
const ACC = 3.2
const DEC = 3.0
const DWELL = 9 // seconds at each platform
const LAST = stations.length - 1
const TOTAL = START_Z - stopZ(LAST)

const canvasEl = ref<HTMLCanvasElement | null>(null)
const scene = shallowRef<CabScene>()
const phase = ref<'board' | 'loading' | 'run' | 'dwell' | 'end' | 'failed'>('board')
const target = ref(0)
const paused = ref(false)
const fast = ref(false)
const kmh = ref(0)
const distance = ref(0)
const dwellLeft = ref(DWELL)
const progress = ref(0)
const announce = ref('')

let z = START_Z
let v = 0
let clock = 0
let raf = 0
let last = 0

const next = computed(() => stations[target.value]!)
const display = computed(() => {
  if (phase.value === 'dwell') return { kicker: skin.value === 'ink' ? '着 · this stop' : 'この駅 · THIS STOP', name: next.value.name }
  if (phase.value === 'end') return { kicker: '終点 · END OF THE LINE', name: stations[LAST]!.name }
  if (distance.value < 300) return { kicker: 'まもなく · NOW ARRIVING', name: next.value.name }
  return { kicker: '次は · NEXT STOP', name: next.value.name }
})
const dots = stations.map((s, i) => ({ s, at: (START_Z - stopZ(i)) / TOTAL }))
const summary = computed(() => next.value.text.split(/(?<=\.)\s/)[0])
const exitTo = computed(() => `/metro?at=${next.value.slug}`)

function arrive() {
  z = stopZ(target.value)
  v = 0
  phase.value = 'dwell'
  dwellLeft.value = DWELL
  const s = next.value
  markSeen(s.code)
  sound.arrive(s.name, s.role)
  announce.value = `Now arriving at ${s.name}. ${s.role}, ${s.when}.`
}

function depart() {
  if (target.value >= LAST) {
    phase.value = 'end'
    announce.value = 'End of the line.'
    return
  }
  target.value++
  if (!motionOn.value) return arrive()
  phase.value = 'run'
}

function skip() {
  if (phase.value === 'dwell') depart()
  if (phase.value !== 'run') return
  if (!motionOn.value) return arrive()
  // Drop the train just outside the next station so it still brakes in.
  z = Math.min(z, stopZ(target.value) + 70)
  v = Math.min(Math.max(v, 12), 18)
}

function rideAgain() {
  target.value = 0
  z = START_Z
  v = 0
  paused.value = false
  if (motionOn.value) phase.value = 'run'
  else arrive()
}

function step(dt: number) {
  if (phase.value === 'run') {
    const d = z - stopZ(target.value)
    const brake = (v * v) / (2 * DEC)
    const a = d <= brake + 0.5 ? -(v * v) / (2 * Math.max(d, 0.05)) : v < VMAX ? ACC : 0
    v = Math.max(0, Math.min(VMAX, v + a * dt))
    z -= v * dt
    if (z - stopZ(target.value) <= 0.05 || (v < 0.2 && d < 1.5)) arrive()
  } else if (phase.value === 'dwell' && motionOn.value) {
    dwellLeft.value = Math.max(0, dwellLeft.value - dt)
    if (dwellLeft.value === 0) depart()
  }
}

function syncHud() {
  kmh.value = Math.round(v * 3.6)
  distance.value = Math.max(0, Math.round(z - stopZ(target.value)))
  progress.value = Math.min(1, (START_Z - z) / TOTAL)
}

function frame(now: number) {
  raf = requestAnimationFrame(frame)
  // Real elapsed time (capped so a background tab doesn't jump), in small steps so braking
  // stays accurate on slow devices and at 2x.
  const elapsed = Math.min(0.25, (now - last) / 1000) * (fast.value ? 2 : 1)
  last = now
  if (!paused.value && !document.hidden) {
    const n = Math.ceil(elapsed / 0.02)
    for (let i = 0; i < n; i++) step(elapsed / n)
    clock += elapsed
  }
  syncHud()
  scene.value?.setPosition(z, paused.value ? 0 : v, clock)
  scene.value?.render()
}

function drawOnce() {
  syncHud()
  scene.value?.setPosition(z, 0, 0)
  scene.value?.render()
}

async function board() {
  phase.value = 'loading'
  try {
    const T = await import('three')
    const light = window.matchMedia('(max-width: 900px)').matches
    scene.value = await createCabScene(
      T,
      canvasEl.value!,
      stations.map((s) => ({ name: s.name, code: s.code, line: lineNames[s.line] })),
      skin.value,
      light,
    )
  } catch {
    phase.value = 'failed'
    return
  }
  if (motionOn.value) {
    phase.value = 'run'
    last = performance.now()
    raf = requestAnimationFrame(frame)
  } else {
    arrive()
    drawOnce()
  }
}

// Motion turned off mid-ride: stop at the next platform; turned on: start the clock.
watch(motionOn, (on) => {
  if (!scene.value) return
  if (!on) {
    cancelAnimationFrame(raf)
    if (phase.value === 'run') arrive()
    drawOnce()
  } else if (!raf || phase.value !== 'end') {
    last = performance.now()
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(frame)
  }
})
watch([target, phase], () => !motionOn.value && requestAnimationFrame(drawOnce))
watch(skin, (s) => {
  scene.value?.setSkin(s)
  setTimeout(drawOnce, 120)
})

function onKey(e: KeyboardEvent) {
  if (!scene.value || (e.target as HTMLElement).closest('input, textarea')) return
  if (e.key === ' ' && motionOn.value) {
    e.preventDefault()
    paused.value = !paused.value
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    skip()
  }
}

let ro: ResizeObserver | undefined
onMounted(() => {
  window.addEventListener('keydown', onKey)
  ro = new ResizeObserver(() => {
    scene.value?.resize()
    if (!motionOn.value) drawOnce()
  })
  if (canvasEl.value) ro.observe(canvasEl.value)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('keydown', onKey)
  ro?.disconnect()
  scene.value?.dispose()
})
</script>

<template>
  <div class="metro ride" :class="[`skin-${skin}`, { still: !motionOn }]">
    <MetroHeader />
    <main class="cab">
      <canvas ref="canvasEl" class="cab-view" aria-hidden="true" />
      <div class="cab-frame" aria-hidden="true" />
      <p class="sr-only" aria-live="polite">{{ announce }}</p>

      <!-- Before boarding -->
      <div v-if="phase === 'board' || phase === 'loading' || phase === 'failed'" class="cab-board">
        <div>
          <p class="cab-kicker">{{ skin === 'ink' ? '旅 · the journey' : '乗車 · ALL ABOARD' }}</p>
          <h1>Take the train</h1>
          <p>Ride the whole network from the driver's cab: {{ stations.length }} stations, from {{ stations[0]!.name }} to {{ stations[LAST]!.name }}. The train stops at every platform and tells you what happened there.</p>
          <p v-if="phase === 'failed'" class="cab-warn">This browser couldn't start the 3D view. The map has the same stations.</p>
          <div class="cab-actions">
            <button v-if="phase !== 'failed'" type="button" class="cab-go" :disabled="phase === 'loading'" @click="board">{{ phase === 'loading' ? 'Boarding…' : 'Board the train ▶' }}</button>
            <NuxtLink class="cab-btn" to="/metro">Back to the map</NuxtLink>
          </div>
          <small>{{ motionOn ? 'Space pauses · → skips to the next station' : 'Motion is off, so the train jumps from platform to platform.' }}</small>
        </div>
      </div>

      <template v-else>
        <!-- Route strip -->
        <div class="cab-route" aria-hidden="true">
          <i class="cab-route-fill" :style="{ transform: `scaleX(${progress})` }" />
          <span v-for="(d, i) in dots" :key="d.s.code" class="cab-route-dot" :class="[d.s.line, { done: i < target || (i === target && phase !== 'run'), next: i === target }]" :style="{ left: `${d.at * 100}%` }">
            <b>{{ d.s.name }}</b>
          </span>
        </div>

        <!-- In-car display -->
        <div class="cab-display" :style="{ '--line-c': `var(--${next.line})` }">
          <small>{{ display.kicker }}</small>
          <SplitFlap :text="display.name.toUpperCase()" />
          <span v-if="phase === 'run'">{{ distance >= 1000 ? (distance / 1000).toFixed(1) + ' km' : distance + ' m' }} · {{ lineNames[next.line] }}</span>
          <span v-else>{{ next.code }} · {{ lineNames[next.line] }}</span>
        </div>

        <div class="cab-speed" aria-hidden="true">
          <b>{{ kmh }}</b><small>km/h</small>
        </div>

        <!-- Controls -->
        <div class="cab-controls" role="group" aria-label="Train controls">
          <button v-if="motionOn" type="button" :aria-pressed="paused" @click="paused = !paused">{{ paused ? '▶ Resume' : '❚❚ Pause' }}</button>
          <button v-if="motionOn" type="button" :aria-pressed="fast" @click="fast = !fast">2× speed</button>
          <button type="button" :disabled="phase === 'end'" @click="skip">{{ motionOn ? 'Skip ▶▶' : 'Next station ▶' }}</button>
          <NuxtLink :to="exitTo">Exit to map</NuxtLink>
        </div>

        <!-- At the platform -->
        <section v-if="phase === 'dwell'" class="cab-card" :style="{ '--line-c': `var(--${next.line})` }" aria-labelledby="cab-card-title">
          <small>{{ next.code }} · {{ lineNames[next.line] }} · {{ next.when }}</small>
          <h2 id="cab-card-title">{{ next.name }}</h2>
          <b>{{ next.role }}</b>
          <p>{{ summary }}</p>
          <div class="cab-actions">
            <NuxtLink class="cab-btn" :to="`/metro/${next.slug}`">Get off here →</NuxtLink>
            <button type="button" class="cab-go" @click="depart">{{ target >= LAST ? 'Finish ▶' : 'Continue ▶' }}</button>
          </div>
          <small v-if="motionOn && target < LAST" class="cab-doors">{{ paused ? 'Held at the platform' : `Doors close in ${Math.ceil(dwellLeft)}s` }}</small>
        </section>

        <section v-if="phase === 'end'" class="cab-card" aria-labelledby="cab-end-title">
          <small>終点 · terminus</small>
          <h2 id="cab-end-title">End of the line</h2>
          <p>That's every station. The next stop is a conversation.</p>
          <div class="cab-actions">
            <a class="cab-go" :href="`mailto:${personal.email}`">Email me</a>
            <button type="button" class="cab-btn" @click="rideAgain">Ride again</button>
            <NuxtLink class="cab-btn" to="/metro">Back to the map</NuxtLink>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>
