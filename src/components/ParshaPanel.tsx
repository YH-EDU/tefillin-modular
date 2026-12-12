import { useRef, useState } from 'react'
import { getParsha, METHOD_LABEL, PARSHIYOT, type ParshaId } from '../data/parshiyot'
import type { TefillinState } from '../hooks/useTefillinState'

declare global {
  interface Window {
    __dragParsha?: ParshaId | null
  }
}

export function ParshaPanel({ state }: { state: TefillinState }) {
  const [drag, setDrag] = useState<{ id: ParshaId; x: number; y: number } | null>(null)
  const start = useRef<{ id: ParshaId; x: number; y: number; moved: boolean } | null>(null)
  const selected = state.selectedParsha ? getParsha(state.selectedParsha) : null
  const placedCount = state.placed.filter(Boolean).length

  const onPointerDown = (e: React.PointerEvent, id: ParshaId) => {
    if (state.placed.includes(id)) return
    start.current = { id, x: e.clientX, y: e.clientY, moved: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current
    if (!s) return
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 6) {
      s.moved = true
      window.__dragParsha = s.id
      state.selectParsha(s.id)
    }
    if (s.moved) setDrag({ id: s.id, x: e.clientX, y: e.clientY })
  }
  const onPointerUp = (e: React.PointerEvent, id: ParshaId) => {
    const s = start.current
    start.current = null
    if (!s) return
    if (s.moved) {
      setDrag(null)
      // Let the 3D slot under the pointer receive the drop first.
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const canvas = el instanceof HTMLCanvasElement
      const badge = el instanceof Element ? el.closest('.slot-badge') : null
      if (badge) {
        badge.dispatchEvent(
          new PointerEvent('pointerup', { bubbles: true, clientX: e.clientX, clientY: e.clientY }),
        )
      } else if (canvas) {
        const target = document.elementFromPoint(e.clientX, e.clientY)
        target?.dispatchEvent(
          new PointerEvent('pointerup', { bubbles: true, clientX: e.clientX, clientY: e.clientY }),
        )
      }
      window.setTimeout(() => {
        window.__dragParsha = null
      }, 50)
    } else {
      state.selectParsha(state.selectedParsha === id ? null : id)
    }
  }

  return (
    <aside className="parsha-panel" aria-label="פרשיות">
      <div className="tray">
        <div className="tray-head">
          <h2>פרשיות</h2>
          <span className="tray-count">{placedCount}/4</span>
          <button type="button" className="reset-btn" onClick={state.resetParshiot} disabled={placedCount === 0}>
            איפוס
          </button>
        </div>
        <p className="tray-help">
          {state.opened
            ? state.kind === 'rosh'
              ? 'לחצו על פרשה ואז על הבית שלה, או גררו אותה אל הבית. לחיצה על פרשה שהוכנסה מוציאה אותה.'
              : 'לחצו על פרשה ואז על המקום שלה בקלף, או גררו אותה לשם. לחיצה על פרשה שהונחה מוציאה אותה.'
            : 'לחצו «פתח» כדי לפתוח את התפילין ולהכניס את הפרשיות.'}
        </p>
        <div className="tray-cards">
          {PARSHIYOT.map((p) => {
            const used = state.placed.includes(p.id)
            const on = state.selectedParsha === p.id
            return (
              <button
                key={p.id}
                type="button"
                className={`parsha-card${on ? ' on' : ''}${used ? ' used' : ''}`}
                aria-pressed={on}
                disabled={used}
                onPointerDown={(e) => onPointerDown(e, p.id)}
                onPointerMove={onPointerMove}
                onPointerUp={(e) => onPointerUp(e, p.id)}
                onPointerCancel={() => {
                  start.current = null
                  setDrag(null)
                  window.__dragParsha = null
                }}
              >
                <span className="roll" aria-hidden="true" />
                <span className="parsha-name">{p.label}</span>
                <span className="parsha-src">{used ? 'הוכנסה' : p.source}</span>
              </button>
            )
          })}
        </div>
        <div className={`feedback ${state.feedback?.tone ?? ''}`} role="status" aria-live="polite" key={state.feedback?.key}>
          {state.feedback?.text ?? ''}
        </div>
      </div>

      <div className="reader" dir="rtl">
        {selected ? (
          <>
            <header className="reader-head">
              <h2>{selected.label}</h2>
              <span className="reader-src">{selected.source}</span>
            </header>
            <div className="reader-text">
              {selected.verses.map((v, i) => (
                <span key={i} className="verse">
                  {v}{' '}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="reader-empty">בחרו פרשה מהמגש כדי לקרוא את הטקסט המלא שלה.</p>
        )}
      </div>

      <p className="order-note">
        סדר הבתים ({METHOD_LABEL[state.method]}): {state.order.map((id) => getParsha(id).label).join(' · ')} —
        מבית 1, הימני של הלובש, עד בית 4, השמאלי של הלובש.
      </p>

      {drag && (
        <div className="drag-ghost" style={{ left: drag.x, top: drag.y }} dir="rtl">
          {getParsha(drag.id).label}
        </div>
      )}
    </aside>
  )
}
