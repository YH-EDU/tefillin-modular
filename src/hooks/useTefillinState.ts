import { useCallback, useMemo, useState } from 'react'
import type { PartId, TefillinKind } from '../data/parts'
import { ORDER, type Method, type ParshaId } from '../data/parshiyot'

export type Slots = (ParshaId | null)[]

export interface Feedback {
  tone: 'ok' | 'warn' | 'info'
  text: string
  key: number
}

export function useTefillinState() {
  const [kind, setKind] = useState<TefillinKind>('rosh')
  const [openedBy, setOpenedBy] = useState<Record<TefillinKind, boolean>>({ rosh: false, yad: false })
  const [partsBy, setPartsBy] = useState<Record<TefillinKind, boolean>>({ rosh: false, yad: false })
  const [method, setMethodState] = useState<Method>('rashi')
  const [drawnBy, setDrawnBy] = useState<Record<TefillinKind, ParshaId | null>>({ rosh: null, yad: null })
  const [selectedParsha, setSelectedParsha] = useState<ParshaId | null>(null)
  const [selectedId, setSelectedId] = useState<PartId | null>(null)
  const [hoveredId, setHoveredId] = useState<PartId | null>(null)
  const [hoverSlot, setHoverSlot] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [cameraKey, setCameraKey] = useState(0)
  const [zoomCmd, setZoomCmd] = useState<{ dir: 1 | -1; n: number } | null>(null)

  const opened = openedBy[kind]
  const partitions = partsBy[kind]
  const drawnParsha = drawnBy[kind]
  const setDrawnParsha = (v: ParshaId | null | ((d: ParshaId | null) => ParshaId | null)) =>
    setDrawnBy((d) => ({ ...d, [kind]: typeof v === 'function' ? v(d[kind]) : v }))
  const order = useMemo(() => ORDER[method], [method])

  const say = useCallback((tone: Feedback['tone'], text: string) => {
    setFeedback((f) => ({ tone, text, key: (f?.key ?? 0) + 1 }))
  }, [])

  const switchKind = useCallback((next: TefillinKind) => {
    setKind(next)
    setSelectedId(null)
    setSelectedParsha(null)
    setFeedback(null)
  }, [])

  const toggleOpen = useCallback(
    (which: TefillinKind) => {
      setKind(which)
      setOpenedBy((o) => {
        const next = !o[which]
        if (!next) {
          setPartsBy((p) => ({ ...p, [which]: false }))
          setDrawnBy((d) => ({ ...d, [which]: null }))
        }
        return { ...o, [which]: next }
      })
      setSelectedParsha(null)
      setFeedback(null)
    },
    [],
  )

  const togglePartitions = useCallback((which: TefillinKind) => {
    setKind(which)
    setPartsBy((p) => {
      const next = !p[which]
      if (next) setOpenedBy((o) => ({ ...o, [which]: true }))
      return { ...p, [which]: next }
    })
    setFeedback(null)
  }, [])

  const setMethod = useCallback(
    (m: Method) => {
      setMethodState((prev) => {
        if (prev !== m) {
          setDrawnBy({ rosh: null, yad: null })
          setSelectedParsha(null)
          say('info', m === 'rashi' ? 'עברתם לשיטת רש״י — סדר הבתים השתנה' : 'עברתם לשיטת רבנו תם — סדר הבתים השתנה')
        }
        return m
      })
    },
    [say],
  )

  /**
   * Parsha release, as on main: every parsha sits inside its bayit; choosing it slides it
   * out and unrolls it, choosing it again (or clicking the parchment) slides it back in.
   */
  const toggleParsha = useCallback(
    (id: ParshaId) => {
      setSelectedParsha(id)
      if (!openedBy[kind]) setOpenedBy((o) => ({ ...o, [kind]: true }))
      setDrawnParsha((d) => (d === id ? null : id))
      setFeedback(null)
    },
    [openedBy, kind],
  )

  const selectParsha = useCallback((id: ParshaId | null) => {
    if (id === null) {
      setSelectedParsha(null)
      setDrawnParsha(null)
    } else {
      toggleParsha(id)
    }
    setFeedback(null)
  }, [toggleParsha])

  /** Kept for drag-and-drop: dropping a card on the model slides that parsha out. */
  const placeParsha = useCallback(
    (_slot: number, id: ParshaId) => {
      setSelectedParsha(id)
      if (!openedBy[kind]) setOpenedBy((o) => ({ ...o, [kind]: true }))
      setDrawnParsha(id)
      setFeedback(null)
    },
    [openedBy, kind],
  )

  const clickSlot = useCallback(
    (slot: number) => {
      if (kind === 'yad') {
        if (drawnParsha) setDrawnParsha(null)
        return
      }
      const id = order[slot]
      if (!id) return
      toggleParsha(id)
    },
    [kind, drawnParsha, order, toggleParsha],
  )

  const resetParshiot = useCallback(() => {
    setDrawnParsha(null)
    setSelectedParsha(null)
    setFeedback(null)
  }, [])

  const selectPart = useCallback((id: PartId) => setSelectedId(id), [])
  const resetCamera = useCallback(() => setCameraKey((k) => k + 1), [])
  const zoomBy = useCallback((dir: 1 | -1) => setZoomCmd((z) => ({ dir, n: (z?.n ?? 0) + 1 })), [])

  return {
    kind,
    opened,
    openedBy,
    partitions,
    partsBy,
    method,
    order,
    drawnParsha,
    selectedParsha,
    selectedId,
    hoveredId,
    hoverSlot,
    feedback,
    cameraKey,
    zoomCmd,
    setHoveredId,
    setHoverSlot,
    switchKind,
    toggleOpen,
    togglePartitions,
    setMethod,
    selectParsha,
    placeParsha,
    clickSlot,
    resetParshiot,
    selectPart,
    resetCamera,
    zoomBy,
  }
}

export type TefillinState = ReturnType<typeof useTefillinState>
