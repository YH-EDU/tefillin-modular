import { useCallback, useMemo, useState } from 'react'
import type { PartId, TefillinKind } from '../data/parts'
import { getParsha, ORDER, type Method, type ParshaId } from '../data/parshiyot'

export type Slots = (ParshaId | null)[]
export type Mode = 'view' | 'practice'
export type Mark = 'ok' | 'bad' | null

export interface Feedback {
  tone: 'ok' | 'warn' | 'info'
  text: string
  key: number
}

const emptySlots = (): Record<TefillinKind, Slots> => ({
  rosh: [null, null, null, null],
  yad: [null, null, null, null],
})

const METHOD_NAME: Record<Method, string> = { rashi: 'רש״י', rt: 'רבנו תם' }

export function useTefillinState() {
  const [kind, setKind] = useState<TefillinKind>('rosh')
  const [mode, setModeState] = useState<Mode>('view')
  const [openedBy, setOpenedBy] = useState<Record<TefillinKind, boolean>>({ rosh: false, yad: false })
  const [partsBy, setPartsBy] = useState<Record<TefillinKind, boolean>>({ rosh: false, yad: false })
  const [method, setMethodState] = useState<Method>('rashi')
  const [drawnBy, setDrawnBy] = useState<Record<TefillinKind, ParshaId | null>>({ rosh: null, yad: null })
  const [placedBy, setPlacedBy] = useState<Record<TefillinKind, Slots>>(emptySlots)
  const [selectedParsha, setSelectedParsha] = useState<ParshaId | null>(null)
  const [selectedId, setSelectedId] = useState<PartId | null>(null)
  const [hoveredId, setHoveredId] = useState<PartId | null>(null)
  const [hoverSlot, setHoverSlot] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [cameraKey, setCameraKey] = useState(0)
  const [klafOpen, setKlafOpen] = useState(false)
  const [zoomCmd, setZoomCmd] = useState<{ dir: 1 | -1; n: number } | null>(null)

  const practice = mode === 'practice'
  const opened = openedBy[kind]
  const partitions = partsBy[kind]
  const drawnParsha = drawnBy[kind]
  const placed = placedBy[kind]
  const order = useMemo(() => ORDER[method], [method])
  const marks: Mark[] = useMemo(
    () => placed.map((id, i) => (id ? (id === order[i] ? 'ok' : 'bad') : null)),
    [placed, order],
  )
  const okCount = marks.filter((m) => m === 'ok').length
  const done = practice && okCount === 4

  const say = useCallback((tone: Feedback['tone'], text: string) => {
    setFeedback((f) => ({ tone, text, key: (f?.key ?? 0) + 1 }))
  }, [])

  const setDrawnParsha = useCallback(
    (v: ParshaId | null | ((d: ParshaId | null) => ParshaId | null)) =>
      setDrawnBy((d) => ({ ...d, [kind]: typeof v === 'function' ? v(d[kind]) : v })),
    [kind],
  )
  const setPlaced = useCallback(
    (next: Slots) => setPlacedBy((p) => ({ ...p, [kind]: next })),
    [kind],
  )

  const switchKind = useCallback((next: TefillinKind) => {
    setKind(next)
    setSelectedId(null)
    setSelectedParsha(null)
    setKlafOpen(false)
    setFeedback(null)
  }, [])

  const toggleOpen = useCallback((which: TefillinKind) => {
    setKind(which)
    setOpenedBy((o) => {
      const next = !o[which]
      if (!next) {
        setPartsBy((p) => ({ ...p, [which]: false }))
        setDrawnBy((d) => ({ ...d, [which]: null }))
        setKlafOpen(false)
      }
      return { ...o, [which]: next }
    })
    setSelectedParsha(null)
    setFeedback(null)
  }, [])

  const togglePartitions = useCallback((which: TefillinKind) => {
    setKind(which)
    setPartsBy((p) => {
      const next = !p[which]
      if (next) setOpenedBy((o) => ({ ...o, [which]: true }))
      return { ...p, [which]: next }
    })
    setFeedback(null)
  }, [])

  const setMode = useCallback(
    (m: Mode) => {
      setModeState((prev) => {
        if (prev === m) return prev
        setSelectedParsha(null)
        setDrawnBy({ rosh: null, yad: null })
        setKlafOpen(false)
        setPlacedBy(emptySlots())
        if (m === 'practice') {
          setOpenedBy({ rosh: true, yad: true })
          setFeedback(null)
        } else {
          setFeedback(null)
        }
        return m
      })
    },
    [say],
  )

  const setMethod = useCallback(
    (m: Method) => {
      setMethodState((prev) => {
        if (prev !== m) {
          setDrawnBy({ rosh: null, yad: null })
          setPlacedBy(emptySlots())
          setSelectedParsha(null)
          setKlafOpen(false)
          say(
            'info',
            practice
              ? 'עברתם לשיטת ' + METHOD_NAME[m] + ' — הפרשיות חזרו למגש, ומתרגלים את הסדר החדש.'
              : 'עברתם לשיטת ' + METHOD_NAME[m] + ' — סדר הבתים השתנה',
          )
        }
        return m
      })
    },
    [say, practice],
  )

  /** View mode, as on main: choosing a parsha slides it out of its bayit; choosing it again slides it back in. */
  const toggleParsha = useCallback(
    (id: ParshaId) => {
      setSelectedParsha(id)
      if (!openedBy[kind]) setOpenedBy((o) => ({ ...o, [kind]: true }))
      setDrawnParsha((d) => (d === id ? null : id))
      setFeedback(null)
    },
    [openedBy, kind, setDrawnParsha],
  )

  /** Practice mode: put the selected / dragged parsha into a slot and mark it right or wrong. */
  const practicePlace = useCallback(
    (slot: number, id: ParshaId) => {
      if (placed.includes(id)) return
      if (placed[slot]) {
        say('warn', 'המקום הזה כבר תפוס. לחצו עליו כדי להוציא את הפרשה שבו.')
        return
      }
      const next = placed.slice()
      next[slot] = id
      setPlaced(next)
      setSelectedParsha(null)
      const where = (kind === 'rosh' ? 'בבית ' : 'במקום ') + (slot + 1)
      if (order[slot] === id) {
        if (next.every((p, i) => p === order[i])) {
          say('ok', 'כל הכבוד! כל ארבע הפרשיות במקומן לפי שיטת ' + METHOD_NAME[method] + '.')
        } else {
          say('ok', 'נכון! «' + getParsha(id).label + '» ' + where + '.')
        }
      } else {
        say(
          'warn',
          'כמעט… «' + getParsha(id).label + '» לא שייכת ' + where + ' לפי ' + METHOD_NAME[method] + '. לחצו עליה כדי להוציא ולנסות שוב.',
        )
      }
    },
    [placed, order, kind, method, say, setPlaced],
  )

  const practiceRemove = useCallback(
    (slot: number) => {
      const id = placed[slot]
      if (!id) return
      const next = placed.slice()
      next[slot] = null
      setPlaced(next)
      setSelectedParsha(id)
      say('info', '«' + getParsha(id).label + '» חזרה למגש.')
    },
    [placed, say, setPlaced],
  )

  const selectParsha = useCallback(
    (id: ParshaId | null) => {
      if (id === null) {
        setSelectedParsha(null)
        setDrawnParsha(null)
        setFeedback(null)
        return
      }
      if (practice) {
        if (placed.includes(id)) return
        setSelectedParsha((s) => (s === id ? null : id))
        setFeedback(null)
        return
      }
      toggleParsha(id)
    },
    [practice, placed, toggleParsha, setDrawnParsha],
  )

  /** Dropping a dragged parsha card on the model (view: slide it out; practice: place it in that slot). */
  const placeParsha = useCallback(
    (slot: number, id: ParshaId) => {
      if (practice) {
        if (slot < 0) {
          say('info', 'שחררו את הפרשה מעל אחד המקומות הממוספרים.')
          return
        }
        practicePlace(slot, id)
        return
      }
      setSelectedParsha(id)
      if (!openedBy[kind]) setOpenedBy((o) => ({ ...o, [kind]: true }))
      setDrawnParsha(id)
      setFeedback(null)
    },
    [practice, practicePlace, openedBy, kind, say, setDrawnParsha],
  )

  const clickSlot = useCallback(
    (slot: number) => {
      if (practice) {
        if (selectedParsha) practicePlace(slot, selectedParsha)
        else if (placed[slot]) practiceRemove(slot)
        else say('info', 'בחרו קודם פרשה מהמגש, ואז לחצו על המקום שלה.')
        return
      }
      if (kind === 'yad') {
        // Clicking the hand bayit slides the parchment out; clicking again (or the parchment) returns it.
        if (!openedBy[kind]) setOpenedBy((o) => ({ ...o, [kind]: true }))
        setDrawnParsha((d) => (d ? null : order[0]))
        setFeedback(null)
        return
      }
      const id = order[slot]
      if (id) toggleParsha(id)
    },
    [practice, selectedParsha, placed, practicePlace, practiceRemove, kind, openedBy, order, toggleParsha, say, setDrawnParsha],
  )

  const checkAll = useCallback(() => {
    const bad = marks.filter((m) => m === 'bad').length
    const empty = marks.filter((m) => m === null).length
    if (okCount === 4) {
      say('ok', 'כל הכבוד! כל ארבע הפרשיות במקומן לפי שיטת ' + METHOD_NAME[method] + '.')
    } else {
      const parts = [okCount + ' נכונות']
      if (bad) parts.push(bad + ' לא במקומן')
      if (empty) parts.push(empty + ' עוד לא הונחו')
      say(bad ? 'warn' : 'info', 'בדיקה: ' + parts.join(', ') + '. אפשר להמשיך!')
    }
  }, [marks, okCount, method, say])

  const resetParshiot = useCallback(() => {
    if (practice) {
      setPlaced([null, null, null, null])
      say('info', 'כל הפרשיות חזרו למגש. מתחילים מחדש!')
    } else {
      setFeedback(null)
    }
    setDrawnParsha(null)
    setKlafOpen(false)
    setSelectedParsha(null)
  }, [practice, say, setPlaced, setDrawnParsha])

  const selectPart = useCallback((id: PartId) => setSelectedId(id), [])
  const resetCamera = useCallback(() => setCameraKey((k) => k + 1), [])
  const zoomBy = useCallback((dir: 1 | -1) => setZoomCmd((z) => ({ dir, n: (z?.n ?? 0) + 1 })), [])

  return {
    kind,
    mode,
    practice,
    opened,
    openedBy,
    partitions,
    partsBy,
    method,
    order,
    drawnParsha,
    placed,
    marks,
    okCount,
    done,
    klafOpen,
    selectedParsha,
    selectedId,
    hoveredId,
    hoverSlot,
    feedback,
    cameraKey,
    zoomCmd,
    setHoveredId,
    setHoverSlot,
    setKlafOpen,
    switchKind,
    toggleOpen,
    togglePartitions,
    setMode,
    setMethod,
    selectParsha,
    placeParsha,
    clickSlot,
    checkAll,
    resetParshiot,
    selectPart,
    resetCamera,
    zoomBy,
  }
}

export type TefillinState = ReturnType<typeof useTefillinState>
