import { Scene } from './components/Scene'
import { TopBar } from './components/TopBar'
import { useTefillinState } from './hooks/useTefillinState'

export default function App() {
  const state = useTefillinState()

  return (
    <div className="app-shell">
      <TopBar state={state} />
      <main className="stage">
        <Scene state={state} />
      </main>
    </div>
  )
}
