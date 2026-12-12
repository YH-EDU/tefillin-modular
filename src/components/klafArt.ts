import { CanvasTexture } from 'three'

export const KLAF_W = 1.2
export const KLAF_H = 0.94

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
  ctx.font = '700 ' + 62 * s + 'px "Frank Ruhl Libre", "David Libre", "Times New Roman", serif'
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
    ctx.font = '500 ' + size + 'px "Frank Ruhl Libre", "David Libre", "Times New Roman", serif'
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
  const tex = new CanvasTexture(renderKlafCanvas(label, verses, 1600))
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}
