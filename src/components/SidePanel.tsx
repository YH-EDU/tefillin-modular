import { getPart } from '../data/parts'
import { getParsha, isParshaId } from '../data/parshiyot'
import type { TefillinState } from '../hooks/useTefillinState'

export function SidePanel({ state }: { state: TefillinState }) {
  const selected = state.selectedId ? getPart(state.selectedId) : null
  const parsha = state.selectedId && isParshaId(state.selectedId) ? getParsha(state.selectedId) : null

  return (
    <aside className="side-panel">
      <section>
        <h3>חלקים</h3>
        <div className="chip-row">
          {state.structure.map((part) => (
            <button
              key={part.id}
              type="button"
              className={state.selectedId === part.id ? 'chip on' : 'chip'}
              onClick={() => state.selectPart(part.id)}
            >
              {part.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3>פרשיות</h3>
        <p className="muted how">
        התפילין נפתחות מהמעברתא. התיתורא נשארת על הרצפה, והבית מתקפל 90 מעלות — אז רואים את הבתים מבפנים.
      </p>
        <div className="chip-row">
          {state.parshiyot.map((part) => (
            <button
              key={part.id}
              type="button"
              className={state.drawnParsha === part.id ? 'chip on' : 'chip'}
              onClick={() => state.selectPart(part.id)}
            >
              {part.label}
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        className={`open-btn ${state.opened ? 'on' : ''}`}
        onClick={state.toggleOpen}
      >
        {state.opened ? 'סגור' : 'פתח מהמעברתא'}
      </button>

      {selected && (
        <section className="explain">
          <h2>{selected.label}</h2>
          {parsha && <p className="verse">{parsha.verse}</p>}
          {parsha && <p className="source">{parsha.source}</p>}
          <p>{selected.description}</p>
        </section>
      )}
    </aside>
  )
}
