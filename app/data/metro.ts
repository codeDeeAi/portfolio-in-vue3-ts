import { caseStudies, type CaseRow } from './caseStudies'
import { experiences } from './experience'
import { products } from './projects'

/*
  The Metro view only adds a map layout. Every word on a station comes from the same data
  as the Standard page (case studies, experience, products), so one edit updates both.
*/

export type LineId = 'career' | 'contract' | 'products'

export const lines: { id: LineId; name: string; path: string }[] = [
  { id: 'career', name: 'Career line', path: 'M70 470 H270 L350 390 V250 L450 150 H680' },
  { id: 'contract', name: 'Contract line', path: 'M500 150 V330 L560 390 H700' },
  { id: 'products', name: 'Products line', path: 'M680 150 H740 L780 190 V300' },
]

type Source =
  | { kind: 'case'; id: string }
  | { kind: 'exp'; company: string }
  | { kind: 'product'; name: string }
  | { kind: 'nimi' }

interface StationDef {
  code: string
  name: string
  line: LineId
  x: number
  y: number
  /** Which side of the dot the label sits on. */
  label: 'top' | 'bottom' | 'left' | 'right'
  tag: string
  /** Years the station was open, for the timeline slider. */
  from: number
  to: number
  source: Source
  transfer?: LineId
}

export interface Station extends StationDef {
  /** URL part of the station's own page: /metro/<slug>. */
  slug: string
  when: string
  role: string
  text: string
  facts: string[]
  /** The full story, shown on the station page as platform boards. */
  rows: CaseRow[]
  stack: string[]
  external?: { label: string; href: string }
}

const defs: StationDef[] = [
  { code: 'C01', from: 2019, to: 2021, name: 'Longbridge', line: 'career', x: 100, y: 470, label: 'bottom', tag: '2019', source: { kind: 'exp', company: 'Freelance' } },
  { code: 'C02', from: 2021, to: 2021, name: 'DueDash', line: 'career', x: 220, y: 470, label: 'bottom', tag: '2021', source: { kind: 'exp', company: 'DueDash' } },
  { code: 'C03', from: 2021, to: 2026, name: 'Silky Systems', line: 'career', x: 350, y: 390, label: 'right', tag: '2021', source: { kind: 'case', id: 'silky-systems' } },
  { code: 'C04', from: 2023, to: 2025, name: 'Weeshr', line: 'career', x: 350, y: 290, label: 'left', tag: '2023', source: { kind: 'case', id: 'weeshr' } },
  { code: 'C05', from: 2024, to: 2026, name: 'Kouture Konect', line: 'career', x: 500, y: 150, label: 'top', tag: '2024', source: { kind: 'case', id: 'kouture-konect' }, transfer: 'contract' },
  { code: 'C06', from: 2026, to: 2026, name: 'Celebut', line: 'career', x: 680, y: 150, label: 'top', tag: 'now', source: { kind: 'case', id: 'celebut' }, transfer: 'products' },
  { code: 'X01', from: 2025, to: 2026, name: 'NxtEvent', line: 'contract', x: 500, y: 300, label: 'right', tag: '2025', source: { kind: 'case', id: 'nxtevent' } },
  { code: 'X02', from: 2025, to: 2026, name: 'Nimi AI', line: 'contract', x: 680, y: 390, label: 'bottom', tag: '2025', source: { kind: 'nimi' } },
  { code: 'P01', from: 2026, to: 2026, name: 'Flowtali', line: 'products', x: 780, y: 230, label: 'left', tag: 'live', source: { kind: 'product', name: 'Flowtali' } },
  { code: 'P02', from: 2026, to: 2026, name: 'Ruvian', line: 'products', x: 780, y: 300, label: 'left', tag: 'beta', source: { kind: 'product', name: 'Ruvian' } },
]

const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

function resolve(d: StationDef): Station {
  const s = d.source
  const slug = slugify(d.name)
  if (s.kind === 'case' || s.kind === 'nimi') {
    const cs = caseStudies.find((c) => c.id === (s.kind === 'nimi' ? 'nxtevent' : s.id))
    if (!cs) throw new Error(`Metro: no case study for ${d.code}`)
    const [, when = '', role = ''] = cs.meta.split(' · ')
    const external = cs.link ? { label: cs.link.label, href: cs.link.url } : undefined
    if (s.kind === 'nimi') {
      const nimi = cs.rows.find((r) => r.label === 'Nimi')
      return { ...d, slug, when: 'Inside NxtEvent', role: 'AI assistant that asks before it acts', text: nimi?.text ?? '', facts: [], rows: nimi ? [{ ...nimi, label: 'How it works' }] : [], stack: ['OpenAI', 'Gemini', 'Laravel'], external }
    }
    const facts = cs.rows.filter((r) => r.result).map((r) => r.text ?? '').filter(Boolean)
    return { ...d, slug, when, role, text: cs.summary, facts, rows: cs.rows, stack: cs.stack, external }
  }
  if (s.kind === 'exp') {
    const e = experiences.find((x) => x.company.startsWith(s.company))
    if (!e) throw new Error(`Metro: no experience for ${d.code}`)
    return { ...d, slug, when: e.period, role: e.role, text: `${e.company} · ${e.location}`, facts: [], rows: [], stack: [] }
  }
  const p = products.find((x) => x.name === s.name)
  if (!p) throw new Error(`Metro: no product for ${d.code}`)
  return {
    ...d, slug, when: p.footnote, role: p.statusLabel, text: p.summary, facts: [],
    rows: [{ label: 'Features', items: p.features }], stack: p.stack, external: { label: p.urlLabel, href: p.url },
  }
}

export const stations: Station[] = defs.map(resolve)

/** The stations of one line, in riding order. */
export const lineStops = (line: LineId) => stations.filter((s) => s.line === line)
export const firstYear = Math.min(...stations.map((s) => s.from))
export const lastYear = Math.max(...stations.map((s) => s.to))
export const lineNames: Record<LineId, string> = { career: 'Career line', contract: 'Contract line', products: 'Products line' }
