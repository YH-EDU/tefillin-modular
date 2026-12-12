import { CanvasTexture } from 'three'

export const KLAF_W = 1.62
export const KLAF_H = 1.22

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? line + ' ' + word : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

/** Draws the whole parsha (every verse) on a parchment, shrinking the font until it all fits. */
export function renderKlafCanvas(label: string, verses: string[], width = 1400): HTMLCanvasElement {
  const height = Math.round((width * KLAF_H) / KLAF_W)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const s = width / 1400
  ctx.fillStyle = '#f3e6c8'
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = '#b99a62'
  ctx.lineWidth = 6 * s
  ctx.strokeRect(22 * s, 22 * s, width - 44 * s, height - 44 * s)
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#5a3d18'
  ctx.font = '700 ' + 62 * s + 'px "Stam Ashkenaz CLM", "Frank Ruhl Libre", "Times New Roman", serif'
  ctx.fillText(label, width / 2, 82 * s)
  ctx.strokeStyle = '#b99a62'
  ctx.lineWidth = 3 * s
  ctx.beginPath()
  ctx.moveTo(width * 0.3, 132 * s)
  ctx.lineTo(width * 0.7, 132 * s)
  ctx.stroke()

  const text = verses.join(' ')
  const marginX = 80 * s
  const top = 165 * s
  const bottom = height - 55 * s
  const avail = bottom - top
  const maxW = width - marginX * 2
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#16100a'
  let size = 70 * s
  let lines: string[] = []
  for (; size > 18 * s; size -= 1.5 * s) {
    ctx.font = '500 ' + size + 'px "Stam Ashkenaz CLM", "Frank Ruhl Libre", "Times New Roman", serif'
    lines = wrap(ctx, text, maxW)
    if (lines.length * size * 1.42 <= avail) break
  }
  const lh = size * 1.42
  const used = lines.length * lh
  let y = top + Math.max(0, (avail - used) / 2) + size * 0.95
  for (const l of lines) {
    ctx.fillText(l, width - marginX, y)
    y += lh
  }
  return canvas
}

export function makeKlafTexture(label: string, verses: string[]): CanvasTexture {
  const tex = new CanvasTexture(renderKlafCanvas(label, verses, 2400))
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

export const HAND_W = 2.7
export const HAND_H = 1.02

/** The hand parchment: all four parshiot side by side, read from the right, each with a small heading. */
export function renderHandKlafCanvas(
  sections: { label: string; verses: string[] }[],
  width = 2400,
): HTMLCanvasElement {
  const height = Math.round((width * HAND_H) / HAND_W)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const s = width / 2400
  ctx.fillStyle = '#f3e6c8'
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = '#b99a62'
  ctx.lineWidth = 6 * s
  ctx.strokeRect(20 * s, 20 * s, width - 40 * s, height - 40 * s)

  const n = sections.length
  const pad = 46 * s
  const colW = (width - pad * 2) / n
  const top = 112 * s
  const bottom = height - 50 * s
  const avail = bottom - top
  const inner = colW - 40 * s
  ctx.direction = 'rtl'

  let size = 34 * s
  const layouts: string[][] = []
  for (; size > 10 * s; size -= 0.5 * s) {
    ctx.font = '500 ' + size + 'px "Stam Ashkenaz CLM", "Frank Ruhl Libre", "Times New Roman", serif'
    layouts.length = 0
    let fits = true
    for (const sec of sections) {
      const lines = wrap(ctx, sec.verses.join(' '), inner)
      layouts.push(lines)
      if (lines.length * size * 1.38 > avail) fits = false
    }
    if (fits) break
  }

  sections.forEach((sec, i) => {
    const right = width - pad - i * colW
    if (i > 0) {
      ctx.strokeStyle = '#c9ab72'
      ctx.lineWidth = 2.5 * s
      ctx.beginPath()
      ctx.moveTo(right, 40 * s)
      ctx.lineTo(right, height - 40 * s)
      ctx.stroke()
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#5a3d18'
    ctx.font = '700 ' + 40 * s + 'px "Stam Ashkenaz CLM", "Frank Ruhl Libre", "Times New Roman", serif'
    ctx.fillText(sec.label, right - colW / 2, 68 * s)
    ctx.fillStyle = '#16100a'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'alphabetic'
    ctx.font = '500 ' + size + 'px "Stam Ashkenaz CLM", "Frank Ruhl Libre", "Times New Roman", serif'
    const lh = size * 1.38
    let y = top + size * 0.95
    for (const l of layouts[i] ?? []) {
      ctx.fillText(l, right - 20 * s, y)
      y += lh
    }
  })
  return canvas
}

export function makeHandKlafTexture(sections: { label: string; verses: string[] }[]): CanvasTexture {
  const tex = new CanvasTexture(renderHandKlafCanvas(sections, 3600))
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}
