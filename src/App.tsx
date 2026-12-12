import { Scene } from './components/Scene'
import { TopBar } from './components/TopBar'
import { KlafViewer } from './components/KlafViewer'
import { SceneOverlays } from './components/SceneOverlays'
import { useTefillinState } from './hooks/useTefillinState'

export default function App() {
  const state = useTefillinState()

  return (
    <div className="app-shell">
      <TopBar state={state} />
      <div className="workspace">
        <main className="stage">
          <Scene state={state} />
          <div className="zoom-controls" role="group" aria-label="זום">
            <button type="button" onClick={() => state.zoomBy(1)} aria-label="הגדלה" title="הגדלה">
              +
            </button>
            <button type="button" onClick={() => state.zoomBy(-1)} aria-label="הקטנה" title="הקטנה">
              −
            </button>
            <button type="button" className="zoom-reset" onClick={state.resetCamera} title="חזרה למבט ההתחלתי">
              איפוס מבט
            </button>
          </div>
          <SceneOverlays state={state} />
          <p className="stage-hint">גררו כדי לסובב · גלגלת או צביטה כדי להתקרב ולהתרחק</p>
        </main>
        <KlafViewer state={state} />
      </div>
    </div>
  )
}
