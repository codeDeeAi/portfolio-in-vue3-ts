/*
  Station chimes and announcements for the Metro view. Off by default; nothing plays until the
  visitor turns sound on (that click also unlocks audio in the browser). The chime is synthesised
  with the Web Audio API, so there are no sound files to download. Announcements use the
  browser's own speech voice, when it has one.
*/

let ctx: AudioContext | undefined

function chime() {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  const now = ctx.currentTime
  // Two soft bell tones, high then low, like a platform door chime.
  ;[659.25, 523.25].forEach((freq, i) => {
    const osc = ctx!.createOscillator()
    const gain = ctx!.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    const t = now + i * 0.32
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.18, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9)
    osc.connect(gain).connect(ctx!.destination)
    osc.start(t)
    osc.stop(t + 0.95)
  })
}

function announce(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.rate = 1
  u.pitch = 1
  window.speechSynthesis.speak(u)
}

export function useMetroSound() {
  const { prefs, setSound } = useViewPrefs()

  function arrive(name: string, role: string) {
    if (!import.meta.client || !prefs.value.metroSound) return
    chime()
    setTimeout(() => announce(`Now arriving: ${name}. ${role}.`), 700)
  }

  function toggle() {
    const on = !prefs.value.metroSound
    setSound(on)
    if (on) chime()
    else if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }

  return { arrive, toggle }
}
