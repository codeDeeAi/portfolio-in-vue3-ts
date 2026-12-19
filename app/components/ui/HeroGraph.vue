<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useIntersectionObserver, useMediaQuery } from '@vueuse/core'
import type * as THREE_NS from 'three'
import { mapEdges, mapNodes } from '~/data/systemMap'

/*
  The hero's 3D service map. Three.js loads only on wide screens, after the page has painted
  and once the map is on screen. Motion on: it turns slowly and requests (amber) flow along
  the wires. Motion off: it stays still and only moves when dragged. Phones never load it.
*/

const wrap = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const labelEls = ref<HTMLElement[]>([])
const hovered = ref<number | null>(null)
const ready = ref(false)
const failed = ref(false)

const wide = useMediaQuery('(min-width: 1100px)')
const inView = ref(false)
useIntersectionObserver(wrap, ([e]) => (inView.value = !!e?.isIntersecting), { threshold: 0.1 })
const { motionOn, loaded } = useViewPrefs()

const info = computed(() => {
  const n = hovered.value === null ? null : mapNodes[hovered.value]
  return n
    ? { kicker: n.kicker, title: n.name, text: n.note }
    : { kicker: 'System map', title: `${mapNodes.length} services, ${mapEdges.length} connections`, text: 'Hover a node to see what it does. Drag to turn the map.' }
})

type Three = typeof THREE_NS
let three: Three | undefined
let renderer: THREE_NS.WebGLRenderer | undefined
let scene: THREE_NS.Scene | undefined
let camera: THREE_NS.PerspectiveCamera | undefined
let controls: { update: () => boolean; dispose: () => void; autoRotate: boolean } | undefined
let raf = 0
let needsRender = true
const disposables: { dispose: () => void }[] = []
const nodeMeshes: THREE_NS.Mesh[] = []
const hitMeshes: THREE_NS.Mesh[] = []
const edgeLines: { line: THREE_NS.Line; a: number; b: number }[] = []
const packets: { mesh: THREE_NS.Mesh; e: number; t: number; s: number; dir: 1 | -1 }[] = []
const colorMq = shallowRef<MediaQueryList>()

function cssColor(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v || fallback
}

function palette() {
  return {
    accent: cssColor('--accent', '#1f4fd8'),
    signal: cssColor('--signal', '#b86e00'),
    node: cssColor('--ink-3', '#6f7f8a'),
    wire: cssColor('--accent', '#1f4fd8'),
  }
}

function applyColors() {
  if (!three) return
  const c = palette()
  nodeMeshes.forEach((m, i) => {
    const mat = m.material as THREE_NS.MeshBasicMaterial
    mat.color.set(i === hovered.value ? c.signal : mapNodes[i]?.core ? c.accent : c.node)
  })
  edgeLines.forEach(({ line, a, b }) => {
    const mat = line.material as THREE_NS.LineBasicMaterial
    const on = hovered.value !== null && (a === hovered.value || b === hovered.value)
    mat.color.set(on ? c.signal : c.wire)
    mat.opacity = on ? 0.95 : 0.35
  })
  packets.forEach((p) => (p.mesh.material as THREE_NS.MeshBasicMaterial).color.set(c.signal))
  needsRender = true
}

async function init() {
  if (renderer || !canvas.value || !wrap.value) return
  try {
    three = await import('three')
    const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
    const T = three
    const el = wrap.value
    if (!canvas.value || !el) return

    renderer = new T.WebGLRenderer({ canvas: canvas.value, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    scene = new T.Scene()
    camera = new T.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(0.9, 0.5, 4.6)

    const oc = new OrbitControls(camera, canvas.value)
    oc.enableZoom = false
    oc.enablePan = false
    oc.enableDamping = true
    oc.autoRotateSpeed = 0.55
    oc.addEventListener('change', () => (needsRender = true))
    controls = oc

    const group = new T.Group()
    scene.add(group)
    const pos = mapNodes.map((n) => new T.Vector3(...n.p))

    // Faint orbit rings give the map depth.
    for (const tilt of [0, Math.PI / 2]) {
      const pts = new T.EllipseCurve(0, 0, 1.3, 1.3).getPoints(96).map((p) => new T.Vector3(p.x, p.y, 0))
      const g = new T.BufferGeometry().setFromPoints(pts)
      const m = new T.LineBasicMaterial({ color: 0x86a8ff, transparent: true, opacity: 0.18 })
      const ring = new T.LineLoop(g, m)
      ring.rotation.x = tilt
      group.add(ring)
      disposables.push(g, m)
    }

    for (const [aId, bId] of mapEdges) {
      const a = mapNodes.findIndex((n) => n.id === aId)
      const b = mapNodes.findIndex((n) => n.id === bId)
      const g = new T.BufferGeometry().setFromPoints([pos[a]!, pos[b]!])
      const m = new T.LineBasicMaterial({ transparent: true, opacity: 0.35 })
      const line = new T.Line(g, m)
      group.add(line)
      edgeLines.push({ line, a, b })
      disposables.push(g, m)
    }

    const hitGeo = new T.SphereGeometry(0.17, 12, 12)
    const hitMat = new T.MeshBasicMaterial({ visible: false })
    disposables.push(hitGeo, hitMat)
    mapNodes.forEach((n, i) => {
      const g = new T.SphereGeometry(n.core ? 0.11 : 0.065, 24, 24)
      const m = new T.MeshBasicMaterial()
      const mesh = new T.Mesh(g, m)
      mesh.position.copy(pos[i]!)
      group.add(mesh)
      nodeMeshes.push(mesh)
      const hit = new T.Mesh(hitGeo, hitMat)
      hit.position.copy(pos[i]!)
      hit.userData.index = i
      group.add(hit)
      hitMeshes.push(hit)
      disposables.push(g, m)
    })

    const pGeo = new T.SphereGeometry(0.03, 12, 12)
    disposables.push(pGeo)
    for (let i = 0; i < 16; i++) {
      const m = new T.MeshBasicMaterial()
      const mesh = new T.Mesh(pGeo, m)
      group.add(mesh)
      disposables.push(m)
      packets.push({ mesh, e: i % edgeLines.length, t: Math.random(), s: 0.25 + Math.random() * 0.35, dir: Math.random() > 0.5 ? 1 : -1 })
    }
    placePackets()

    applyColors()
    colorMq.value = window.matchMedia('(prefers-color-scheme: dark)')
    colorMq.value.addEventListener('change', applyColors)

    resize()
    window.addEventListener('resize', resize)
    canvas.value.addEventListener('pointermove', onPointer)
    canvas.value.addEventListener('pointerleave', () => setHover(null))
    ready.value = true
    loop()
  } catch {
    failed.value = true // No WebGL: the page reads fine without the map.
  }
}

function placePackets() {
  for (const p of packets) {
    const edge = edgeLines[p.e]
    if (!edge) continue
    const a = nodeMeshes[edge.a]!.position
    const b = nodeMeshes[edge.b]!.position
    const t = p.dir > 0 ? p.t : 1 - p.t
    p.mesh.position.lerpVectors(a, b, t)
  }
}

function resize() {
  if (!renderer || !camera || !wrap.value) return
  const { clientWidth: w, clientHeight: h } = wrap.value
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  needsRender = true
}

const ray = { caster: undefined as THREE_NS.Raycaster | undefined, v: undefined as THREE_NS.Vector2 | undefined }
function onPointer(e: PointerEvent) {
  if (!three || !camera || !canvas.value) return
  const r = canvas.value.getBoundingClientRect()
  ray.caster ??= new three.Raycaster()
  ray.v ??= new three.Vector2()
  ray.v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
  ray.caster.setFromCamera(ray.v, camera)
  const hit = ray.caster.intersectObjects(hitMeshes, false)[0]
  setHover(hit ? (hit.object.userData.index as number) : null)
}

function setHover(i: number | null) {
  if (hovered.value === i) return
  hovered.value = i
  applyColors()
}

let last = 0
function loop(now = performance.now()) {
  raf = requestAnimationFrame(loop)
  if (!renderer || !scene || !camera || !controls) return
  const dt = Math.min(0.05, (now - last) / 1000 || 0)
  last = now
  const moving = motionOn.value
  controls.autoRotate = moving
  if (controls.update()) needsRender = true
  if (moving) {
    for (const p of packets) {
      p.t += p.s * dt
      if (p.t > 1) {
        p.t = 0
        p.e = Math.floor(Math.random() * edgeLines.length)
        p.dir = Math.random() > 0.5 ? 1 : -1
      }
    }
    placePackets()
    needsRender = true
  }
  if (!needsRender) return
  needsRender = false
  renderer.render(scene, camera)
  placeLabels()
}

function placeLabels() {
  if (!camera || !wrap.value) return
  const w = wrap.value.clientWidth
  const h = wrap.value.clientHeight
  const v = new three!.Vector3()
  nodeMeshes.forEach((m, i) => {
    const el = labelEls.value[i]
    if (!el) return
    m.getWorldPosition(v)
    const depth = v.clone().applyMatrix4(camera!.matrixWorldInverse).z
    v.project(camera!)
    el.style.transform = `translate(${((v.x + 1) / 2) * w + 12}px, ${((1 - v.y) / 2) * h - 8}px)`
    el.style.opacity = String(Math.max(0.35, Math.min(1, 1.9 + depth * 0.32)))
  })
}

function stopLoop() {
  cancelAnimationFrame(raf)
  raf = 0
}

function dispose() {
  stopLoop()
  window.removeEventListener('resize', resize)
  colorMq.value?.removeEventListener('change', applyColors)
  controls?.dispose()
  disposables.forEach((d) => d.dispose())
  renderer?.dispose()
  renderer = undefined
}

// Start once it is wide, on screen and the saved preferences have loaded; pause off screen.
watch([wide, inView, loaded], ([w, seen, ok]) => {
  if (!ok || !w) {
    stopLoop()
    return
  }
  if (!seen) {
    stopLoop()
    return
  }
  if (!renderer) {
    // Wait for the browser to be idle so the map never competes with first paint.
    const start = () => void init()
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 1500 })
    else setTimeout(start, 300)
  } else if (!raf) {
    needsRender = true
    loop()
  }
})

onMounted(() => document.addEventListener('visibilitychange', onVisibility))
function onVisibility() {
  if (document.hidden) stopLoop()
  else if (renderer && inView.value && !raf) loop()
}
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisibility)
  dispose()
})
</script>

<template>
  <figure
    ref="wrap"
    class="hero-graph"
    :class="{ ready, failed }"
    role="img"
    aria-label="3D map of backend services I have built: API gateway, ledger, wallets, payouts, webhooks, job queue, Redis, PostgreSQL, AI model router and realtime"
  >
    <canvas ref="canvas" aria-hidden="true" />
    <div class="hg-labels" aria-hidden="true">
      <span v-for="n in mapNodes" :key="n.id" ref="labelEls" :class="{ core: n.core }">{{ n.name }}</span>
    </div>
    <figcaption class="hg-info" aria-hidden="true">
      <span class="label">{{ info.kicker }}</span>
      <b>{{ info.title }}</b>
      <span>{{ info.text }}</span>
    </figcaption>
  </figure>
</template>
