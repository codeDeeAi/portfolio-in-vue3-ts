import { watchEffect } from 'vue'

export default defineNuxtPlugin((nuxtApp) => {
  const { load, osReduced, osDark, motionOn } = useViewPrefs()

  nuxtApp.hook('app:mounted', () => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    osReduced.value = mq.matches
    mq.addEventListener('change', (e) => (osReduced.value = e.matches))
    const dark = window.matchMedia('(prefers-color-scheme: dark)')
    osDark.value = dark.matches
    dark.addEventListener('change', (e) => (osDark.value = e.matches))
    load()

    // One class on <html> lets the CSS stop every decorative animation at once.
    watchEffect(() => document.documentElement.classList.toggle('motion-off', !motionOn.value))
  })
})
