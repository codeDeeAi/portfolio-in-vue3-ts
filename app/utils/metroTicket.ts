import type { MetroSkin } from '~/composables/useViewPrefs'

/*
  Draws the completion ticket as a 1200×630 PNG (the size social sites use for link previews)
  so a visitor can download or share it. Drawn on a canvas: no server, no image service.
*/

const THEMES: Record<MetroSkin, { bg: string; ink: string; muted: string; accent: string; title: string; stamp: string; font: string }> = {
  transit: { bg: '#fbf4e4', ink: '#1d1a33', muted: '#4f4a66', accent: '#e5484d', title: 'ADEOLA METRO · DAY PASS', stamp: 'LINE COMPLETE', font: '"DotGothic16", monospace' },
  night: { bg: '#0e1024', ink: '#e8e6ff', muted: '#a7a3c8', accent: '#ffc857', title: 'ADEOLA METRO · NIGHT SERVICE', stamp: 'LINE COMPLETE', font: '"DotGothic16", monospace' },
  ink: { bg: '#f2ead8', ink: '#1b1712', muted: '#5a5045', accent: '#a8261c', title: 'THE INK LINE · SPRING', stamp: '完 · ALL SEALS', font: '"Shippori Mincho B1", Georgia, serif' },
}

export async function drawMetroTicket(skin: MetroSkin, stops: string[], url: string): Promise<Blob | null> {
  const t = THEMES[skin]
  await document.fonts?.ready
  const c = document.createElement('canvas')
  c.width = 1200
  c.height = 630
  const g = c.getContext('2d')
  if (!g) return null

  g.fillStyle = t.bg
  g.fillRect(0, 0, 1200, 630)
  // Perforated ticket edge
  g.fillStyle = t.ink
  g.fillRect(0, 0, 1200, 14)
  g.fillRect(0, 616, 1200, 14)
  g.fillStyle = t.bg
  for (let y = 40; y < 600; y += 28) {
    g.beginPath()
    g.arc(880, y, 5, 0, Math.PI * 2)
    g.fill()
  }
  g.strokeStyle = t.ink
  g.setLineDash([2, 12])
  g.beginPath()
  g.moveTo(880, 30)
  g.lineTo(880, 600)
  g.stroke()
  g.setLineDash([])

  g.fillStyle = t.muted
  g.font = `28px ${t.font}`
  g.fillText(t.title, 64, 90)
  g.fillStyle = t.ink
  g.font = `bold 72px ${t.font}`
  g.fillText(`${stops.length}/${stops.length} stations`, 64, 190)

  // The route: a line through every stop
  g.strokeStyle = t.accent
  g.lineWidth = 10
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(80, 270)
  g.lineTo(800, 270)
  g.stroke()
  stops.forEach((name, i) => {
    const x = 80 + (720 / (stops.length - 1)) * i
    g.fillStyle = t.bg
    g.strokeStyle = t.ink
    g.lineWidth = 4
    g.beginPath()
    g.arc(x, 270, 11, 0, Math.PI * 2)
    g.fill()
    g.stroke()
    g.save()
    g.translate(x - 4, 300)
    g.rotate(Math.PI / 4)
    g.fillStyle = t.ink
    g.font = `20px ${t.font}`
    g.fillText(name, 0, 0)
    g.restore()
  })

  g.fillStyle = t.muted
  g.font = `24px ${t.font}`
  g.fillText(`Ridden ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${url}`, 64, 570)

  // Stub
  g.save()
  g.translate(1040, 315)
  g.rotate(-0.12)
  g.strokeStyle = t.accent
  g.lineWidth = 5
  g.strokeRect(-130, -70, 260, 140)
  g.fillStyle = t.accent
  g.font = `bold 30px ${t.font}`
  g.textAlign = 'center'
  g.fillText(t.stamp, 0, -8)
  g.font = `22px ${t.font}`
  g.fillText('ADMIT ONE CHAT', 0, 34)
  g.restore()

  return new Promise((resolve) => c.toBlob(resolve, 'image/png'))
}
