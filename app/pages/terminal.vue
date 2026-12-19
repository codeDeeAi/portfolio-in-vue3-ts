<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { personal, results } from '~/data/personal'
import { currentRoles } from '~/data/experience'
import { caseStudies } from '~/data/caseStudies'
import { products } from '~/data/projects'
import { coreStack, stackGroups } from '~/data/skills'

useSeoMeta({
  title: 'Terminal view · Adeola Bada',
  description: 'Explore my work the way you would explore a server.',
  robots: 'noindex, follow',
})

type Tone = 'text' | 'muted' | 'ok' | 'key' | 'warn'
interface Line { text: string; tone?: Tone; indent?: boolean; href?: string }
interface Entry { cmd: string; out: Line[] }

const entries = ref<Entry[]>([])
const input = ref('')
const log = ref<HTMLElement | null>(null)
const field = ref<HTMLInputElement | null>(null)
const exitTo = ref(false)

const COMMANDS: [string, string][] = [
  ['whoami', 'who you are talking to'],
  ['now', 'what I am working on'],
  ['ls work', 'list case studies'],
  ['cat <name>', 'read one, e.g. cat celebut'],
  ['ls products', 'what I build for myself'],
  ['results', 'the numbers'],
  ['stack', 'languages and tools'],
  ['education', 'degrees'],
  ['contact', 'how to reach me'],
  ['clear', 'clear the screen'],
  ['metro', 'switch to the Metro view'],
  ['exit', 'pick another view'],
]
const chips = ['help', 'whoami', 'now', 'ls work', 'cat celebut', 'results', 'sudo hire-me']

function run(raw: string): Line[] {
  const [name = '', ...args] = raw.trim().split(/\s+/)
  const arg = (args[0] ?? '').replace(/\/$/, '').replace(/^(work|products)\//, '')
  switch (name.toLowerCase()) {
    case '':
      return []
    case 'help':
      return [{ text: 'Commands:', tone: 'muted' }, ...COMMANDS.map(([c, d]) => ({ text: `${c.padEnd(14)}${d}`, indent: true }))]
    case 'whoami':
      return [{ text: `${personal.name} · ${personal.title}` }, { text: personal.lede, tone: 'muted' }]
    case 'now':
      return [
        { text: `${currentRoles.primary.company} · ${currentRoles.primary.role}`, tone: 'ok' },
        ...currentRoles.also.map((r) => ({ text: `also: ${r.company} · ${r.role}`, tone: 'muted' as Tone })),
        { text: personal.status, tone: 'warn' },
      ]
    case 'ls':
      if (arg === 'products') return [{ text: products.map((p) => `${p.name.toLowerCase()}/`).join('    '), tone: 'key' }]
      if (arg === '' || arg === 'work') return [{ text: caseStudies.map((c) => `${c.id}/`).join('    '), tone: 'key' }, { text: 'try: cat celebut', tone: 'muted' }]
      return [{ text: `ls: ${arg}: No such directory`, tone: 'warn' }]
    case 'cat':
    case 'open': {
      const cs = caseStudies.find((c) => c.id === arg || c.id.startsWith(arg))
      const p = products.find((x) => x.name.toLowerCase() === arg)
      if (arg && cs) {
        const lines: Line[] = [{ text: cs.meta, tone: 'muted' }, { text: cs.title, tone: 'ok' }, { text: cs.summary }]
        for (const r of cs.rows) {
          if (r.items) lines.push({ text: `${r.label.toLowerCase()}:`, tone: 'key' }, ...r.items.map((t) => ({ text: `· ${t}`, indent: true })))
          else lines.push({ text: `${r.label.toLowerCase()}: ${r.text}`, tone: r.result ? 'warn' : 'text' })
        }
        lines.push({ text: `stack: ${cs.stack.join(' · ')}`, tone: 'muted' })
        if (cs.link) lines.push({ text: cs.link.label, tone: 'key', href: cs.link.url })
        return lines
      }
      if (arg && p) return [{ text: `${p.name} · ${p.statusLabel}`, tone: 'ok' }, { text: p.summary }, { text: p.urlLabel, tone: 'key', href: p.url }]
      return [{ text: `cat: ${arg || '<name>'}: not found. Try ls work`, tone: 'warn' }]
    }
    case 'results':
      return results.map((r) => ({ text: `${r.value.padEnd(8)}${r.label}  (${r.source})`, tone: r.highlight ? 'warn' : 'text' }))
    case 'stack':
      return [{ text: `core      ${coreStack.join(' · ')}`, tone: 'ok' }, ...stackGroups.map((g) => ({ text: `${g.label.toLowerCase().padEnd(10)}${g.items.join(' · ')}`, tone: 'muted' as Tone }))]
    case 'education':
      return [{ text: `${personal.degree.title} · ${personal.degree.school} · ${personal.degree.year}`, tone: 'ok' }, { text: personal.degree.grade, tone: 'warn' }]
    case 'contact':
      return [
        { text: personal.contact.text },
        { text: personal.email, tone: 'key', href: `mailto:${personal.email}` },
        ...personal.socials.map((s) => ({ text: s.name.toLowerCase(), tone: 'key' as Tone, href: s.url })),
      ]
    case 'sudo':
      return [{ text: '[sudo] permission granted: hiring is a valid request.', tone: 'ok' }, { text: 'Run contact to continue.', tone: 'muted' }]
    case 'metro':
    case 'standard':
      exitTo.value = true
      setTimeout(() => navigateTo(name.toLowerCase() === 'metro' ? '/metro' : '/'), 500)
      return [{ text: `switching to the ${name.toLowerCase()} view…`, tone: 'muted' }]
    case 'exit':
    case 'logout':
      exitTo.value = true
      setTimeout(() => navigateTo('/views'), 600)
      return [{ text: 'logout · opening the view picker…', tone: 'muted' }]
    default:
      return [{ text: `zsh: command not found: ${name}. Type help.`, tone: 'warn' }]
  }
}

async function exec(cmd: string) {
  if (cmd.trim().toLowerCase() === 'clear') entries.value = []
  else entries.value = [...entries.value, { cmd, out: run(cmd) }].slice(-30)
  input.value = ''
  await nextTick()
  log.value?.scrollTo({ top: log.value.scrollHeight })
}
</script>

<template>
  <div class="term">
    <header class="t-top">
      <span class="t-dots" aria-hidden="true"><i /><i /><i /></span>
      <span class="t-path">adeola@portfolio: ~</span>
      <NuxtLink class="t-exit" to="/views">Switch view</NuxtLink>
    </header>

    <main class="t-main" @click.self="field?.focus()">
      <h1 class="sr-only">Adeola Bada's portfolio as a terminal</h1>
      <div ref="log" class="t-log" aria-live="polite">
        <pre class="t-banner" aria-hidden="true"> █████╗ ██████╗
██╔══██╗██╔══██╗   {{ personal.name }} · {{ personal.title }}
███████║██████╔╝   {{ coreStack.join(' · ') }}
██╔══██║██╔══██╗   {{ personal.status }}
██║  ██║██████╔╝
╚═╝  ╚═╝╚═════╝    Type <b>help</b>, or tap a command below.</pre>
        <p class="sr-only">{{ personal.name }}, {{ personal.title }}. Type help, or use the command buttons.</p>
        <div v-for="(e, i) in entries" :key="i" class="t-entry">
          <p><span class="ok">adeola@portfolio</span><span class="muted">:</span><span class="key">~</span><span class="muted">$ </span>{{ e.cmd }}</p>
          <p v-for="(l, j) in e.out" :key="j" :class="[l.tone ?? 'text', { indent: l.indent }]">
            <a v-if="l.href" :href="l.href" target="_blank" rel="noopener noreferrer">{{ l.text }}</a>
            <template v-else>{{ l.text }}</template>
          </p>
        </div>
      </div>

      <div class="t-chips" aria-label="Quick commands">
        <button v-for="c in chips" :key="c" type="button" @click="exec(c)">{{ c }}</button>
      </div>

      <form class="t-form" @submit.prevent="exec(input)">
        <label for="t-in"><span class="ok">adeola@portfolio</span>:<span class="key">~</span><span class="muted">$</span></label>
        <input id="t-in" ref="field" v-model="input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="try: ls work" :disabled="exitTo">
        <button type="submit">↵ run</button>
      </form>
    </main>
  </div>
</template>

<style scoped>
.term { --bg: #070c10; --panel: #0b1218; --line: #22313c; --text: #e4ebf0; --muted: #9aaab5; --ok: #4cc27c; --key: #86a8ff; --warn: #f2b04a;
  min-height: 100vh; display: flex; flex-direction: column; background: var(--bg); color: var(--text); font: 400 14px/1.65 var(--f-mono); color-scheme: dark; }
.t-top { display: flex; align-items: center; gap: 12px; padding: 12px clamp(16px, 4vw, 64px); }
.t-dots { display: flex; gap: 8px; }
.t-dots i { width: 12px; height: 12px; border-radius: 50%; background: #e5484d; }
.t-dots i:nth-child(2) { background: var(--warn); }
.t-dots i:nth-child(3) { background: var(--ok); }
.t-path { color: var(--muted); flex: 1; }
.t-exit { color: var(--muted); font-size: 12px; text-decoration: none; border: 1px solid var(--line); border-radius: 4px; padding: 10px 12px; }
.t-exit:hover { color: var(--text); border-color: var(--key); }
.t-main { flex: 1; display: flex; flex-direction: column; gap: 14px; padding: 0 clamp(16px, 4vw, 64px) 24px; min-height: 0; }
.t-log { flex: 1; min-height: 320px; max-height: calc(100vh - 220px); overflow-y: auto; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); padding: 18px 20px; }
.t-banner { margin: 0 0 10px; color: var(--ok); font: 500 13px/1.25 var(--f-mono); white-space: pre; overflow-x: auto; }
.t-banner b { color: var(--warn); font-weight: 500; }
.t-log p { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.t-entry { margin-bottom: 8px; }
.indent { padding-left: 16px; }
.text { color: var(--text); }
.muted { color: var(--muted); }
.ok { color: var(--ok); }
.key, .key a { color: var(--key); }
.warn { color: var(--warn); }
.t-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.t-chips button { min-height: 40px; padding: 0 12px; border: 1px solid var(--line); border-radius: 4px; background: transparent; color: #c9d4db; font: 500 13px var(--f-mono); cursor: pointer; }
.t-chips button:hover { border-color: var(--ok); color: var(--ok); }
.t-form { display: flex; align-items: center; gap: 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); padding: 0 8px 0 16px; min-height: 52px; }
.t-form:focus-within { border-color: var(--ok); }
.t-form label { white-space: nowrap; }
.t-form input { flex: 1; min-width: 0; min-height: 48px; border: 0; background: transparent; color: var(--text); font: 400 16px var(--f-mono); caret-color: var(--ok); }
.t-form input:focus { outline: none; }
.t-form button { min-height: 40px; padding: 0 12px; border: 1px solid var(--ok); border-radius: 4px; background: transparent; color: var(--ok); font: 500 12px var(--f-mono); cursor: pointer; }
@media (max-width: 560px) { .t-form label { display: none; } .t-banner { font-size: 9px; } }
</style>
