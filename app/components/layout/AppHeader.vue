<script setup lang="ts">
const links = [
  { label: 'Work', href: '/#work' },
  { label: 'Products', href: '/#products' },
  { label: 'Experience', href: '/#experience' },
]

const { motionOn, osReduced, toggleMotion } = useViewPrefs()
</script>

<template>
  <header class="site-header">
    <div class="wrap">
      <a class="mark" href="/#top">Adeola Bada <span>/ backend</span></a>
      <nav class="nav" aria-label="Sections">
        <a v-for="link in links" :key="link.href" :href="link.href">{{ link.label }}</a>
        <button
          type="button"
          class="tool"
          aria-label="Motion"
          :aria-pressed="motionOn"
          :disabled="osReduced"
          :title="osReduced ? 'Your system asks for reduced motion, so motion stays off' : 'Turn the animations on or off'"
          @click="toggleMotion"
        >
          <span class="switch" :class="{ on: motionOn }" aria-hidden="true" />
          <span class="hide-sm" aria-hidden="true">Motion {{ motionOn ? 'on' : 'off' }}</span>
        </button>
        <NuxtLink class="tool" to="/views">View<span class="hide-sm">: Standard</span> ▾</NuxtLink>
        <a class="cta" href="/#contact">Contact</a>
      </nav>
    </div>
  </header>
</template>
