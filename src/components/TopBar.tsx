import type { TefillinKind } from '../data/parts'
import type { TefillinState } from '../hooks/useTefillinState'

export function TopBar({ state }: { state: TefillinState }) {
  return (
    <header className="taskbar">
      <div className="taskbar-row">
        <h1>תפילין</h1>

        <div className="segmented" role="group" aria-label="סוג תפילין">
          <button
            type="button"
            className={state.kind === 'rosh' ? 'seg active' : 'seg'}
            onClick={() => state.switchKind('rosh' as TefillinKind)}
          >
            של ראש
          </button>
          <button
            type="button"
            className={state.kind === 'yad' ? 'seg active' : 'seg'}
            onClick={() => state.switchKind('yad' as TefillinKind)}
          >
            של יד
          </button>
        </div>

        <button
          type="button"
          className={`chip ${state.opened ? 'on' : ''}`}
          onClick={state.toggleOpen}
        >
          {state.opened ? 'סגור' : 'פתח'}
        </button>

        <span className="taskbar-sep" aria-hidden />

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

        <button type="button" className="chip ghost" onClick={state.resetCamera}>
          איפוס
        </button>
      </div>
    </header>
  )
}
