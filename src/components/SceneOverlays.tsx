import { useEffect, useMemo, useRef, useState } from 'react'
import { suppressBayitHoverUntilMove } from './BayitHit'
import { getParsha, METHOD_LABEL, PARSHIYOT, type ParshaId } from '../data/parshiyot'
import type { TefillinState } from '../hooks/useTefillinState'

function slotUnder(x: number, y: number): number | null {
  const under = document.elementFromPoint(x, y)
  const direct = under instanceof Element ? under.closest('[data-slot]') : null
  return direct ? Number(direct.getAttribute('data-slot')) : null
}

function shuffled(): ParshaId[] {
  const ids = PARSHIYOT.map((p) => p.id)
  for (let n = 0; n < 20; n++) {
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
    }
    // never present them already in order
    if (ids.some((id, i) => id !== PARSHIYOT[i].id)) break
  }
  return ids
}

/** Floating controls inside the scene: display enlarger, practice tray, check / reset, feedback. */
export function SceneOverlays({ state }: { state: TefillinState }) {
  const [drag, setDrag] = useState<{ id: ParshaId; x: number; y: number } | null>(null)
  const [shuffleKey, setShuffleKey] = useState(0)
  const [yadBoardOpen, setYadBoardOpen] = useState(true)
  const start = useRef<{ id: ParshaId; x: number; y: number; moved: boolean } | null>(null)
  const practice = state.practice
  const tray = useMemo(() => shuffled(), [shuffleKey, state.method, state.kind, practice])
  const placedCount = state.placed.filter(Boolean).length

  useEffect(() => {
    if (practice) setYadBoardOpen(true)
  }, [practice, state.kind])

  const onPointerDown = (e: React.PointerEvent, id: ParshaId) => {
    if (state.placed.includes(id)) return
    start.current = { id, x: e.clientX, y: e.clientY, moved: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current
    if (!s) return
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 6) s.moved = true
    if (s.moved) {
      setDrag({ id: s.id, x: e.clientX, y: e.clientY })
      const slot = slotUnder(e.clientX, e.clientY)
      state.setHoverSlot(slot)
    }
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current
    start.current = null
    if (!s) return
    if (s.moved) {
      setDrag(null)
      suppressBayitHoverUntilMove()
      state.setHoverSlot(null)
      const slot = slotUnder(e.clientX, e.clientY)
      if (slot !== null) state.placeParsha(slot, s.id)
    } else {
      state.selectParsha(s.id)
    }
  }

  const yadPractice = practice && state.kind === 'yad'

  return (
    <>
      {!practice && state.drawnParsha && (
        <div className="float-display" dir="rtl">
          <button type="button" className="klaf-zoom" onClick={() => state.setKlafOpen(true)}>
            הגדלת הקלף
          </button>
          <button type="button" className="klaf-return" onClick={() => state.selectParsha(null)}>
            החזרת הקלף
          </button>
        </div>
      )}

      {practice && (
        <div className="practice-tray" dir="rtl" role="group" aria-label="הפרשיות לתרגול">
          <p className="practice-tray-title">
            {state.kind === 'rosh'
              ? 'גררו כל פרשה אל הבית שלה, או בחרו פרשה ולחצו על הבית'
              : 'סדרו את הפרשיות לפי הסדר בריבועים שעל הקלף'}
          </p>
          <div className="practice-cards">
            {tray.map((id) => {
              const p = getParsha(id)
              const inPlace = state.placed.includes(id)
              const on = state.selectedParsha === id
              return (
                <button
                  key={id}
                  type="button"
                  className={'parsha-card practice-card' + (on ? ' on' : '') + (inPlace ? ' used' : '')}
                  aria-pressed={on}
                  disabled={inPlace}
                  onPointerDown={(e) => onPointerDown(e, id)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={() => {
                    start.current = null
                    setDrag(null)
                    state.setHoverSlot(null)
                  }}
                >
                  <span className="roll" aria-hidden="true" />
                  <span className="parsha-name">{p.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {practice && (
        <div className="float-practice" dir="rtl">
          <span className="tray-count" aria-label="נכונות">
            {state.okCount}/4
          </span>
          {yadPractice && (
            <button type="button" className="board-toggle" onClick={() => setYadBoardOpen((v) => !v)}>
              {yadBoardOpen ? 'הסתרת הקלף' : 'קלף לתרגול'}
            </button>
          )}
          <button type="button" className="check-btn" onClick={state.checkAll} disabled={placedCount === 0}>
            בדוק
          </button>
          <button
            type="button"
            className="reset-btn"
            onClick={() => {
              state.resetParshiot()
              setShuffleKey((k) => k + 1)
            }}
            disabled={placedCount === 0}
          >
            איפוס
          </button>
        </div>
      )}

      {practice && state.feedback && (
        <div className={'float-feedback feedback ' + state.feedback.tone} role="status" aria-live="polite" key={state.feedback.key}>
          {state.feedback.text}
        </div>
      )}

      {practice && state.done && !(yadPractice && yadBoardOpen) && (
        <div className="float-done done-banner" role="status" dir="rtl">
          <span className="done-check" aria-hidden="true">✓</span>
          <div>
            <strong>כל הכבוד!</strong>
            <span>סידרתם נכון את כל הפרשיות לפי שיטת {METHOD_LABEL[state.method]}.</span>
          </div>
        </div>
      )}

      {yadPractice && yadBoardOpen && <YadBoard state={state} />}

      {drag && (
        <div className="drag-ghost" style={{ left: drag.x, top: drag.y }} dir="rtl">
          {getParsha(drag.id).label}
        </div>
      )}
    </>
  )
}

function YadBoard({ state }: { state: TefillinState }) {
  return (
    <div className="yad-board" dir="rtl" role="group" aria-label="קלף של יד לתרגול">
      <div className="yad-board-card">
        <p className="yad-board-title">הדביקו את הפרשיות לפי הסדר בריבועים</p>
        <div className="yad-squares">
          {[0, 1, 2, 3].map((i) => {
            const id = state.placed[i]
            const m = state.marks[i]
            return (
              <button
                key={i}
                type="button"
                data-slot={i}
                className={'yad-square' + (m ? ' ' + m : '') + (id ? ' full' : '')}
                onClick={() => state.clickSlot(i)}
                aria-label={'ריבוע ' + (i + 1) + (id ? ' – ' + getParsha(id).label : ' – ריק')}
              >
                <span className="yad-square-no">{i + 1}</span>
                {id && <span className="yad-square-name">{getParsha(id).label}</span>}
                {m && (
                  <span className="yad-square-mark" aria-hidden="true">
                    {m === 'ok' ? '✓' : '✗'}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        {state.done && (
          <p className="yad-board-done" role="status">
            ✓ כל הכבוד!
          </p>
        )}
      </div>
    </div>
  )
}
