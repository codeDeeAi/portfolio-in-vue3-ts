<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'

// With motion on, the diagram draws itself the first time it is seen, then a request packet
// walks the path while the caption names each hop. Motion off leaves the static drawing.
const STEPS = [
  '1 · Planner asks for a change',
  '2 · Router picks the cheapest capable model',
  '3 · Tools read only what this planner may see',
  '4 · A preview comes back: nothing written yet',
  '5 · Planner confirms or discards',
  '6 · Action layer runs it, 60 seconds to undo',
]
const ROUTE: [number, number][] = [[105, 50], [340, 50], [575, 50], [575, 166], [340, 166], [105, 166]]

const svg = ref<SVGSVGElement | null>(null)
const step = ref('')
const inView = ref(false)
useIntersectionObserver(svg, ([e]) => (inView.value = !!e?.isIntersecting), { threshold: 0.4 })

const { motionOn, loaded } = useViewPrefs()

let intro: gsap.core.Timeline | undefined
let loop: gsap.core.Timeline | undefined
let drawn = false
let starting = false

async function start() {
  const root = svg.value
  if (!root || starting) return
  starting = true
  const { gsap } = await import('gsap')
  starting = false
  const packet = root.querySelector('.packet')
  const q = (sel: string) => root.querySelectorAll(sel)

  loop = gsap.timeline({ repeat: -1, repeatDelay: 1.4, paused: true })
  const lp = loop
  lp.set(packet, { attr: { cx: ROUTE[0]![0], cy: ROUTE[0]![1] }, opacity: 1 })
  ROUTE.forEach((_, i) => {
    lp.call(() => (step.value = STEPS[i] ?? ''))
    const next = ROUTE[i + 1]
    if (next) lp.to(packet, { attr: { cx: next[0], cy: next[1] }, duration: 0.9, ease: 'power2.inOut' }, '+=0.7')
  })
  lp.to({}, { duration: 1.6 })

  if (drawn) {
    if (inView.value) loop.play()
    return
  }
  intro = gsap
    .timeline({ onComplete: () => { drawn = true; gsap.set(q('rect.box'), { clearProps: 'strokeDasharray,strokeDashoffset' }); if (inView.value) loop?.play() } })
    .fromTo(q('rect.box'), { strokeDasharray: 1, strokeDashoffset: 1, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 1, duration: 0.7, stagger: 0.08, ease: 'power2.inOut' })
    .fromTo(q('text'), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.02 }, '-=0.5')
    .fromTo(q('path.w'), { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.06 }, '-=0.3')
}

async function stopAll() {
  intro?.kill()
  loop?.kill()
  intro = loop = undefined
  step.value = ''
  const root = svg.value
  if (!root) return
  const { gsap } = await import('gsap')
  gsap.set(root.querySelectorAll('rect.box, text, path.w'), { clearProps: 'all' })
  gsap.set(root.querySelector('.packet'), { opacity: 0 })
  drawn = true
}

watch([loaded, motionOn, inView], ([ready, on, seen]) => {
  if (!ready) return
  if (!on) {
    if (intro || loop) void stopAll()
    return
  }
  if (!seen) {
    loop?.pause()
    return
  }
  if (!intro && !loop) void start()
  else if (drawn) loop?.play()
})

onBeforeUnmount(() => {
  intro?.kill()
  loop?.kill()
})
</script>

<template>
  <figure class="diagram">
    <svg
      ref="svg"
      viewBox="0 0 680 222"
      role="img"
      aria-label="Nimi request flow: the planner's message goes to a classifier and model router, then a tool loop. Write tools produce a proposed change that the planner confirms before the action layer runs it."
    >
      <defs>
        <marker id="nimi-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="ah" /></marker>
        <marker id="nimi-ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="ah hot" /></marker>
      </defs>

      <text class="s" x="575" y="16" text-anchor="middle">read tools answer directly</text>

      <rect class="box" x="10" y="24" width="190" height="52" rx="4" pathLength="1" />
      <text class="t" x="105" y="46" text-anchor="middle">Planner</text>
      <text class="s" x="105" y="62" text-anchor="middle">chat · voice · streamed reply</text>
      <path class="w" d="M200 50 H243" marker-end="url(#nimi-a)" />

      <rect class="box core" x="245" y="24" width="190" height="52" rx="4" pathLength="1" />
      <text class="t" x="340" y="46" text-anchor="middle">Classifier → model router</text>
      <text class="s" x="340" y="62" text-anchor="middle">cheapest capable · fallback</text>
      <path class="w" d="M435 50 H478" marker-end="url(#nimi-a)" />

      <rect class="box core" x="480" y="24" width="190" height="52" rx="4" pathLength="1" />
      <text class="t" x="575" y="46" text-anchor="middle">Tool loop</text>
      <text class="s" x="575" y="62" text-anchor="middle">~20 tools · permission-filtered</text>

      <path class="w hot" d="M575 76 V138" marker-end="url(#nimi-ah)" />
      <text class="s" x="584" y="112">write tools</text>

      <rect class="box hot" x="480" y="140" width="190" height="52" rx="4" pathLength="1" />
      <text class="t" x="575" y="162" text-anchor="middle">Proposed change</text>
      <text class="s" x="575" y="178" text-anchor="middle">preview · nothing written</text>
      <path class="w hot" d="M480 166 H437" marker-end="url(#nimi-ah)" />

      <rect class="box hot" x="245" y="140" width="190" height="52" rx="4" pathLength="1" />
      <text class="t" x="340" y="162" text-anchor="middle">Planner confirms</text>
      <text class="s" x="340" y="178" text-anchor="middle">or discards</text>
      <path class="w hot" d="M245 166 H202" marker-end="url(#nimi-ah)" />

      <rect class="box" x="10" y="140" width="190" height="52" rx="4" pathLength="1" />
      <text class="t" x="105" y="162" text-anchor="middle">Action layer</text>
      <text class="s" x="105" y="178" text-anchor="middle">normal services · 60s undo</text>

      <circle class="packet" cx="105" cy="50" r="5" opacity="0" />

      <text class="s" x="10" y="214">Every model call is costed and written to a usage ledger.</text>
    </svg>
    <figcaption>
      <span class="label">Fig. 1 · Nimi request flow</span>
      <span class="label step" aria-hidden="true">{{ step }}</span>
      <span class="label" style="color: var(--signal)">— write path</span>
    </figcaption>
  </figure>
</template>
