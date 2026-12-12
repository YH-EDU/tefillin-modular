import { useEffect, useMemo } from 'react'
import { getParsha } from '../data/parshiyot'
import type { TefillinState } from '../hooks/useTefillinState'
import { renderHandKlafCanvas, renderKlafCanvas } from './klafArt'

/** Large, legible view of the unrolled parchment with the full parsha text. */
export function KlafViewer({ state }: { state: TefillinState }) {
  const id = state.klafOpen && !state.practice ? state.drawnParsha : null
  const yad = state.kind === 'yad'
  const order = state.order
  const src = useMemo(() => {
    if (!id) return null
    if (yad) {
      return renderHandKlafCanvas(
        order.map((pid) => {
          const q = getParsha(pid)
          return { label: q.label, verses: q.verses }
        }),
        2800,
      ).toDataURL('image/png')
    }
    const p = getParsha(id)
    return renderKlafCanvas(p.label, p.verses, 2000).toDataURL('image/png')
  }, [id, yad, order])

  useEffect(() => {
    if (!id) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') state.setKlafOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [id, state])

  if (!id || !src) return null
  return (
    <div className="klaf-viewer" role="dialog" aria-label="הקלף במלואו" onClick={() => state.setKlafOpen(false)}>
      <button type="button" className="klaf-close" onClick={() => state.setKlafOpen(false)}>
        סגירה ✕
      </button>
      <img src={src} alt={'הקלף: ' + getParsha(id).label} onClick={(e) => e.stopPropagation()} />
    </div>
  )
}
