import { useCallback, useMemo, useState } from 'react'
import type { PartId, TefillinKind } from '../data/parts'
import { getParsha, ORDER, type Method, type ParshaId } from '../data/parshiyot'

export type Slots = (ParshaId | null)[]

export interface Feedback {
  tone: 'ok' | 'warn' | 'info'
  text: string
  key: number
}

const emptySlots = (): Record<TefillinKind, Slots> => ({
  rosh: [null, null, null, null],
  yad: [null, null, null, null],
})

export function useTefillinState() {
  const [kind, setKind] = useState<TefillinKind>('rosh')
  const [openedBy, setOpenedBy] = useState<Record<TefillinKind, boolean>>({ rosh: false, yad: false })
  const [partsBy, setPartsBy] = useState<Record<TefillinKind, boolean>>({ rosh: false, yad: false })
  const [method, setMethodState] = useState<Method>('rashi')
  const [placedBy, setPlacedBy] = useState<Record<TefillinKind, Slots>>(emptySlots)
  const [selectedParsha, setSelectedParsha] = useState<ParshaId | null>(null)
  const [selectedId, setSelectedId] = useState<PartId | null>(null)
  const [hoveredId, setHoveredId] = useState<PartId | null>(null)
  const [hoverSlot, setHoverSlot] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [cameraKey, setCameraKey] = useState(0)
  const [zoomCmd, setZoomCmd] = useState<{ dir: 1 | -1; n: number } | null>(null)

  const opened = openedBy[kind]
  const partitions = partsBy[kind]
  const placed = placedBy[kind]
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
        if (!next) setPartsBy((p) => ({ ...p, [which]: false }))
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
          setPlacedBy(emptySlots())
          setSelectedParsha(null)
          say('info', m === 'rashi' ? 'עברתם לשיטת רש״י — הפרשיות הוחזרו למגש' : 'עברתם לשיטת רבנו תם — הפרשיות הוחזרו למגש')
        }
        return m
      })
    },
    [say],
  )

  const selectParsha = useCallback((id: ParshaId | null) => {
    setSelectedParsha(id)
    setFeedback(null)
  }, [])

  /** Insert a parsha into a slot (compartment in the head, position on the parchment in the hand). */
  const placeParsha = useCallback(
    (slot: number, id: ParshaId) => {
      const expected = order[slot]
      const current = placedBy[kind]
      if (current.includes(id)) return
      if (current[slot]) {
        say('warn', 'המקום הזה כבר תפוס. הוציאו קודם את הפרשה שנמצאת בו.')
        return
      }
      if (expected !== id) {
        const where = kind === 'rosh' ? `בית ${order.indexOf(id) + 1}` : `מקום ${order.indexOf(id) + 1}`
        say('warn', `כמעט! לפי ${method === 'rashi' ? 'רש״י' : 'רבנו תם'}, «${getParsha(id).label}» נכנסת ל${where}. נסו שוב.`)
        return
      }
      const next = current.slice()
      next[slot] = id
      setPlacedBy((p) => ({ ...p, [kind]: next }))
      setSelectedParsha(null)
      if (next.every(Boolean)) {
        say('ok', kind === 'rosh' ? 'כל הכבוד! כל ארבע הפרשיות במקומן הנכון.' : 'כל הכבוד! כל ארבע הפרשיות על הקלף, לפי הסדר.')
      } else {
        say('ok', `יפה! «${getParsha(id).label}» במקום הנכון.`)
      }
    },
    [order, placedBy, kind, method, say],
  )

  const removeFromSlot = useCallback(
    (slot: number) => {
      const current = placedBy[kind]
      const id = current[slot]
      if (!id) return
      const next = current.slice()
      next[slot] = null
      setPlacedBy((p) => ({ ...p, [kind]: next }))
      setSelectedParsha(id)
      say('info', `«${getParsha(id).label}» הוצאה וחזרה למגש.`)
    },
    [placedBy, kind, say],
  )

  const clickSlot = useCallback(
    (slot: number) => {
      if (selectedParsha) {
        placeParsha(slot, selectedParsha)
      } else if (placedBy[kind][slot]) {
        removeFromSlot(slot)
      } else {
        say('info', 'בחרו קודם פרשה מהמגש, ואז לחצו על המקום שלה.')
      }
    },
    [selectedParsha, placedBy, kind, placeParsha, removeFromSlot, say],
  )

  const resetParshiot = useCallback(() => {
    setPlacedBy((p) => ({ ...p, [kind]: [null, null, null, null] }))
    setSelectedParsha(null)
    say('info', 'כל הפרשיות חזרו למגש.')
  }, [kind, say])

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
    placed,
    placedBy,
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
    removeFromSlot,
    clickSlot,
    resetParshiot,
    selectPart,
    resetCamera,
    zoomBy,
  }
}

export type TefillinState = ReturnType<typeof useTefillinState>
