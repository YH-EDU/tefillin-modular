// After a drop the pointer usually stays over the bayit; keep the highlight off until the pointer moves or leaves.
let suppressHover = false
export function suppressBayitHoverUntilMove() {
  suppressHover = true
  const clear = () => {
    suppressHover = false
    window.removeEventListener('pointermove', clear, true)
  }
  window.addEventListener('pointermove', clear, true)
}

/** Invisible DOM hit area over one head compartment: click to act, drop target for a dragged parsha. */
export function BayitHit({
  slot,
  hot,
  label,
  onClick,
  onHover,
  mark,
  name,
}: {
  slot: number
  hot: boolean
  label: string
  onClick: () => void
  onHover: (slot: number | null) => void
  /** Practice feedback shown on the bayit itself (no numbers). */
  mark?: 'ok' | 'bad' | null
  name?: string
}) {
  return (
    <button
      type="button"
      className={'bayit-hit' + (hot ? ' hot' : '') + (mark ? ' marked ' + mark : '')}
      data-slot={slot >= 0 ? slot : undefined}
      aria-label={label}
      data-mark={mark ?? undefined}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerEnter={() => {
          if (!suppressHover) onHover(slot)
        }}
      onPointerLeave={() => {
          suppressHover = false
          onHover(null)
        }}
    >
      {mark && (
        <span className="bayit-mark" aria-hidden="true">
          <b>{mark === 'ok' ? '✓' : '✗'}</b>
          {name && <i>{name}</i>}
        </span>
      )}
    </button>
  )
}
