import { useCallback, useMemo, useState } from 'react'
import { partsFor, type PartId, type TefillinKind } from '../data/parts'
import { isParshaId, type ParshaId } from '../data/parshiyot'

export function useTefillinState() {
  const [kind, setKind] = useState<TefillinKind>('rosh')
  const [opened, setOpened] = useState(false)
  const [drawnParsha, setDrawnParsha] = useState<ParshaId | null>(null)
  const [selectedId, setSelectedId] = useState<PartId | null>(null)
  const [hoveredId, setHoveredId] = useState<PartId | null>(null)
  const [cameraKey, setCameraKey] = useState(0)

  const structure = useMemo(() => partsFor(kind, 'part'), [kind])
  const parshiyot = useMemo(() => partsFor(kind, 'parsha'), [kind])

  const switchKind = useCallback((next: TefillinKind) => {
    setKind(next)
    setSelectedId('bayit')
    setOpened(false)
    setDrawnParsha(null)
  }, [])

  const selectPart = useCallback((id: PartId) => {
    setSelectedId(id)
    if (isParshaId(id)) {
      setOpened(true)
      setDrawnParsha((prev) => (prev === id ? null : id))
    }
  }, [])

  const toggleOpen = useCallback(() => {
    setOpened((o) => {
      if (o) setDrawnParsha(null)
      return !o
    })
  }, [])

  const resetCamera = useCallback(() => setCameraKey((k) => k + 1), [])

  return {
    kind,
    opened,
    drawnParsha,
    selectedId,
    hoveredId,
    cameraKey,
    structure,
    parshiyot,
    setHoveredId,
    switchKind,
    selectPart,
    toggleOpen,
    resetCamera,
  }
}

export type TefillinState = ReturnType<typeof useTefillinState>
