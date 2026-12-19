<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

// A split-flap departure-board word: letters shuffle and settle left to right when the text
// changes. Motion off shows the new text at once. Screen readers get the plain text.
const props = defineProps<{ text: string }>()
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const shown = ref(props.text.split(''))
let timer: ReturnType<typeof setInterval> | undefined

const { motionOn, loaded } = useViewPrefs()

watch(
  () => props.text,
  (text) => {
    clearInterval(timer)
    const target = text.split('')
    if (!loaded.value || !motionOn.value) {
      shown.value = target
      return
    }
    const start = performance.now()
    timer = setInterval(() => {
      const t = performance.now() - start
      shown.value = target.map((c, i) => (c === ' ' || t > 140 + i * 45 ? c : CHARS[Math.floor(Math.random() * CHARS.length)]!))
      if (t > 140 + target.length * 45) clearInterval(timer)
    }, 45)
  },
)

onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <span class="flap"><span class="sr-only">{{ text }}</span><span v-for="(c, i) in shown" :key="i" class="flap-c" :class="{ sp: c === ' ' }" aria-hidden="true">{{ c }}</span></span>
</template>
