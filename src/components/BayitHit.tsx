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
}: {
  slot: number
  hot: boolean
  label: string
  onClick: () => void
  onHover: (slot: number | null) => void
}) {
  return (
    <button
      type="button"
      className={'bayit-hit' + (hot ? ' hot' : '')}
      data-slot={slot}
      aria-label={label}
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
    />
  )
}
