<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'

// Counts the numbers inside a value like "−40%", "1,369" or "L8→13" up from zero the first
// time it scrolls into view. The server renders the final value; screen readers always get it.
const props = defineProps<{ value: string }>()

const el = ref<HTMLElement | null>(null)
const parts = computed(() =>
  props.value.split(/(\d[\d,]*)/).map((text) => {
    const n = /^\d/.test(text) ? Number(text.replace(/,/g, '')) : null
    return { text, n, comma: text.includes(',') }
  }),
)
const shown = ref<string | null>(null)
let played = false
let tween: { kill: () => void } | undefined

const { motionOn, loaded } = useViewPrefs()

function render(progress: number) {
  return parts.value
    .map((p) => (p.n === null ? p.text : Math.round(p.n * progress).toLocaleString('en-US', { useGrouping: p.comma })))
    .join('')
}

async function play() {
  played = true
  const { gsap } = await import('gsap')
  const state = { t: 0 }
  tween = gsap.to(state, {
    t: 1,
    duration: 1.4,
    ease: 'power3.out',
    onUpdate: () => (shown.value = render(state.t)),
    onComplete: () => (shown.value = null),
  })
}

const inView = ref(false)
useIntersectionObserver(el, ([entry]) => (inView.value = !!entry?.isIntersecting), { threshold: 0.6 })

// Hold at zero until it is seen, then count once. Motion off (or never on) shows the final value.
watch([loaded, motionOn, inView], ([ready, on, seen]) => {
  if (!ready) return
  if (!on) {
    tween?.kill()
    shown.value = null
    return
  }
  if (played) return
  if (seen) play()
  else shown.value = render(0)
})

onBeforeUnmount(() => tween?.kill())
</script>

<template>
  <span ref="el"><span class="sr-only">{{ value }}</span><span aria-hidden="true">{{ shown ?? value }}</span></span>
</template>
