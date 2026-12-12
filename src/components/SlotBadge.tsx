import type { Mark } from '../hooks/useTefillinState'

/** Numbered round button shown at a compartment / parchment position. Shows a check or an X in practice mode. */
export function SlotBadge({
  slot,
  mark,
  filled,
  title,
  label,
  onClick,
}: {
  slot: number
  mark?: Mark
  filled?: boolean
  title?: string
  label: string
  onClick: () => void
}) {
  const cls = 'slot-badge' + (filled ? ' filled' : '') + (mark ? ' ' + mark : '')
  return (
    <button
      type="button"
      className={cls}
      data-slot={slot}
      dir="rtl"
      title={title}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
    >
      {mark === 'ok' ? (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 12.5l5 5L20 6.5" />
        </svg>
      ) : mark === 'bad' ? (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      ) : (
        slot + 1
      )}
    </button>
  )
}
