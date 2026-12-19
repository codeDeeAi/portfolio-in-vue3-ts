<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { firstYear, lastYear, lineNames, lines, stations } from '~/data/metro'
import type { MetroSkin } from '~/composables/useViewPrefs'

/*
  The desktop map: stations, zoom and pan, hover previews, a "you are here" pin and a timeline
  slider that lights up the stations open in a given year. The page owns which station is
  selected; this component reports picks.
*/
const props = defineProps<{ at: number; seen: Set<string>; skin: MetroSkin }>()
const emit = defineEmits<{ pick: [index: number] }>()
const { motionOn } = useViewPrefs()

const W = 880
const H = 640
const pct = (s: { x: number; y: number }) => ({ left: `${(s.x / W) * 100}%`, top: `${((s.y + 40) / H) * 100}%` })
const current = computed(() => stations[props.at]!)
const nowIndex = stations.findIndex((s) => s.tag === 'now')

// ── Zoom and pan ─────────────────────────────────────────────────────────
const mapEl = ref<HTMLElement | null>(null)
const view = ref({ s: 1, x: 0, y: 0 })
const MIN = 1
const MAX = 2.6
let dragging: { id: number; x: number; y: number; vx: number; vy: number; moved: boolean } | undefined
const pointers = new Map<number, { x: number; y: number }>()
let pinchStart: { d: number; s: number } | undefined
let suppressClick = false

function clampView(v: { s: number; x: number; y: number }) {
  const r = mapEl.value?.getBoundingClientRect()
  if (!r) return v
  const s = Math.min(MAX, Math.max(MIN, v.s))
  return { s, x: Math.min(0, Math.max(r.width * (1 - s), v.x)), y: Math.min(0, Math.max(r.height * (1 - s), v.y)) }
}
function zoomAt(factor: number, cx?: number, cy?: number) {
  const r = mapEl.value?.getBoundingClientRect()
  if (!r) return
  const px = cx ?? r.width / 2
  const py = cy ?? r.height / 2
  const v = view.value
  const s = Math.min(MAX, Math.max(MIN, v.s * factor))
  view.value = clampView({ s, x: px - (px - v.x) * (s / v.s), y: py - (py - v.y) * (s / v.s) })
}
function resetView() {
  view.value = { s: 1, x: 0, y: 0 }
}
function onWheel(e: WheelEvent) {
  if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 1) return
  e.preventDefault()
  const r = mapEl.value!.getBoundingClientRect()
  zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top)
}
function onDown(e: PointerEvent) {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]
    pinchStart = { d: Math.hypot(a!.x - b!.x, a!.y - b!.y), s: view.value.s }
    dragging = undefined
    return
  }
  dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, vx: view.value.x, vy: view.value.y, moved: false }
}
function onMove(e: PointerEvent) {
  if (!pointers.has(e.pointerId)) return
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (pinchStart && pointers.size === 2) {
    const [a, b] = [...pointers.values()]
    const r = mapEl.value!.getBoundingClientRect()
    const target = pinchStart.s * (Math.hypot(a!.x - b!.x, a!.y - b!.y) / pinchStart.d)
    zoomAt(target / view.value.s, (a!.x + b!.x) / 2 - r.left, (a!.y + b!.y) / 2 - r.top)
    return
  }
  if (!dragging || dragging.id !== e.pointerId) return
  const dx = e.clientX - dragging.x
  const dy = e.clientY - dragging.y
  if (!dragging.moved && Math.hypot(dx, dy) < 5) return
  if (!dragging.moved) mapEl.value?.setPointerCapture(e.pointerId)
  dragging.moved = true
  view.value = clampView({ s: view.value.s, x: dragging.vx + dx, y: dragging.vy + dy })
}
function onUp(e: PointerEvent) {
  pointers.delete(e.pointerId)
  if (pointers.size < 2) pinchStart = undefined
  if (dragging?.id === e.pointerId) {
    suppressClick = dragging.moved
    dragging = undefined
  }
}
function onClickCapture(e: MouseEvent) {
  if (suppressClick) {
    e.stopPropagation()
    e.preventDefault()
    suppressClick = false
  }
}
// When zoomed in, keep the selected station in view (the ride follows the train).
watch(
  () => props.at,
  () => {
    if (view.value.s <= 1 || !mapEl.value) return
    const r = mapEl.value.getBoundingClientRect()
    const sx = (current.value.x / W) * r.width
    const sy = ((current.value.y + 40) / H) * r.height
    view.value = clampView({ s: view.value.s, x: r.width / 2 - sx * view.value.s, y: r.height / 2 - sy * view.value.s })
  },
)
const panStyle = computed(() => ({ transform: `translate(${view.value.x}px, ${view.value.y}px) scale(${view.value.s})` }))

// ── Keyboard: arrows jump to the nearest station in that direction ───────
const stationEls = ref<HTMLButtonElement[]>([])
function onArrow(e: KeyboardEvent, i: number) {
  const dir = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]
  if (!dir) return
  e.preventDefault()
  const from = stations[i]!
  let best = -1
  let bestScore = Infinity
  stations.forEach((s, j) => {
    const dx = s.x - from.x
    const dy = s.y - from.y
    const along = dx * dir[0] + dy * dir[1]
    if (j === i || along <= 0) return
    const score = along + Math.abs(dx * dir[1] - dy * dir[0]) * 2
    if (score < bestScore) {
      bestScore = score
      best = j
    }
  })
  if (best >= 0) {
    emit('pick', best)
    stationEls.value[best]?.focus()
  }
}

// ── Hover / focus preview ────────────────────────────────────────────────
const preview = ref<number | null>(null)
const previewStation = computed(() => (preview.value === null ? null : stations[preview.value]!))

// ── Timeline: which stations were open in a given year ───────────────────
const year = ref<number | null>(null)
const playingYears = ref(false)
let yearTimer: ReturnType<typeof setInterval> | undefined
const openNow = computed(() => (year.value === null ? null : stations.filter((s) => s.from <= year.value! && s.to >= year.value!)))
const isOpen = (i: number) => year.value === null || (stations[i]!.from <= year.value && stations[i]!.to >= year.value)
const yearLabel = computed(() => {
  if (year.value === null) return `All years · ${firstYear}–${lastYear}`
  const names = openNow.value!.map((s) => s.name)
  return `${year.value} · ${names.length} open: ${names.join(', ')}`
})
function onYear(e: Event) {
  stopYears()
  year.value = Number((e.target as HTMLInputElement).value)
}
function playYears() {
  playingYears.value = true
  year.value = firstYear
  yearTimer = setInterval(() => {
    if (year.value === null || year.value >= lastYear) return stopYears()
    year.value++
  }, 1300)
}
function stopYears() {
  clearInterval(yearTimer)
  playingYears.value = false
}
onBeforeUnmount(stopYears)
</script>

<template>
  <div class="m-stage">
    <div class="m-fitbox">
      <div
        ref="mapEl"
        class="m-map"
        :class="{ zoomed: view.s > 1, filtering: year !== null }"
        @wheel="onWheel"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="onUp"
        @click.capture="onClickCapture"
      >
        <div class="m-pan" :class="{ glide: motionOn }" :style="panStyle">
          <svg viewBox="0 0 880 640" aria-hidden="true">
            <defs>
              <filter id="brush" x="-5%" y="-5%" width="110%" height="110%">
                <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
                <feDisplacementMap in="SourceGraphic" scale="7" />
              </filter>
            </defs>
            <g transform="translate(0 40)" :filter="skin === 'ink' ? 'url(#brush)' : undefined">
              <path v-for="(l, i) in lines" :key="l.id + skin" :class="['m-line', l.id]" :style="{ animationDelay: `${i * 0.8}s` }" :d="l.path" pathLength="1" />
            </g>
          </svg>

          <span class="m-marker" aria-hidden="true" :style="pct(current)" />
          <span v-if="nowIndex >= 0" class="m-pin" aria-hidden="true" :style="pct(stations[nowIndex]!)">
            <b>{{ skin === 'ink' ? '今 · now' : 'YOU ARE HERE' }}</b>
          </span>

          <button
            v-for="(s, i) in stations"
            :key="s.code"
            ref="stationEls"
            type="button"
            class="m-st"
            :class="[`lab-${s.label}`, { on: i === at, seen: seen.has(s.code), big: !!s.transfer || s.tag === 'now', closed: !isOpen(i) }]"
            :style="pct(s)"
            :aria-label="`${s.name}, ${s.code}, ${s.when}${isOpen(i) ? '' : ', not open in ' + year}`"
            :aria-pressed="i === at"
            @click="emit('pick', i)"
            @keydown="onArrow($event, i)"
            @pointerenter="preview = i"
            @pointerleave="preview = null"
            @focus="preview = i"
            @blur="preview = null"
          >
            <span class="m-dot">{{ skin === 'ink' ? s.code : '' }}</span>
            <span class="m-lab"><b>{{ s.name }}</b><small>{{ s.code }} · {{ s.tag }}</small></span>
          </button>

          <div v-if="previewStation && preview !== at" class="m-tip" aria-hidden="true" :style="{ ...pct(previewStation), '--s': view.s }">
            <small>{{ previewStation.code }} · {{ lineNames[previewStation.line] }}</small>
            <b>{{ previewStation.role }}</b>
            <span>{{ previewStation.when }}</span>
          </div>
        </div>

        <ul class="m-legend" aria-hidden="true">
          <li v-for="l in lines" :key="l.id" :class="l.id"><i />{{ l.name }}</li>
        </ul>
        <div class="m-zoom" role="group" aria-label="Zoom the map">
          <button type="button" aria-label="Zoom in" :disabled="view.s >= MAX" @click="zoomAt(1.4)">+</button>
          <button type="button" aria-label="Zoom out" :disabled="view.s <= MIN" @click="zoomAt(1 / 1.4)">−</button>
          <button type="button" aria-label="Reset the map" :disabled="view.s === 1" @click="resetView">⟲</button>
        </div>
      </div>
    </div>

    <div class="m-timeline">
      <button type="button" class="m-tl-play" :aria-pressed="playingYears" @click="playingYears ? stopYears() : playYears()">{{ playingYears ? '❚❚' : '▶' }}<span class="sr-only"> play the years</span></button>
      <label for="m-year" class="m-tl-label">Timeline</label>
      <input id="m-year" type="range" :min="firstYear" :max="lastYear" step="1" :value="year ?? lastYear" :aria-valuetext="yearLabel" @input="onYear">
      <button type="button" class="m-tl-all" :aria-pressed="year === null" @click="stopYears(); year = null">All</button>
      <p class="m-tl-out" aria-live="polite">{{ yearLabel }}</p>
    </div>
  </div>
</template>
