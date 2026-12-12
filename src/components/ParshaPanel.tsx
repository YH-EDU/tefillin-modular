import { suppressBayitHoverUntilMove } from './BayitHit'
import { useRef, useState } from 'react'
import { getParsha, METHOD_LABEL, type ParshaId } from '../data/parshiyot'
import type { TefillinState } from '../hooks/useTefillinState'

function nearestSlot(x: number, y: number): number | null {
  const under = document.elementFromPoint(x, y)
  const direct = under instanceof Element ? under.closest('[data-slot]') : null
  if (direct) return Number(direct.getAttribute('data-slot'))
  let best: number | null = null
  let bestD = 70
  document.querySelectorAll('.slot-badge[data-slot]').forEach((el) => {
    const r = el.getBoundingClientRect()
    const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y)
    if (d < bestD) {
      bestD = d
      best = Number(el.getAttribute('data-slot'))
    }
  })
  return best
}

export function ParshaPanel({ state }: { state: TefillinState }) {
  const [drag, setDrag] = useState<{ id: ParshaId; x: number; y: number } | null>(null)
  const droppedAt = useRef<{ x: number; y: number } | null>(null)
  const start = useRef<{ id: ParshaId; x: number; y: number; moved: boolean } | null>(null)
  const selected = state.selectedParsha
    ? getParsha(state.selectedParsha)
    : !state.practice && state.drawnParsha
      ? getParsha(state.drawnParsha)
      : null
  const practice = state.practice
  const slotWord = state.kind === 'rosh' ? 'בית' : 'מקום'
  const placedCount = state.placed.filter(Boolean).length

  const onPointerDown = (e: React.PointerEvent, id: ParshaId) => {
    if (practice && state.placed.includes(id)) return
    droppedAt.current = null
    start.current = { id, x: e.clientX, y: e.clientY, moved: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current
    if (!s) return
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 6) s.moved = true
    if (s.moved) {
      setDrag({ id: s.id, x: e.clientX, y: e.clientY })
      // Highlight the compartment under the pointer while dragging.
      const under = document.elementFromPoint(e.clientX, e.clientY)
      const hit = under instanceof Element ? under.closest('.bayit-hit[data-slot]') : null
      const d = droppedAt.current
      const still = d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4
      state.setHoverSlot(hit && !still ? Number(hit.getAttribute('data-slot')) : null)
    }
  }
  const onPointerUp = (e: React.PointerEvent, id: ParshaId) => {
    const s = start.current
    start.current = null
    if (!s) return
    if (s.moved) {
      setDrag(null)
      droppedAt.current = { x: e.clientX, y: e.clientY }
      suppressBayitHoverUntilMove()
      state.setHoverSlot(null)
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const slot = nearestSlot(e.clientX, e.clientY)
      if (slot !== null) state.placeParsha(slot, s.id)
      else if (el instanceof HTMLCanvasElement) state.placeParsha(practice ? -1 : 0, s.id)
    } else {
      state.selectParsha(id)
    }
  }

  return (
    <aside className={'parsha-panel' + (practice ? ' practice' : '')} aria-label="פרשיות">
      <div className="tray">
        <div className="tray-head">
          <h2>{practice ? 'תרגול' : 'פרשיות'}</h2>
          {practice && (
            <span className="tray-count" aria-label="נכונות">
              {state.okCount}/4
            </span>
          )}
          {practice && (
            <button type="button" className="check-btn" onClick={state.checkAll} disabled={placedCount === 0}>
              בדוק
            </button>
          )}
          <button
            type="button"
            className="reset-btn"
            onClick={state.resetParshiot}
            disabled={practice ? placedCount === 0 : !state.drawnParsha}
          >
            איפוס
          </button>
        </div>
        <p className="tray-help">
          {practice
            ? state.kind === 'rosh'
              ? 'בחרו פרשה ולחצו על הבית שלה, או גררו אותה אל הבית. לפי ' + METHOD_LABEL[state.method] + '.'
              : 'בחרו פרשה ולחצו על המקום שלה על הקלף, או גררו אותה לשם. לפי ' + METHOD_LABEL[state.method] + '.'
            : 'לחצו על פרשה כדי להוציא אותה מהבית ולקרוא אותה. לחיצה נוספת מחזירה אותה פנימה.'}
        </p>
        <div className="tray-cards">
          {state.order.map(getParsha).map((p) => {
            const inPlace = practice && state.placed.includes(p.id)
            const out = !practice && state.drawnParsha === p.id
            const on = state.selectedParsha === p.id
            return (
              <button
                key={p.id}
                type="button"
                className={'parsha-card' + (on ? ' on' : '') + (inPlace || out ? ' used' : '')}
                aria-pressed={on}
                disabled={inPlace}
                onPointerDown={(e) => onPointerDown(e, p.id)}
                onPointerMove={onPointerMove}
                onPointerUp={(e) => onPointerUp(e, p.id)}
                onPointerCancel={() => {
                  start.current = null
                  setDrag(null)
                  state.setHoverSlot(null)
                }}
              >
                <span className="roll" aria-hidden="true" />
                <span className="card-no" aria-hidden="true">{state.order.indexOf(p.id) + 1}</span>
                <span className="parsha-name">{p.label}</span>
                <span className="parsha-src">{inPlace ? 'הונחה' : out ? 'בחוץ' : p.source}</span>
              </button>
            )
          })}
        </div>

        {practice && state.kind === 'rosh' && (
          <div className="slot-board" role="group" aria-label="מקומות הפרשיות">
            {[0, 1, 2, 3].map((i) => {
              const id = state.placed[i]
              const m = state.marks[i]
              return (
                <button
                  key={i}
                  type="button"
                  data-slot={i}
                  className={'slot-cell' + (m ? ' ' + m : '') + (id ? ' full' : '')}
                  onClick={() => state.clickSlot(i)}
                  aria-label={slotWord + ' ' + (i + 1) + (id ? ' – ' + getParsha(id).label : ' – ריק')}
                >
                  <span className="slot-no">
                    {slotWord} {i + 1}
                  </span>
                  <span className="slot-name">{id ? getParsha(id).label : '—'}</span>
                  <span className="slot-mark" aria-hidden="true">
                    {m === 'ok' ? '✓' : m === 'bad' ? '✗' : ''}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {state.done && (
          <div className="done-banner" role="status">
            <span className="done-check" aria-hidden="true">✓</span>
            <div>
              <strong>כל הכבוד!</strong>
              <span>סידרתם נכון את כל הפרשיות לפי שיטת {METHOD_LABEL[state.method]}.</span>
            </div>
          </div>
        )}

        <div className={'feedback ' + (state.feedback?.tone ?? '')} role="status" aria-live="polite" key={state.feedback?.key}>
          {state.feedback?.text ?? ''}
        </div>
      </div>

      <div className="reader" dir="rtl">
        {selected ? (
          <>
            <header className="reader-head">
              <h2>{selected.label}</h2>
              <span className="reader-src">{selected.source}</span>
              {!practice && state.drawnParsha === selected.id && (
                <button type="button" className="klaf-zoom" onClick={() => state.setKlafOpen(true)}>
                  הגדלת הקלף
                </button>
              )}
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
        {practice ? 'הסדר שמתרגלים' : 'סדר הבתים'} ({METHOD_LABEL[state.method]}):{' '}
        {practice ? 'כדאי לזכור אותו מהלב' : state.order.map((id) => getParsha(id).label).join(' · ')} — מ
        {slotWord} 1, הימני של הלובש, עד {slotWord} 4, השמאלי של הלובש.
      </p>

      {drag && (
        <div className="drag-ghost" style={{ left: drag.x, top: drag.y }} dir="rtl">
          {getParsha(drag.id).label}
        </div>
      )}
    </aside>
  )
}
