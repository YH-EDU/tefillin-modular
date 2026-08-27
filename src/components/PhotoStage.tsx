import { HOTSPOTS } from '../data/hotspots'
import { getParsha } from '../data/parshiyot'
import type { TefillinState } from '../hooks/useTefillinState'

export function PhotoStage({ state }: { state: TefillinState }) {
  const spots = HOTSPOTS[state.kind]
  const drawn = state.drawnParsha ? getParsha(state.drawnParsha) : null

  return (
    <div className={`photo-stage kind-${state.kind} ${state.opened ? 'is-open' : ''}`}>
      <p className="photo-caption">
        כך נראות תפילין. נפתחות מלמטה — העור בתיתורא מקופל ונתפר, ומשם מכניסים את הפרשיות.
      </p>

      <div className="photo-wrap">
        <img src="/tefillin-photo.png" alt="תפילין של יד (משמאל) ושל ראש (מימין), וקלף פרשת שמע" />
        <div className="focus-box" aria-hidden />

        {spots.map((spot) => {
          const on = state.selectedId === spot.id || state.drawnParsha === spot.id
          const hover = state.hoveredId === spot.id
          return (
            <button
              key={spot.id}
              type="button"
              className={`hotspot${on ? ' on' : ''}${hover ? ' hover' : ''}`}
              style={{
                left: `${spot.left}%`,
                top: `${spot.top}%`,
                width: `${spot.width}%`,
                height: `${spot.height}%`,
              }}
              aria-label={spot.label}
              onMouseEnter={() => state.setHoveredId(spot.id)}
              onMouseLeave={() => state.setHoveredId(null)}
              onClick={() => state.selectPart(spot.id)}
            />
          )
        })}
      </div>

      <div className={`klaf-tray ${drawn ? 'has-klaf' : ''}`} aria-live="polite">
        {drawn ? (
          <article className="klaf-card">
            <header>{drawn.label}</header>
            <p className="klaf-verse">{drawn.verse}</p>
            <p className="klaf-src">{drawn.source} · פסוק ראשון בלבד</p>
          </article>
        ) : (
          <p className="klaf-placeholder">בחרו פרשה כדי לשלוף את הקלף מלמטה</p>
        )}
      </div>
    </div>
  )
}
