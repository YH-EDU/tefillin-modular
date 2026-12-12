import { getParsha } from '../data/parshiyot'
import type { TefillinState } from '../hooks/useTefillinState'

/** Hand practice: a large parchment with four numbered squares in a row, read from the right. */
export function YadPracticeBoard({ state }: { state: TefillinState }) {
  if (!(state.practice && state.kind === 'yad')) return null
  return (
    <div className="yad-board" dir="rtl" role="group" aria-label="קלף של יד לתרגול">
      <div className="yad-board-card">
        <p className="yad-board-title">הדביקו את הפרשיות לפי הסדר בריבועים</p>
        <div className="yad-squares">
          {[0, 1, 2, 3].map((i) => {
            const id = state.placed[i]
            const m = state.marks[i]
            return (
              <button
                key={i}
                type="button"
                data-slot={i}
                className={'yad-square' + (m ? ' ' + m : '') + (id ? ' full' : '')}
                onClick={() => state.clickSlot(i)}
                aria-label={'מקום ' + (i + 1) + (id ? ' – ' + getParsha(id).label : ' – ריק')}
              >
                <span className="yad-square-no">{i + 1}</span>
                {id && <span className="yad-square-name">{getParsha(id).label}</span>}
                {m && (
                  <span className="yad-square-mark" aria-hidden="true">
                    {m === 'ok' ? '✓' : '✗'}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        {state.done && (
          <p className="yad-board-done" role="status">
            ✓ כל הכבוד!
          </p>
        )}
      </div>
    </div>
  )
}
