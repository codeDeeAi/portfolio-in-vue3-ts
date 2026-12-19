import type { MetroSkin } from '~/composables/useViewPrefs'

/*
  The "Take the train" scene: a driver's-cab view down a straight track, built with Three.js.
  One unit is one metre. The train runs toward −Z; station i's stopping point is at stopZ(i).
  This module only draws; the page owns the timetable (speed, stops, dwell) and calls
  setPosition() each frame. Three.js is imported lazily by the page, so this file takes it in.
*/

type Three = typeof import('three')

export const SPACING = 360
export const START_Z = 40
export const stopZ = (i: number) => -(i + 1) * SPACING

interface Palette {
  sky: number; fog: number; ground: number; ballast: number; rail: number; sleeper: number
  buildings: number[]; window: number; lit: number; litStrength: number
  platform: number; edge: number; canopy: number; pole: number
  signBg: string; signInk: string; signSub: string; font: string
  sun: number; hemiSky: number; hemiGround: number; sunStrength: number
}

const PALETTES: Record<MetroSkin, Palette> = {
  transit: {
    sky: 0xf4e7cf, fog: 0xf1e3c8, ground: 0xc9bf9f, ballast: 0x8d8579, rail: 0x6c6f7a, sleeper: 0x5b4a3c,
    buildings: [0xd8c6a5, 0xc9a98a, 0xb8b4a6, 0xe2d4b8, 0xa99c8a, 0xcfb79a], window: 0x2e3550, lit: 0xffd27a, litStrength: 0,
    platform: 0xcdc6b8, edge: 0xf5a524, canopy: 0x1d1a33, pole: 0x3b3a4a,
    signBg: '#1d1a33', signInk: '#fbf4e4', signSub: '#f5a524', font: '"DotGothic16", monospace',
    sun: 0xfff1d6, hemiSky: 0xfff6e6, hemiGround: 0x8a7d66, sunStrength: 1.6,
  },
  night: {
    sky: 0x0b0d22, fog: 0x0e1024, ground: 0x16182e, ballast: 0x24263d, rail: 0x8e93b8, sleeper: 0x1c1b2c,
    buildings: [0x1b1e3e, 0x22254a, 0x191b35, 0x262a52, 0x1e2142], window: 0x0c0d1c, lit: 0xffc857, litStrength: 1.1,
    platform: 0x2a2d52, edge: 0xffc857, canopy: 0x07081a, pole: 0x4a4e78,
    signBg: '#07081a', signInk: '#ffc857', signSub: '#a7a3c8', font: '"DotGothic16", monospace',
    sun: 0x9fa8ff, hemiSky: 0x5a5f9e, hemiGround: 0x0b0c1a, sunStrength: 0.5,
  },
  ink: {
    sky: 0xf2ead8, fog: 0xf2ead8, ground: 0xe6dcc5, ballast: 0xb5aa95, rail: 0x1b1712, sleeper: 0x3a3229,
    buildings: [0x1b1712, 0x2b251e, 0x3a3229, 0x4a4136], window: 0x6a5f50, lit: 0xa8261c, litStrength: 0,
    platform: 0xd9cbb0, edge: 0xa8261c, canopy: 0x1b1712, pole: 0x1b1712,
    signBg: '#f2ead8', signInk: '#1b1712', signSub: '#a8261c', font: '"Shippori Mincho B1", Georgia, serif',
    sun: 0xffffff, hemiSky: 0xffffff, hemiGround: 0xd9cbb0, sunStrength: 1.0,
  },
}

/** A deterministic random so the city looks the same every visit. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function windowTextures(T: Three) {
  const make = (lit: boolean) => {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 128
    const g = c.getContext('2d')!
    g.fillStyle = lit ? '#000' : '#fff'
    g.fillRect(0, 0, 64, 128)
    const r = rng(7)
    for (let y = 6; y < 124; y += 12) {
      for (let x = 6; x < 60; x += 14) {
        const on = r() > 0.55
        g.fillStyle = lit ? (on ? '#fff' : '#000') : on ? '#9aa3b8' : '#5a6070'
        g.fillRect(x, y, 8, 7)
      }
    }
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.magFilter = T.NearestFilter
    return t
  }
  return { map: make(false), emissive: make(true) }
}

export interface CabScene {
  setPosition(z: number, speed: number, time: number): void
  setSkin(skin: MetroSkin): void
  resize(): void
  render(): void
  dispose(): void
}

export async function createCabScene(T: Three, canvas: HTMLCanvasElement, names: { name: string; code: string; line: string }[], skin: MetroSkin, light: boolean): Promise<CabScene> {
  const renderer = new T.WebGLRenderer({ canvas, antialias: !light, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, light ? 1.25 : 1.75))
  renderer.outputColorSpace = T.SRGBColorSpace

  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(62, 1, 0.1, 900)
  camera.position.set(-0.35, 2.6, START_Z)

  const hemi = new T.HemisphereLight(0xffffff, 0x888888, 1.2)
  const sun = new T.DirectionalLight(0xffffff, 1.4)
  sun.position.set(-30, 60, 20)
  scene.add(hemi, sun)

  const END = stopZ(names.length - 1) - 500
  const LENGTH = START_Z + 200 - END
  const midZ = (START_Z + 200 + END) / 2
  const disposables: { dispose(): void }[] = []
  const track = <D extends { dispose(): void }>(d: D) => (disposables.push(d), d)

  // Ground and the ballast bed
  const groundMat = track(new T.MeshLambertMaterial())
  const ground = new T.Mesh(track(new T.PlaneGeometry(600, LENGTH)), groundMat)
  ground.rotation.x = -Math.PI / 2
  ground.position.z = midZ
  const ballastMat = track(new T.MeshLambertMaterial())
  const ballast = new T.Mesh(track(new T.BoxGeometry(4.2, 0.3, LENGTH)), ballastMat)
  ballast.position.set(0, 0.15, midZ)
  scene.add(ground, ballast)

  // Rails
  const railMat = track(new T.MeshStandardMaterial({ metalness: 0.8, roughness: 0.35 }))
  const railGeo = track(new T.BoxGeometry(0.08, 0.16, LENGTH))
  for (const x of [-0.72, 0.72]) {
    const rail = new T.Mesh(railGeo, railMat)
    rail.position.set(x, 0.46, midZ)
    scene.add(rail)
  }

  // Sleepers: one instanced mesh, every 0.9 m
  const sleeperMat = track(new T.MeshLambertMaterial())
  const sleeperCount = Math.floor(LENGTH / 0.9)
  const sleepers = new T.InstancedMesh(track(new T.BoxGeometry(2.6, 0.12, 0.26)), sleeperMat, sleeperCount)
  const m = new T.Matrix4()
  for (let i = 0; i < sleeperCount; i++) sleepers.setMatrixAt(i, m.makeTranslation(0, 0.34, START_Z + 200 - i * 0.9))
  scene.add(sleepers)

  // Catenary poles with arms, and the contact wire
  const poleMat = track(new T.MeshLambertMaterial())
  const poleCount = Math.floor(LENGTH / 45)
  const poles = new T.InstancedMesh(track(new T.BoxGeometry(0.22, 6.4, 0.22)), poleMat, poleCount)
  const arms = new T.InstancedMesh(track(new T.BoxGeometry(3.4, 0.1, 0.1)), poleMat, poleCount)
  for (let i = 0; i < poleCount; i++) {
    const z = START_Z + 200 - i * 45
    poles.setMatrixAt(i, m.makeTranslation(-3.1, 3.2, z))
    arms.setMatrixAt(i, m.makeTranslation(-1.5, 6.1, z))
  }
  const wireMat = track(new T.LineBasicMaterial())
  const wire = new T.Line(track(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 5.95, START_Z + 200), new T.Vector3(0, 5.95, END)])), wireMat)
  scene.add(poles, arms, wire)

  // The city: instanced blocks either side, with window textures that glow at night
  const tex = windowTextures(T)
  disposables.push(tex.map, tex.emissive)
  const buildingMat = track(new T.MeshLambertMaterial({ map: tex.map, emissiveMap: tex.emissive }))
  const r = rng(42)
  const blocks: { x: number; z: number; w: number; h: number; d: number }[] = []
  for (let z = START_Z + 160; z > END; z -= 9 + r() * 10) {
    for (const side of [-1, 1]) {
      if (r() < 0.18) continue
      const w = 7 + r() * 10
      const d = 7 + r() * 9
      const h = 6 + r() ** 2 * (light ? 26 : 38)
      const x = side * (14 + w / 2 + r() * 18)
      blocks.push({ x, z, w, h, d })
      if (!light && r() < 0.5) blocks.push({ x: side * (48 + r() * 50), z: z - r() * 8, w: 10 + r() * 14, h: 12 + r() * 50, d: 10 + r() * 10 })
    }
  }
  const buildings = new T.InstancedMesh(track(new T.BoxGeometry(1, 1, 1)), buildingMat, blocks.length)
  const s = new T.Matrix4()
  blocks.forEach((b, i) => buildings.setMatrixAt(i, m.makeTranslation(b.x, b.h / 2, b.z).multiply(s.makeScale(b.w, b.h, b.d))))
  scene.add(buildings)

  // Platforms: slab, yellow edge, canopy on pillars, a hanging name sign and lamps
  const platformMat = track(new T.MeshLambertMaterial())
  const edgeMat = track(new T.MeshLambertMaterial())
  const canopyMat = track(new T.MeshLambertMaterial())
  const lampMat = track(new T.MeshBasicMaterial({ color: 0xfff2c8 }))
  const slabGeo = track(new T.BoxGeometry(6, 1.1, 90))
  const edgeGeo = track(new T.BoxGeometry(0.4, 0.04, 90))
  const roofGeo = track(new T.BoxGeometry(6.6, 0.25, 60))
  const pillarGeo = track(new T.BoxGeometry(0.25, 3.6, 0.25))
  const lampGeo = track(new T.BoxGeometry(0.9, 0.08, 0.3))
  const signGeo = track(new T.PlaneGeometry(4.2, 1.05))
  const signMats: InstanceType<Three['MeshBasicMaterial']>[] = []
  names.forEach((_, i) => {
    const z = stopZ(i)
    const g = new T.Group()
    g.position.z = z - 10
    const slab = new T.Mesh(slabGeo, platformMat)
    slab.position.set(5.2, 0.55, 0)
    const edge = new T.Mesh(edgeGeo, edgeMat)
    edge.position.set(2.45, 1.12, 0)
    const roof = new T.Mesh(roofGeo, canopyMat)
    roof.position.set(5.4, 4.9, 0)
    g.add(slab, edge, roof)
    for (let k = -2; k <= 2; k++) {
      const p = new T.Mesh(pillarGeo, canopyMat)
      p.position.set(6.6, 2.9, k * 12)
      const lamp = new T.Mesh(lampGeo, lampMat)
      lamp.position.set(4.4, 4.72, k * 12 + 6)
      g.add(p, lamp)
    }
    const signMat = track(new T.MeshBasicMaterial({ transparent: true }))
    signMats.push(signMat)
    for (const sz of [-4, 26]) {
      const sign = new T.Mesh(signGeo, signMat)
      sign.position.set(4.3, 3.9, sz)
      g.add(sign)
    }
    scene.add(g)
  })

  async function paint(skinId: MetroSkin) {
    const p = PALETTES[skinId]
    scene.background = new T.Color(p.sky)
    scene.fog = new T.Fog(p.fog, skinId === 'ink' ? 40 : 60, skinId === 'night' ? 260 : 340)
    hemi.color.set(p.hemiSky)
    hemi.groundColor.set(p.hemiGround)
    sun.color.set(p.sun)
    sun.intensity = p.sunStrength
    groundMat.color.set(p.ground)
    ballastMat.color.set(p.ballast)
    railMat.color.set(p.rail)
    sleeperMat.color.set(p.sleeper)
    poleMat.color.set(p.pole)
    wireMat.color.set(p.pole)
    platformMat.color.set(p.platform)
    edgeMat.color.set(p.edge)
    canopyMat.color.set(p.canopy)
    buildingMat.emissive.set(p.lit)
    buildingMat.emissiveIntensity = p.litStrength
    lampMat.color.set(skinId === 'night' ? 0xfff2c8 : skinId === 'ink' ? 0xa8261c : 0xffffff)
    const c = new T.Color()
    const rc = rng(9)
    blocks.forEach((_, i) => buildings.setColorAt(i, c.set(p.buildings[Math.floor(rc() * p.buildings.length)]!)))
    if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true

    await document.fonts?.load(`40px ${p.font}`).catch(() => [])
    names.forEach((st, i) => {
      const cv = document.createElement('canvas')
      cv.width = 1024
      cv.height = 256
      const g = cv.getContext('2d')!
      g.fillStyle = p.signBg
      g.fillRect(0, 0, 1024, 256)
      g.fillStyle = p.signSub
      g.fillRect(0, 216, 1024, 40)
      g.fillStyle = p.signInk
      g.textAlign = 'center'
      g.font = `bold 108px ${p.font}`
      g.fillText(st.name, 512, 140, 960)
      g.fillStyle = p.signBg
      g.font = `28px ${p.font}`
      g.fillText(`${st.code} · ${st.line}`, 512, 246)
      if (skinId === 'ink') {
        g.strokeStyle = p.signInk
        g.lineWidth = 8
        g.strokeRect(4, 4, 1016, 208)
      }
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      signMats[i]!.map?.dispose()
      signMats[i]!.map = t
      signMats[i]!.needsUpdate = true
    })
  }
  await paint(skin)

  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w / h < 1 ? 78 : 62
    camera.updateProjectionMatrix()
  }
  resize()

  return {
    setPosition(z, speed, time) {
      // A little sway and bounce that grows with speed; the rail joints click every 18 m.
      const k = Math.min(1, speed / 26)
      camera.position.z = z
      camera.position.x = -0.35 + Math.sin(time * 0.9) * 0.05 * k
      camera.position.y = 2.6 + Math.sin(time * 7.3) * 0.012 * k + (Math.abs(((z % 18) + 18) % 18) < 0.6 ? 0.01 * k : 0)
      camera.rotation.z = Math.sin(time * 0.6) * 0.006 * k
      camera.rotation.x = -0.035
    },
    setSkin: (sk) => void paint(sk),
    resize,
    render: () => renderer.render(scene, camera),
    dispose() {
      signMats.forEach((mt) => mt.map?.dispose())
      disposables.forEach((d) => d.dispose())
      sleepers.dispose()
      poles.dispose()
      arms.dispose()
      buildings.dispose()
      renderer.dispose()
    },
  }
}
