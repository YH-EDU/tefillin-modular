import { useCallback, useEffect, useState } from 'react'
import type { TefillinKind } from '../data/parts'
import type { TefillinState } from '../hooks/useTefillinState'

function KindGroup({
  which,
  label,
  state,
}: {
  which: TefillinKind
  label: string
  state: TefillinState
}) {
  const active = state.kind === which
  const opened = state.openedBy[which]
  const parts = state.partsBy[which]
  return (
    <div className={`kind-group${active ? ' active' : ''}`} role="group" aria-label={label}>
      <button
        type="button"
        className={`kind-btn${active ? ' on' : ''}`}
        aria-pressed={active}
        onClick={() => state.switchKind(which)}
      >
        {label}
      </button>
      <button
        type="button"
        className={`tool-btn${active && opened ? ' on' : ''}`}
        aria-pressed={active && opened}
        onClick={() => state.toggleOpen(which)}
      >
        {opened ? 'סגור' : 'פתח'}
      </button>
      <button
          type="button"
          className={`tool-btn${active && parts ? ' on' : ''}`}
          aria-pressed={active && parts}
          onClick={() => state.togglePartitions(which)}
          title={which === 'rosh' ? 'הפרדת ארבעת הבתים כדי לראות את המחיצות' : 'הצגת הקלף ומקומות הפרשיות בתוכו'}
        >
          מחיצה
        </button>
    </div>
  )
}

export function TopBar({ state }: { state: TefillinState }) {
  const [fs, setFs] = useState(false)

  useEffect(() => {
    const onChange = () => setFs(Boolean(document.fullscreenElement))
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined)
      }
    }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const toggleFs = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else {
      void document.documentElement.requestFullscreen().catch(() => undefined)
    }
  }, [])

  return (
    <header className="topbar">
      <h1 className="brand">תפילין מודולרי</h1>

      <div className="controls">
        <KindGroup which="rosh" label="ראש" state={state} />
        <KindGroup which="yad" label="יד" state={state} />
      </div>

      <div className="topbar-end">
        <div className="method mode" role="group" aria-label="מצב תצוגה או תרגול">
          <button
            type="button"
            className={state.mode === 'view' ? 'on' : ''}
            aria-pressed={state.mode === 'view'}
            onClick={() => state.setMode('view')}
          >
            תצוגה
          </button>
          <button
            type="button"
            className={state.mode === 'practice' ? 'on' : ''}
            aria-pressed={state.mode === 'practice'}
            onClick={() => state.setMode('practice')}
          >
            תרגול
          </button>
        </div>
        <div className="method" role="group" aria-label="שיטת סידור הפרשיות">
          <button
            type="button"
            className={state.method === 'rashi' ? 'on' : ''}
            aria-pressed={state.method === 'rashi'}
            onClick={() => state.setMethod('rashi')}
          >
            רש״י
          </button>
          <button
            type="button"
            className={state.method === 'rt' ? 'on' : ''}
            aria-pressed={state.method === 'rt'}
            onClick={() => state.setMethod('rt')}
          >
            רבנו תם
          </button>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleFs}
          aria-pressed={fs}
          title={fs ? 'יציאה ממסך מלא' : 'מסך מלא'}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {fs ? (
              <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
            ) : (
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            )}
          </svg>
          <span>{fs ? 'יציאה' : 'מסך מלא'}</span>
        </button>
      </div>
    </header>
  )
}
