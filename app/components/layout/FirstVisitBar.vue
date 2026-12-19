<script setup lang="ts">
// Shown once, after the saved preferences load, so the page is never blocked by a choice.
const { prefs, loaded, dismissBar } = useViewPrefs()
</script>

<template>
  <div v-if="loaded && !prefs.barDismissed" class="visit-bar" role="region" aria-label="Other ways to read this portfolio">
    <div class="wrap">
      <span class="label new">New</span>
      <span class="msg">This portfolio also comes as a <b>metro map</b> and a <b>terminal</b>.</span>
      <span class="pills">
        <NuxtLink class="pill" to="/metro" @click="dismissBar">Ride the Metro</NuxtLink>
        <NuxtLink class="pill mono" to="/terminal" @click="dismissBar">$ open terminal</NuxtLink>
      </span>
      <button type="button" class="x" aria-label="Dismiss and keep reading this page" @click="dismissBar">✕</button>
    </div>
  </div>
</template>
