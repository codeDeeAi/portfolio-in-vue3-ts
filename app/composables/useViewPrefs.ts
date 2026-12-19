import { computed } from 'vue'

export type MetroSkin = 'transit' | 'night' | 'ink'

interface ViewPrefs {
  /** The visitor's own choice from the header switch. null = not chosen yet (motion on). */
  motion: 'on' | 'off' | null
  barDismissed: boolean
  /** The visitor's chosen Metro skin; null = Transit by day, Night service when the OS is dark. */
  skin: MetroSkin | null
  metroSound: boolean
  /** Metro station codes this visitor has stopped at. */
  metroSeen: string[]
}

const STORAGE_KEY = 'ab:view-prefs:v1'

/**
 * Preferences shared by every view: the motion switch, the first-visit bar and the Metro skin.
 * Server render and first client render use the defaults; the saved values load on app:mounted
 * (plugins/view-prefs.client.ts) so hydration never mismatches.
 */
export function useViewPrefs() {
  const prefs = useState<ViewPrefs>('view-prefs', () => ({ motion: null, barDismissed: false, skin: null, metroSeen: [], metroSound: false }))
  const loaded = useState('view-prefs-loaded', () => false)
  const osReduced = useState('os-reduced-motion', () => false)
  const osDark = useState('os-dark', () => false)

  /** Motion runs unless the visitor switched it off or their system asks for reduced motion. */
  const motionOn = computed(() => !osReduced.value && prefs.value.motion !== 'off')

  /** The Metro skin to show: the visitor's choice, else day or night service from the OS setting. */
  const metroSkin = computed<MetroSkin>(() => prefs.value.skin ?? (osDark.value ? 'night' : 'transit'))

  function save() {
    if (!import.meta.client) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs.value))
    } catch {
      // Private mode or storage full: the choice lasts for this visit only.
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) prefs.value = { ...prefs.value, ...JSON.parse(raw) }
    } catch {
      // Ignore unreadable storage and keep the defaults.
    }
    loaded.value = true
  }

  function toggleMotion() {
    prefs.value.motion = motionOn.value ? 'off' : 'on'
    save()
  }

  function dismissBar() {
    prefs.value.barDismissed = true
    save()
  }

  function setSkin(skin: MetroSkin) {
    prefs.value.skin = skin
    save()
  }

  function setSound(on: boolean) {
    prefs.value.metroSound = on
    save()
  }

  function markSeen(code: string) {
    if (prefs.value.metroSeen.includes(code)) return
    prefs.value.metroSeen = [...prefs.value.metroSeen, code]
    save()
  }

  function resetSeen() {
    prefs.value.metroSeen = []
    save()
  }

  return { prefs, loaded, osReduced, osDark, motionOn, metroSkin, toggleMotion, dismissBar, setSkin, setSound, markSeen, resetSeen, load }
}
