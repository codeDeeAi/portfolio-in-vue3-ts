<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { caseStudies } from '~/data/caseStudies'

/*
  A sticky index beside the case studies (wide screens only). GSAP ScrollTrigger tracks how far
  each case study has been read: the active one is marked and its bar fills as you scroll.
  The fill follows the scroll position, so it is not autonomous motion and works with motion off.
*/
const active = ref(0)
const progress = ref<number[]>(caseStudies.map(() => 0))
let triggers: { kill: () => void }[] = []

onMounted(async () => {
  if (!window.matchMedia('(min-width: 1100px)').matches) return
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  triggers = caseStudies.map((c, i) =>
    ScrollTrigger.create({
      trigger: `#${c.id}`,
      start: 'top 45%',
      end: 'bottom 45%',
      onUpdate: (self) => {
        progress.value[i] = self.progress
      },
      onToggle: (self) => {
        if (self.isActive) active.value = i
      },
    }),
  )
})

onBeforeUnmount(() => triggers.forEach((t) => t.kill()))
</script>

<template>
  <section id="work" class="block" aria-labelledby="h-work">
    <SectionHead
      id="h-work"
      label="Selected work"
      title="Case studies"
      text="What each product needed, what I built, and what it shows. Each one also has its own page."
    />
    <div class="work-grid">
      <nav class="work-index" aria-label="Case studies">
        <ol>
          <li v-for="(c, i) in caseStudies" :key="c.id" :class="{ on: i === active }">
            <a :href="`#${c.id}`" :aria-current="i === active ? 'location' : undefined">
              <span class="wi-n">0{{ i + 1 }}</span>
              <span class="wi-t">{{ c.meta.split(' · ')[0] }}</span>
              <span class="wi-bar" aria-hidden="true"><i :style="{ transform: `scaleX(${progress[i]})` }" /></span>
            </a>
          </li>
        </ol>
      </nav>
      <div>
        <CaseStudyCard v-for="study in caseStudies" :key="study.id" :study="study" />
      </div>
    </div>
  </section>
</template>
