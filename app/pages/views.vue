<script setup lang="ts">
useSeoMeta({
  title: 'Switch view · Adeola Bada',
  description: 'Read the portfolio as a standard page, a metro map or a terminal.',
  robots: 'noindex, follow',
})

const { motionOn, osReduced, toggleMotion, dismissBar } = useViewPrefs()
// Anyone who reaches this page has found the other views, so the first-visit bar can go.
onMounted(dismissBar)
</script>

<template>
  <div>
    <header class="site-header">
      <div class="wrap">
        <NuxtLink class="mark" to="/">Adeola Bada <span>/ backend</span></NuxtLink>
        <nav class="nav" aria-label="Back"><NuxtLink class="tool" to="/">✕ Back to the page</NuxtLink></nav>
      </div>
    </header>
    <main class="wrap views">
      <div class="head">
        <span class="label">Switch view</span>
        <h1>Same work, three ways to read it.</h1>
        <p>Every view has the same case studies and numbers. Your choice of motion and Metro skin is remembered on this device.</p>
      </div>

      <div class="view-cards">
        <article class="view-card">
          <div class="art std" aria-hidden="true">
            <span /><span /><span /><span />
            <svg viewBox="0 0 120 120" :class="{ calm: !motionOn }"><g stroke="currentColor" stroke-opacity=".45"><path d="M60 60 L24 30 M60 60 L100 34 M60 60 L92 96 M60 60 L22 92 M24 30 L100 34" /></g><circle cx="60" cy="60" r="8" /><circle cx="24" cy="30" r="5" /><circle cx="100" cy="34" r="5" /><circle cx="92" cy="96" r="5" /><circle cx="22" cy="92" r="5" /></svg>
          </div>
          <h2>Standard <span class="label">default</span></h2>
          <p>The full page: case studies, numbers, products and contact. Calm keeps it still; In motion adds live diagrams and counters.</p>
          <div class="motion-row">
            <span class="label">Motion</span>
            <button type="button" class="tool" :aria-pressed="motionOn" :disabled="osReduced" @click="toggleMotion">
              <span class="switch" :class="{ on: motionOn }" aria-hidden="true" />{{ motionOn ? 'In motion' : 'Calm' }}
            </button>
          </div>
          <NuxtLink class="btn solid" to="/">Open Standard →</NuxtLink>
        </article>

        <article class="view-card">
          <div class="art metro-art" aria-hidden="true">
            <svg viewBox="0 0 320 150"><path d="M24 110 H130 L170 70 H300" stroke="#e5484d" /><path d="M80 22 V68 L130 110 V136" stroke="#2b7fff" /><path d="M200 20 L170 70 L200 132" stroke="#f5a524" /><g fill="#fff" stroke="#1d1a33" stroke-width="3"><circle cx="130" cy="110" r="8" /><circle cx="170" cy="70" r="8" /><circle cx="56" cy="110" r="6" /><circle cx="250" cy="70" r="6" /></g></svg>
          </div>
          <h2>Metro <span class="label">playful</span></h2>
          <p>Ride the career line. Every role and product is a station. Comes in Transit, Night service and Ink · spring skins.</p>
          <NuxtLink class="btn solid" to="/metro">Board the Metro →</NuxtLink>
        </article>

        <article class="view-card">
          <div class="art cli" aria-hidden="true">$ whoami<br>adeola · backend engineer<br>$ ls work/<br>nxtevent  celebut  kouture<br>$ <b>_</b></div>
          <h2>Terminal <span class="label">for engineers</span></h2>
          <p>Type help, ls work or cat celebut, the way you would explore a server.</p>
          <NuxtLink class="btn solid" to="/terminal">Open Terminal →</NuxtLink>
        </article>
      </div>
    </main>
  </div>
</template>

<style scoped>
.views { padding-block: 56px 72px; display: grid; gap: 32px; }
.views h1 { font-size: clamp(2.2rem, 5vw, 3.4rem); font-weight: 750; font-stretch: 88%; letter-spacing: -0.025em; line-height: 1.04; }
.view-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.view-card { display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px solid var(--rule); border-radius: 10px; background: var(--surface); }
.view-card h2 { display: flex; justify-content: space-between; align-items: baseline; font-size: 22px; font-weight: 700; font-stretch: 92%; }
.view-card p { color: var(--ink-2); font-size: 14px; flex: 1; }
.view-card .btn { justify-content: center; }
.art { height: 150px; border-radius: 6px; overflow: hidden; position: relative; }
.art.std { background: var(--paper); color: var(--accent); }
.art.std span { position: absolute; left: 18px; height: 8px; border-radius: 2px; background: var(--rule); }
.art.std span:nth-child(1) { top: 22px; width: 38%; height: 12px; background: var(--ink); }
.art.std span:nth-child(2) { top: 42px; width: 28%; height: 12px; background: var(--accent); }
.art.std span:nth-child(3) { top: 70px; width: 42%; }
.art.std span:nth-child(4) { top: 84px; width: 36%; }
.art.std svg { position: absolute; right: 14px; top: 16px; width: 118px; height: 118px; fill: currentColor; transition: opacity 0.2s; }
.art.std svg.calm { opacity: 0.3; }
.art.metro-art { background: #fbf4e4; }
.art.metro-art svg { width: 100%; height: 100%; }
.art.metro-art path { fill: none; stroke-width: 8; stroke-linecap: round; stroke-linejoin: round; }
.art.cli { background: #0b1218; color: #4cc27c; font: 500 12px/1.7 var(--f-mono); padding: 18px; white-space: pre; }
.art.cli b { background: #4cc27c; color: #0b1218; font-weight: 500; }
.motion-row { display: flex; align-items: center; gap: 10px; border-top: 1px dashed var(--rule); padding-top: 12px; }
.motion-row .tool { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 12px; font: 500 12px/1 var(--f-mono); color: var(--ink-2); background: var(--surface); border: 1px solid var(--rule); border-radius: 4px; cursor: pointer; }
@media (max-width: 860px) { .view-cards { grid-template-columns: minmax(0, 1fr); } }
</style>
